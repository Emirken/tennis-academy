/**
 * Central group schedule synchronization service.
 * Keeps groups collection, user profiles, reservations, and courtSchedule in sync.
 * Used by both StudentManagement (profile schedule change) and GroupManagement (group edit).
 */

import {
  collection,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  setDoc,
  query,
  where,
  serverTimestamp,
  Timestamp,
  writeBatch
} from 'firebase/firestore'
import { db } from '@/services/firebase'
import { dayToTurkish, courtToKFormat, courtFromKFormat, groupToStudentFormat, type ScheduleSlotBase } from '@/utils/scheduleFormats'
import { isLessonDoc, getReservationGroupId, normalizeReservationDate, type RawReservationDoc } from '@/utils/dailyReservationLimit'
import { fetchReservationsInRange, findSlotConflict } from '@/services/courtAvailability'
import { dateBlockStatusForCourt, type RecurringCourtBlock } from '@/utils/recurringCourtBlocks'
import { fetchRecurringBlocks } from '@/services/recurringBlocks'

const BATCH_LIMIT = 450
const RESERVATION_WINDOW_MONTHS = 3
const READ_CONCURRENCY = 50

export interface GroupMember {
  id: string
  name: string
  email: string
}

export interface GroupScheduleSlot {
  day: string
  time: string
  court: string
}

export interface SyncGroupScheduleOptions {
  /** If true, only create reservations from today onwards (for profile updates). Default: false = from group creation/update */
  fromToday?: boolean
  /** Group membership type (required for reservation creation) */
  membershipType?: string
}

/**
 * Bir courtSchedule snapshot'ından verilen gruba ait TÜM occupied girdileri
 * 'available' yapar (yerinde mutasyon + aynı referansı döndürür). Saf/test
 * edilebilir; Firestore'a dokunmaz.
 *
 * NEDEN: Bir grup dersi kort değiştirdiğinde (ör. K1 -> K2) eski kort
 * anahtarındaki ('K1') snapshot girdisi `{ merge: true }` ile silinmediği için
 * bayat kalır; /courts (Courts.vue) o slotu yanlışlıkla "dolu" gösterirdi
 * (AdminCalendar canlıdan okuduğu için boş gösterir → tutarsızlık). Yeni grup
 * slotları hemen ardından doğru kort/saate yazıldığından, aynı grubun tüm eski
 * girdilerini temizlemek güvenlidir. (Bkz. memory: courtschedule-snapshot-vs-live)
 */
export function clearGroupSlotsInSchedule(
  scheduleData: Record<string, any>,
  groupId: string,
): Record<string, any> {
  if (!scheduleData || !groupId) return scheduleData || {}
  for (const courtId of Object.keys(scheduleData)) {
    const courtSlots = scheduleData[courtId]
    if (!courtSlots || typeof courtSlots !== 'object') continue
    for (const time of Object.keys(courtSlots)) {
      const slot = courtSlots[time]
      if (slot && typeof slot === 'object' && slot.groupAssignment === groupId) {
        courtSlots[time] = 'available'
      }
    }
  }
  return scheduleData
}

/**
 * Normalize schedule to Group format (Turkish day, K1/K2/K3 court)
 */
function toGroupFormat(slots: ScheduleSlotBase[]): GroupScheduleSlot[] {
  return slots
    .filter(s => s.day && s.time && s.court)
    .map(s => ({
      day: dayToTurkish(s.day),
      time: s.time,
      court: courtToKFormat(s.court)
    }))
}

