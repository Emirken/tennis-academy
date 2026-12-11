// Kort rezervasyonunu KENDİ adına yalnız bu üyelik türündeki ("UTA PLUS")
// öğrenci açabilir; diğer üyelik türlerine rezervasyon kapalıdır. Admin/boss
// herkes adına açmaya devam eder. Asıl zorlama firestore.rules'tadır
// (isReservationMember); buradakiler arayüz içindir.
// ponytail: tek anahtar sabit; birden çok tür gerekirse membershipTypes
// dokümanına "rezervasyon yapabilir" bayrağı ekle, kural ve arayüz onu okusun.
export const RESERVATION_MEMBERSHIP_KEY = 'plus'

export const RESERVATION_MEMBERSHIP_MESSAGE =
  'Kort rezervasyonu yalnızca UTA PLUS üyelerine açıktır. Bilgi için akademi ile iletişime geçin.'

/** Öğrenci bu üyelik türüyle kendi adına rezervasyon açabilir mi? */
export function canSelfReserve(membershipType?: string | null): boolean {
  return membershipType === RESERVATION_MEMBERSHIP_KEY
}
