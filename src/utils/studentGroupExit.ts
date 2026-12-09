// Bir grup öğrencisi pasife (status='inactive') alınınca gruptan otomatik çıkarma
// kararını üreten saf (yan etkisiz) mantık. saveStudentChanges bu kararı kullanarak
// mevcut gruptan-çıkarma dallarını (yoklama arşivi, kendi gelecek rezervasyonlarını
// silme, members[] çıkarma) doğal olarak tetikler.

import { normalizeReservationDate } from './dailyReservationLimit'

export interface GroupExitInput {
  oldMembershipType?: string | null
  oldGroupAssignment?: string | null
  formMembershipType?: string | null
  formGroupAssignment?: string | null
  newStatus?: string | null
}

export interface GroupExitDecision {
  /** Gruba dahil bir öğrenci pasife alınıyor mu? */
  goingPassiveFromGroup: boolean
  /** Firestore'a yazılacak üyelik türü (pasife alınınca 'basic'). */
  effectiveMembershipType: string
  /** Firestore'a yazılacak grup ataması (gruptan çıkınca null). */
  effectiveGroupAssignment: string | null
  /** Öğrenci gruptan çıkarılıyor mu? (members[] + rezervasyon temizliği bunu izler) */
  groupBeingRemoved: boolean
}

/**
 * Bir grup öğrencisi pasife alınınca gruptan çıkarma kararını üretir.
 *
 * Pasife alma kuralı: yeni durum 'inactive' VE öğrenci eskiden bir grup türünde
 * VE bir gruba atanmışsa → üyelik 'basic'e çekilir, grup ataması temizlenir.
 * Bu durumda yeni grup seçimi yapılmış olsa bile pasif kazanır (grup atanmaz).
 */
export function resolveGroupExitOnSave(
  input: GroupExitInput,
  isGroupMembership: (t?: string | null) => boolean
): GroupExitDecision {
  const goingInactive = input.newStatus === 'inactive'
  const goingPassiveFromGroup =
    goingInactive &&
    isGroupMembership(input.oldMembershipType) &&
    !!input.oldGroupAssignment

  // Pasif öğrenci hiçbir grupta olamaz: formda grup türü seçilmiş olsa bile
  // (ör. basic öğrenci aynı kayıtta hem gruba hem pasife alınırsa) basic'e çekilir.
  const formMembershipType = input.formMembershipType || 'basic'
  const effectiveMembershipType =
    goingPassiveFromGroup || (goingInactive && isGroupMembership(formMembershipType))
      ? 'basic'
      : formMembershipType

  const isGroup = isGroupMembership(effectiveMembershipType)
  const effectiveGroupAssignment = isGroup
    ? (input.formGroupAssignment || null)
    : null

  const groupBeingRemoved =
    !!input.oldGroupAssignment && !effectiveGroupAssignment

  return {
    goingPassiveFromGroup,
    effectiveMembershipType,
    effectiveGroupAssignment,
    groupBeingRemoved,
  }
}

/** Öğrenci BU kayıtla pasife mi alınıyor? (zaten pasifse uyarı tekrarlanmaz) */
export function isGoingPassive(oldStatus?: string | null, newStatus?: string | null): boolean {
  return newStatus === 'inactive' && oldStatus !== 'inactive'
}

/** Pasife almadan önce admin'e gösterilen onay metni. */
export function passiveConfirmMessage(fullName: string): string {
  return [
    `${fullName} pasife alınsın mı?`,
    '',
    '• Tüm gruplardan çıkarılır',
    '• Gelecek grup dersleri silinir',
    '• Pasif olduğu sürece rezervasyon yapamaz',
  ].join('\n')
}

/** Pasif öğrenci rezervasyon formunu açtığında/denediğinde gösterilen metin
 *  (asıl zorlama firestore.rules: isInactiveStudent). */
export const INACTIVE_RESERVATION_MESSAGE =
  'Hesabınız pasif durumda olduğu için rezervasyon yapamazsınız. Lütfen akademi ile iletişime geçin.'

/**
 * Kayıt tarihi verilen günde ya da sonrasında mı? (yerel gün granülerliği)
 *
 * Gelecek ders temizliği eskiden `studentId == X && groupSchedule == true &&
 * date >= bugün` sorgusuyla yapılıyordu; bu sorgu Firestore'da bileşik indeks
 * ister ve indeks olmadığından HATA fırlatıyordu ("Öğrenci güncellenirken hata
 * oluştu" — pasife alma / gruptan çıkarma). Artık yalnız studentId ile sorgulanır,
 * tarih ve tür bu yardımcıyla bellekte süzülür.
 */
export function isOnOrAfterDay(date: unknown, day: Date): boolean {
  const key = normalizeReservationDate(date)
  const dayKey = normalizeReservationDate(day)
  return !!key && !!dayKey && key >= dayKey
}

/**
 * Öğrencinin members[] listesinden çıkarılacağı grup id'leri.
 * - Grup değişti/kaldırıldıysa: eski grup.
 * - Pasife alınıyorsa: üyesi göründüğü TÜM gruplar (groupAssignment tek başına
 *   güvenilmez; öğrenci başka grupların members[] listesinde de kalmış olabilir).
 */
export function groupIdsToLeave(
  groups: Array<{ id?: string; members?: Array<{ id?: string }> | null }>,
  studentId: string,
  oldGroupAssignment: string | null | undefined,
  newGroupAssignment: string | null | undefined,
  goingInactive: boolean
): string[] {
  const ids = new Set<string>()
  if (oldGroupAssignment && oldGroupAssignment !== newGroupAssignment) ids.add(oldGroupAssignment)
  if (goingInactive) {
    for (const g of groups) {
      if (g.id && (g.members || []).some(m => m.id === studentId)) ids.add(g.id)
    }
  }
  return [...ids]
}