/**
 * Bir gruba ait GELECEK rezervasyon dokümanlarını seçer (saf, test edilebilir).
 *
 * NEDEN ayrı bir yardımcı: Silme sorgusu eskiden yalnızca `groupId` eşitliğiyle
 * çalışıyordu. Oysa app genelinde bir kayıt `groupId` VEYA `groupAssignment` ile
 * gruba bağlı sayılır (getReservationGroupId / isLessonDoc / AdminCalendar). Bu
 * yüzden `groupId` boş/eksik ama `groupAssignment` dolu olan eski kayıtlar
 * takvimde GÖRÜNÜR ama silmede BULUNAMAZDI → program değişince eski ders
 * hayalet gibi kalırdı. Ayrıca `date` Firestore Timestamp yerine string olarak
 * saklanmış olabilir; bu durumda `where('date','>=',today)` aralık filtresi onu
 * KAÇIRIR. Bu yüzden tarih filtresi de bellekte normalizeReservationDate ile
 * yapılır.
 *
 * @param docs     Aday dokümanlar (iki sorgunun birleşimi; tekrarlı olabilir)
 * @param groupId  Hedef grup id
 * @param todayStr Bugün (YYYY-MM-DD, yerel)
 * @returns        Silinecek doc id'leri (tekilleştirilmiş)
 */
export function selectFutureGroupReservationIds(
  docs: Array<{ id: string; data: { groupId?: unknown; groupAssignment?: unknown; date?: unknown } }>,
  groupId: string,
  todayStr: string,
): string[] {
  const selected = new Set<string>()
  for (const d of docs) {
    const gid = d.data?.groupId
    const ga = d.data?.groupAssignment
    const belongs = gid === groupId || ga === groupId
    if (!belongs) continue
    const ds = normalizeReservationDate(d.data?.date)
    if (ds !== null && ds >= todayStr) selected.add(d.id)
  }
  return [...selected]
}

/**
 * Delete future group reservations and clear court schedule.
 * Uses writeBatch and aggregates courtSchedule updates per date.
 *
 * Silme kapsamı: `groupId` VEYA `groupAssignment` eşleşen TÜM gelecek kayıtlar
 * (bkz. selectFutureGroupReservationIds). Firestore tek sorguda OR yapamadığı
 * için iki sorgu çalıştırılıp birleştirilir; tarih filtresi bellekte uygulanır
 * (string-tarihli legacy kayıtlar da yakalanır).
 */
export async function deleteFutureGroupReservations(groupId: string): Promise<void> {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayStr = normalizeReservationDate(today)!

  const reservationsRef = collection(db, 'reservations')
  // Tek sorguda OR yok → groupId ve groupAssignment için ayrı ayrı çek, birleştir.
  const [byGroupId, byAssignment] = await Promise.all([
    getDocs(query(reservationsRef, where('groupId', '==', groupId))),
    getDocs(query(reservationsRef, where('groupAssignment', '==', groupId))),
  ])

  // Aday dokümanları doc.id ile tekilleştir (iki sorgu çakışabilir).
  const byId = new Map<string, typeof byGroupId.docs[number]>()
  for (const d of [...byGroupId.docs, ...byAssignment.docs]) byId.set(d.id, d)

  const futureIds = new Set(
    selectFutureGroupReservationIds(
      [...byId.values()].map(d => ({ id: d.id, data: d.data() })),
      groupId,
      todayStr,
    ),
  )
  const docs = [...byId.values()].filter(d => futureIds.has(d.id))

  if (docs.length === 0) {
    console.log('✅ Silinecek gelecek grup rezervasyonu yok')
    return
  }

  // Phase 1: Collect courtSchedule slots to clear, grouped by date
  // dateString -> courtId -> Set<time>
  const slotsToClear = new Map<string, Map<string, Set<string>>>()

  for (const resDoc of docs) {
    const data = resDoc.data()
    if (!data.date) continue
    try {
      const dateObj = data.date.toDate?.() || data.date
      const dateString = typeof dateObj === 'string' ? dateObj.split('T')[0] : dateObj.toISOString().split('T')[0]
      const courtId = courtToKFormat(data.courtId)

      if (!slotsToClear.has(dateString)) slotsToClear.set(dateString, new Map())
      const dateMap = slotsToClear.get(dateString)!
      if (!dateMap.has(courtId)) dateMap.set(courtId, new Set())
      dateMap.get(courtId)!.add(data.startTime)
    } catch (err) {
      console.error('Court schedule bilgisi okunamadı:', err)
    }
  }

  // Phase 2: Read affected courtSchedule docs in parallel batches
  const dateStrings = [...slotsToClear.keys()]
  const existingSchedules = new Map<string, Record<string, any>>()

  for (let i = 0; i < dateStrings.length; i += READ_CONCURRENCY) {
    const chunk = dateStrings.slice(i, i + READ_CONCURRENCY)
    const snaps = await Promise.all(
      chunk.map(ds => getDoc(doc(db, 'courtSchedule', ds)))
    )
    snaps.forEach((snap, idx) => {
      if (snap.exists()) {
        existingSchedules.set(chunk[idx], snap.data()?.schedule || {})
      }
    })
  }

  // Phase 3: Apply slot clearings in memory
  const modifiedDates = new Set<string>()
  for (const [dateString, courts] of slotsToClear) {
    const scheduleData = existingSchedules.get(dateString)
    if (!scheduleData) continue
    for (const [courtId, times] of courts) {
      if (!scheduleData[courtId]) continue
      for (const time of times) {
        if (scheduleData[courtId][time]) {
          scheduleData[courtId][time] = 'available'
          modifiedDates.add(dateString)
        }
      }
    }
  }

  // Phase 4: Batch delete reservations + update courtSchedule
  let batch = writeBatch(db)
  let opCount = 0

  const flushBatch = async () => {
    if (opCount > 0) {
      await batch.commit()
      batch = writeBatch(db)
      opCount = 0
    }
  }

  for (const resDoc of docs) {
    batch.delete(resDoc.ref)
    opCount++
    if (opCount >= BATCH_LIMIT) await flushBatch()
  }

  for (const dateString of modifiedDates) {
    const scheduleRef = doc(db, 'courtSchedule', dateString)
    batch.set(scheduleRef, {
      schedule: existingSchedules.get(dateString),
      lastUpdated: serverTimestamp(),
      updatedBy: 'group-schedule-sync'
    }, { merge: true })
    opCount++
    if (opCount >= BATCH_LIMIT) await flushBatch()
  }

  await flushBatch()

  console.log(`✅ ${docs.length} gelecek grup rezervasyonu silindi`)
}

