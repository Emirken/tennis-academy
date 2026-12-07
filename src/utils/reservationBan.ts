// Rezervasyon engeli — rezervasyon yapıp gelmeyen öğrenciye admin'in öğrenci
// profilinden verdiği geçici engel. Tek alan: users/{uid}.reservationBanUntil
// (engelin bittiği an). Süre dolunca engel kendiliğinden kalkar; zamanlayıcı yok.
// Asıl zorlama firestore.rules'tadır (isReservationBanned); buradakiler arayüz
// ve yazım içindir. Bu dosya saf yardımcıları içerir (Firestore'a dokunmaz).

export const RESERVATION_BAN_DAYS = [3, 5, 7] as const
export type ReservationBanDays = (typeof RESERVATION_BAN_DAYS)[number]

/** Firestore Timestamp, Date ya da boş değer. */
export type BanUntilValue = Date | { toDate: () => Date } | null | undefined

/** Alan değerini Date'e çevirir (Timestamp → toDate). Engel yoksa null. */
export function banUntilToDate(value: BanUntilValue): Date | null {
  if (!value) return null
  return value instanceof Date ? value : value.toDate()
}

/** Engelin biteceği an: verildiği andan itibaren N×24 saat. */
export function reservationBanUntil(days: ReservationBanDays, now: Date = new Date()): Date {
  return new Date(now.getTime() + days * 24 * 60 * 60 * 1000)
}

/** Engel hâlâ sürüyor mu? Bitiş anı geçtiyse engel kalkmıştır. */
export function isReservationBanActive(value: BanUntilValue, now: Date = new Date()): boolean {
  const until = banUntilToDate(value)
  return !!until && until.getTime() > now.getTime()
}

/** Bitiş anının okunur hali (ör. "10 Aralık 14:30"). */
export function formatBanUntil(value: BanUntilValue): string {
  const until = banUntilToDate(value)
  if (!until) return ''
  return until.toLocaleString('tr-TR', {
    day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
  })
}

/** Engel verildiğinde öğrenciye giden bildirim metni. */
export function reservationBanNotice(days: ReservationBanDays): string {
  return `Son rezervasyona gelmediğiniz için ${days} gün rezervasyon yapamazsınız.`
}

/** Engelli öğrenci rezervasyon denediğinde/formu açtığında gösterilen metin. */
export function reservationBanBlockedMessage(value: BanUntilValue): string {
  return `Son rezervasyona gelmediğiniz için ${formatBanUntil(value)} tarihine kadar rezervasyon yapamazsınız.`
}
