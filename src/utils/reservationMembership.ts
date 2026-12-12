// Kort rezervasyonunu KENDİ adına yalnız "UTA PLUS" hakkı olan öğrenci açabilir.
// Hak, üyelik türünden BAĞIMSIZ ayrı bir alandır: users/{uid}.reservationAccess.
// (Eskiden membershipType === 'plus' idi; grup mantığı aynı alanı grubun türüyle
// ezdiği için PLUS ile grup üyeliği birlikte yaşayamıyordu.) Admin/boss herkes
// adına açmaya devam eder. Asıl zorlama firestore.rules'tadır
// (isReservationMember); buradakiler arayüz içindir.
export const RESERVATION_MEMBERSHIP_KEY = 'plus'

export const RESERVATION_MEMBERSHIP_MESSAGE =
  'Kort rezervasyonu yalnızca UTA PLUS üyelerine açıktır. Bilgi için akademi ile iletişime geçin.'

/** Öğrenci kendi adına rezervasyon açabilir mi? */
export function canSelfReserve(user?: { reservationAccess?: boolean | null } | null): boolean {
  return user?.reservationAccess === true
}

/**
 * Admin üyelik türünü 'plus'a ÇEVİRDİĞİ kayıtta hak otomatik verilir (eski
 * alışkanlık çalışsın). Yalnız geçişte: tür zaten 'plus' iken yapılan alakasız
 * kayıtlar, butonla kaldırılmış hakkı geri vermez. Otomatik geri alma yoktur.
 */
export function grantsReservationAccess(oldType?: string | null, newType?: string | null): boolean {
  return newType === RESERVATION_MEMBERSHIP_KEY && oldType !== RESERVATION_MEMBERSHIP_KEY
}
