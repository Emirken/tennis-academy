// Firestore EMÜLATÖRÜ gerektirir:
//   npx firebase emulators:exec --only firestore "npx vitest run tests/integration/slotConflictGuard.spec.ts"
//
// Canlı olay (2026-12): aynı kort + saate iki kayıt. Birim testleri saf
// findSlotConflict'i kapsar; bu dosya GERÇEK Firestore sorgusunu doğrular —
// kiralamanın `date` alanı UTC gece yarısı, dersinki yerel saatlidir ve kort
// yazımları farklıdır (court-3 / K3); aralık sorgusu ikisini de yakalamalı.
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest'

const holder = vi.hoisted(() => ({ db: null as any }))
vi.mock('@/services/firebase', () => ({
  get db() {
    return holder.db
  },
}))

import { createFutureGroupReservations } from '@/services/groupScheduleSync'
import { fetchReservationsOnDay, findSlotConflict } from '@/services/courtAvailability'

let testEnv: RulesTestEnvironment

const OPEN_RULES = `
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} { allow read, write: if true; }
  }
}`

const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

// Bugünden sonraki ilk Cumartesi (bugün Cumartesi ise bir sonraki hafta).
const nextSaturday = (): Date => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  do d.setDate(d.getDate() + 1)
  while (d.getDay() !== 6)
  return d
}

// Öğrenci formunun yazdığı şekil: date = dateKey gününün UTC gece yarısı.
const seedRental = (dateKey: string, over: Record<string, unknown> = {}) => {
  const [y, m, d] = dateKey.split('-').map(Number)
  return holder.db.collection('reservations').add({
    studentId: 'renter',
    courtId: 'court-3',
    courtName: 'Kort 3',
    date: new Date(Date.UTC(y, m - 1, d)),
    dateKey,
    startTime: '15:00',
    endTime: '16:00',
    type: 'court-rental',
    status: 'confirmed',
    ...over,
  })
}

const groupLessonDays = async (): Promise<string[]> => {
  const snap = await holder.db.collection('reservations').where('groupId', '==', 'g1').get()
  return snap.docs.map((doc: any) => ymd(doc.data().date.toDate())).sort()
}

const generate = (skipped: string[]) =>
  createFutureGroupReservations(
    'g1',
    [{ day: 'Cumartesi', time: '15:00', court: 'K3' }],
    [{ id: 's1', name: 'Ali Veli' }] as any,
    'adult_group',
    true,
    'Deneme Grubu',
    skipped
  )

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'tennis-academy-slot-guard',
    firestore: { rules: OPEN_RULES },
  })
  holder.db = testEnv.unauthenticatedContext().firestore()
})

beforeEach(async () => {
  await testEnv.clearFirestore()
})

afterAll(async () => {
  await testEnv.cleanup()
})

describe('Slot çakışma guard\'ı (emülatör)', () => {
  it('grup dersi üretimi kort kiralaması olan güne ders YAZMAZ, diğer haftaları yazar', async () => {
    const taken = ymd(nextSaturday())
    await seedRental(taken)

    const skipped: string[] = []
    const created = await generate(skipped)

    const days = await groupLessonDays()
    expect(days).not.toContain(taken)
    expect(days.length).toBe(created)
    expect(created).toBeGreaterThan(8)
    expect(skipped).toEqual([`${taken.split('-').reverse().join('.')} 15:00 K3`])
  })

  it('onay bekleyen (pending) kiralama da dersi engeller; iptal edilmiş engellemez', async () => {
    const first = nextSaturday()
    const second = new Date(first)
    second.setDate(second.getDate() + 7)
    await seedRental(ymd(first), { status: 'pending' })
    await seedRental(ymd(second), { status: 'cancelled' })

    await generate([])

    const days = await groupLessonDays()
    expect(days).not.toContain(ymd(first))
    expect(days).toContain(ymd(second))
  })

  it('kiralama yokken hiçbir hafta atlanmaz', async () => {
    const skipped: string[] = []
    await generate(skipped)
    expect(skipped).toEqual([])
    expect(await groupLessonDays()).toContain(ymd(nextSaturday()))
  })

  it('admin takvimi kontrolü: o günün canlı kayıtlarında dersi ve kiralamayı bulur', async () => {
    const day = ymd(nextSaturday())
    await generate([]) // Cumartesi 15:00 K3 grup dersi (yerel saatli date)
    await seedRental(day, { startTime: '17:00', endTime: '18:00', status: 'pending' })

    const docs = await fetchReservationsOnDay(day)

    // Dersin üstüne elle kiralama (K3 15:00) → çakışma
    expect(findSlotConflict(docs, { courtId: 'K3', dateKey: day, startTime: '15:00', endTime: '16:00' })).not.toBeNull()
    // Onay bekleyen talebin üstüne (court-3 17:00) → çakışma
    expect(findSlotConflict(docs, { courtId: 'K3', dateKey: day, startTime: '17:00', endTime: '18:00' })?.status).toBe('pending')
    // Boş saat ve başka kort → serbest
    expect(findSlotConflict(docs, { courtId: 'K3', dateKey: day, startTime: '16:00', endTime: '17:00' })).toBeNull()
    expect(findSlotConflict(docs, { courtId: 'K2', dateKey: day, startTime: '15:00', endTime: '16:00' })).toBeNull()
  })
})