function getDatesByDayOfWeek(dayName: string, startDate: Date, endDate: Date): Date[] {
  const dayMap: Record<string, number> = {
    Pazar: 0,
    Pazartesi: 1,
    Salı: 2,
    Çarşamba: 3,
    Perşembe: 4,
    Cuma: 5,
    Cumartesi: 6
  }

  const targetDay = dayMap[dayName]
  if (targetDay === undefined) return []

  const dates: Date[] = []
  const current = new Date(startDate)

  while (current.getDay() !== targetDay) {
    current.setDate(current.getDate() + 1)
  }

  while (current <= endDate) {
    dates.push(new Date(current))
    current.setDate(current.getDate() + 7)
  }

  return dates
}

function getLessonDuration(membershipType: string): number {
  const durations: Record<string, number> = {
    private_1_45: 45,
    private_2_60: 60,
    private_group_3_8: 60,
    private_group_4_8: 60,
    adult_group: 60,
    tennis_school_age: 60,
    tennis_school_performance: 90
  }
  return durations[membershipType] || 60
}

/**
 * Grup dersinin doküman id'si: grup + öğrenci + gün + saat + kort. Aynı ders her
 * zaman aynı dokümandır; ders üretimi aynı anda iki kez koşsa (art arda tık, iki
 * sekme, Gruplar açılış onarımı ile kayıt yarışı) ikinci yazım kopya açamaz.
 * Canlı iz (2026-09-23): rastgele id'yle 10 saniyede aynı derslerden 12 kopya.
 */
export function groupLessonDocId(groupId: string, studentId: string, dateKey: string, time: string, court: string): string {
  return [groupId, studentId, dateKey, time.replace(':', ''), courtToKFormat(court)].join('_')
}

/**
 * Create future group reservations for all members.
 * Uses writeBatch to avoid overwhelming Firestore with sequential operations.
 * Aggregates courtSchedule reads/writes per date (one read + one write per date).
 */
export async function createFutureGroupReservations(
  groupId: string,
  schedule: GroupScheduleSlot[],
  members: GroupMember[],
  membershipType: string,
  fromToday: boolean = false,
  groupName: string = '',
  // Kort kiralaması yüzünden ders YAZILMAYAN slotlar buraya eklenir
  // ("05.12.2026 15:00 K3"); çağıran admin'e uyarı gösterir.
  skippedOut: string[] = []
): Promise<number> {
  const validMembers = members
    .filter(m => m?.id)
    .map(m => ({
      id: m.id,
      name: (m.name ?? `${(m as { firstName?: string; lastName?: string }).firstName ?? ''} ${(m as { firstName?: string; lastName?: string }).lastName ?? ''}`.trim()) || 'Üye'
    }))
    .filter(m => m.name)

  if (validMembers.length === 0) return 0

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const endWindow = new Date(today)
  endWindow.setMonth(today.getMonth() + RESERVATION_WINDOW_MONTHS)

  const lessonDuration = getLessonDuration(membershipType)

  // Periyodik kapatma kuralları: bloklu (bakım/kapalı) güne ders YAZILMAZ —
  // rezervasyon da snapshot 'occupied' güncellemesi de atlanır. Kural okuma
  // hatasında güvenli tarafta kal: kural yok say (dersler üretilir).
  let recurringRules: RecurringCourtBlock[] = []
  try {
    recurringRules = await fetchRecurringBlocks()
  } catch (e) {
    console.error('Periyodik kapatma kuralları okunamadı (guard devre dışı):', e)
  }
  // Kort kiralaması guard'ı: aynı kort + saatte aktif (pending dahil) kiralama
  // olan güne ders YAZILMAZ — kiralama önce alınmıştır. Canlı olay (5 Ara 2026):
  // yeni grup, iki saat önce onaylanmış kiralamanın üstüne ders üretti. Okuma
  // hatasında periyodik guard ile aynı taraf: dersler üretilir.
  let inRange: RawReservationDoc[] = []
  try {
    inRange = await fetchReservationsInRange(today, endWindow)
  } catch (e) {
    console.error('Kort kiralamaları okunamadı (guard devre dışı):', e)
  }
  const rentals = inRange.filter(r => !isLessonDoc(r))
  // Bu grubun penceredeki VAR OLAN dersleri (iptal dahil) yeniden yazılmaz: kopya
  // açılmaz, iptal edilen ders de geri gelmez. Eski kayıtlar rastgele id'li ve
  // court-1 biçimli olabilir; karşılaştırma normalize edilmiş anahtarla yapılır.
  const existingLessons = new Set(
    inRange
      .filter(r => getReservationGroupId(r) === groupId)
      .map(r => groupLessonDocId(
        groupId,
        String(r.studentId ?? ''),
        normalizeReservationDate(r.date) ?? '',
        String(r.startTime ?? ''),
        String(r.courtId ?? '')
      ))
  )
  const skippedSlots = new Set<string>()
  const localYmdOf = (d: Date): string => {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }

  // Phase 1: Collect all reservation data and courtSchedule slot updates in memory
  const pendingReservations: Array<{ id: string; data: Record<string, any> }> = []
  // dateString -> courtId -> time -> slot metadata
  const courtUpdates = new Map<string, Map<string, Map<string, Record<string, any>>>>()

  for (const slot of schedule) {
    if (!slot.day || !slot.time || !slot.court) continue

    const startDate = fromToday ? today : new Date(today)
    const dates = getDatesByDayOfWeek(slot.day, startDate, endWindow)

    for (const date of dates) {
      // Periyodik kapatma guard'ı: bu gün + kort kuralla bloklu ise ders üretme.
      // Kurallar HAM kort id'si saklar (court-1); slot.court K-formatında
      // olabilir → courtFromKFormat ile normalize edilir. Hafta günü yerel
      // tarihle karşılaştırılır (toISOString UTC kaymasına karşı localYmdOf).
      if (
        recurringRules.length > 0 &&
        dateBlockStatusForCourt(recurringRules, localYmdOf(date), courtFromKFormat(courtToKFormat(slot.court)))
      ) {
        continue
      }

      const dateString = date.toISOString().split('T')[0]
      const [startHour, startMinute] = slot.time.split(':').map(Number)

      const startDateTime = new Date(date)
      startDateTime.setHours(startHour, startMinute, 0, 0)

      const endDateTime = new Date(startDateTime)
      endDateTime.setMinutes(endDateTime.getMinutes() + lessonDuration)
      const endTime = `${endDateTime.getHours().toString().padStart(2, '0')}:${endDateTime.getMinutes().toString().padStart(2, '0')}`

      const dateKey = localYmdOf(date)
      if (findSlotConflict(rentals, { courtId: slot.court, dateKey, startTime: slot.time, endTime }, { rentalsOnly: true })) {
        skippedSlots.add(`${dateKey.split('-').reverse().join('.')} ${slot.time} ${courtToKFormat(slot.court)}`)
        continue
      }

      for (const member of validMembers) {
        const id = groupLessonDocId(groupId, member.id, dateKey, slot.time, slot.court)
        if (existingLessons.has(id)) continue

        pendingReservations.push({
          id,
          data: {
            date: Timestamp.fromDate(startDateTime),
            courtId: slot.court,
            startTime: slot.time,
            endTime,
            groupId,
            studentId: member.id,
            studentName: member.name,
            groupAssignment: groupId,
            groupName,
            membershipType,
            reservationType: 'group-lesson',
            status: 'confirmed',
            type: 'lesson',
            groupSchedule: true,
            createdAt: serverTimestamp(),
            createdBy: 'group-schedule-sync'
          }
        })

        if (!courtUpdates.has(dateString)) courtUpdates.set(dateString, new Map())
        const dateMap = courtUpdates.get(dateString)!
        if (!dateMap.has(slot.court)) dateMap.set(slot.court, new Map())

        const nameParts = member.name.split(' ')
        dateMap.get(slot.court)!.set(slot.time, {
          status: 'occupied',
          studentId: member.id,
          studentFirstName: nameParts[0] ?? '',
          studentLastName: nameParts.slice(1).join(' ') ?? '',
          studentFullName: member.name,
          groupAssignment: groupId,
          groupName,
          membershipType,
          reservationType: 'group-lesson',
          updatedAt: serverTimestamp(),
          updatedBy: 'group-schedule-sync'
        })
      }
    }
  }

  skippedOut.push(...skippedSlots)
  if (skippedSlots.size > 0) {
    console.warn('⚠️ Kort kiralaması olan slotlara ders yazılmadı:', [...skippedSlots])
  }

  if (pendingReservations.length === 0) return 0

  // Phase 2: Read all unique courtSchedule docs in parallel batches
  const dateStrings = [...courtUpdates.keys()]
  const existingSchedules = new Map<string, Record<string, any>>()

  for (let i = 0; i < dateStrings.length; i += READ_CONCURRENCY) {
    const chunk = dateStrings.slice(i, i + READ_CONCURRENCY)
    const snaps = await Promise.all(
      chunk.map(ds => getDoc(doc(db, 'courtSchedule', ds)))
    )
    snaps.forEach((snap, idx) => {
      existingSchedules.set(chunk[idx], snap.exists() ? snap.data()?.schedule || {} : {})
    })
  }

  // Phase 3: Apply all slot updates in memory (one merge per date)
  for (const [dateString, courts] of courtUpdates) {
    const scheduleData = existingSchedules.get(dateString) || {}

    // 3a) Bu grubun ESKİ snapshot girdilerini temizle (kort değişiminde bayat
    //     eski kort anahtarı kalmasın). Bkz. clearGroupSlotsInSchedule.
    clearGroupSlotsInSchedule(scheduleData, groupId)

    // 3b) Yeni slotları yaz.
    for (const [courtId, times] of courts) {
      if (!scheduleData[courtId]) scheduleData[courtId] = {}
      for (const [time, slotData] of times) {
        scheduleData[courtId][time] = slotData
      }
    }
    existingSchedules.set(dateString, scheduleData)
  }

  // Phase 4: Batch write - reservations + courtSchedule updates
  let batch = writeBatch(db)
  let opCount = 0

  const flushBatch = async () => {
    if (opCount > 0) {
      await batch.commit()
      batch = writeBatch(db)
      opCount = 0
    }
  }

  for (const { id, data } of pendingReservations) {
    batch.set(doc(db, 'reservations', id), data)
    opCount++
    if (opCount >= BATCH_LIMIT) await flushBatch()
  }

  for (const dateString of dateStrings) {
    const scheduleRef = doc(db, 'courtSchedule', dateString)
    batch.set(scheduleRef, {
      schedule: existingSchedules.get(dateString),
      lastUpdated: serverTimestamp()
    }, { merge: true })
    opCount++
    if (opCount >= BATCH_LIMIT) await flushBatch()
  }

  await flushBatch()

  console.log(`✅ ${pendingReservations.length} grup rezervasyonu oluşturuldu`)
  return pendingReservations.length
}

/**
 * Sync group schedule: update Group.schedule, reservations, courtSchedule, and all member profiles.
 * Single source of truth - ensures StudentManagement and GroupManagement stay in sync.
 *
 * @param groupId - Group document ID
 * @param newSchedule - Schedule slots (StudentManagement: day=monday, court=court-1 OR GroupManagement: day=Pazartesi, court=K1)
 * @param options - fromToday: only create future reservations from today (for profile updates)
 */
export async function syncGroupSchedule(
  groupId: string,
  newSchedule: ScheduleSlotBase[],
  options?: SyncGroupScheduleOptions
): Promise<string[]> {
  const normalizedSchedule = toGroupFormat(newSchedule)

  const groupRef = doc(db, 'groups', groupId)
  const groupSnap = await getDoc(groupRef)
  if (!groupSnap.exists()) {
    throw new Error(`Grup bulunamadı: ${groupId}`)
  }

  const groupData = groupSnap.data()
  const members: GroupMember[] = groupData.members || []
  const membershipType = options?.membershipType || groupData.membershipType || 'adult_group'
  const fromToday = options?.fromToday ?? false
  const groupName: string = groupData.name || ''

  // 1. Update Group.schedule (single source of truth)
  await updateDoc(groupRef, {
    schedule: normalizedSchedule,
    updatedAt: serverTimestamp()
  })
  console.log('📋 Grup programı güncellendi')

  // 2. Delete future reservations
  await deleteFutureGroupReservations(groupId)

  // 3. Create new reservations (if schedule and members exist)
  const skippedSlots: string[] = []
  if (normalizedSchedule.length > 0 && members.length > 0) {
    await createFutureGroupReservations(groupId, normalizedSchedule, members, membershipType, fromToday, groupName, skippedSlots)
  }

  // 4. Update all members' membershipType, groupAssignment and groupSchedule.weeklyPlan
  // Üyelerin üyelik tipi ve grup ataması her zaman grup ile senkron olmalı;
  // aksi halde "Temel Üyelik" gibi eski değerler takılı kalabilir.
  const weeklyPlan = groupToStudentFormat(normalizedSchedule)
  const updatePromises = members.map((member) => {
    const studentRef = doc(db, 'users', member.id)
    return updateDoc(studentRef, {
      membershipType,
      groupAssignment: groupId,
      groupSchedule: { weeklyPlan },
      updatedAt: serverTimestamp()
    })
  })
  await Promise.all(updatePromises)
  console.log(`✅ ${members.length} öğrenci profili güncellendi (membershipType=${membershipType}, groupAssignment=${groupId})`)

  // Kort kiralaması yüzünden ders yazılmayan slotlar (çağıran uyarı gösterir).
  return skippedSlots
}

/** Admin'e gösterilecek uyarı metni; atlanan slot yoksa boş string. */
export function skippedLessonsWarning(skippedSlots: string[]): string {
  if (skippedSlots.length === 0) return ''
  const shown = skippedSlots.slice(0, 5).join(', ')
  const rest = skippedSlots.length > 5 ? ` (+${skippedSlots.length - 5})` : ''
  return `Kort kiralaması olan saatlere ders yazılmadı: ${shown}${rest}. Dersi istiyorsanız önce kiralamayı iptal edin.`
}
