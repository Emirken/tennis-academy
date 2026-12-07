// Rezervasyon engelinin yazımı (admin, öğrenci profili). Kural tarafı:
// users güncellemesi yalnız admin/boss'a açık; öğrenci bu alanı yazamaz.
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '@/services/firebase'
import { notificationService } from '@/services/notificationService'
import {
  reservationBanNotice,
  reservationBanUntil,
  type ReservationBanDays,
} from '@/utils/reservationBan'

/**
 * Öğrenciye `days` günlük rezervasyon engeli koyar ve bildirim gönderir.
 * Engelin bittiği anı döndürür. Bildirim gönderilemese de engel yürürlüktedir.
 */
export async function applyReservationBan(studentId: string, days: ReservationBanDays): Promise<Date> {
  const until = reservationBanUntil(days)
  await updateDoc(doc(db, 'users', studentId), {
    reservationBanUntil: until,
    updatedAt: serverTimestamp(),
  })
  try {
    await notificationService.createStudentNotification(
      studentId,
      'Rezervasyon Engeli',
      reservationBanNotice(days),
      'system',
      { days },
    )
  } catch (error) {
    console.error('Rezervasyon engeli bildirimi gönderilemedi:', error)
  }
  return until
}

/** Engeli süresi dolmadan kaldırır (yanlış verilen engel için). */
export async function clearReservationBan(studentId: string): Promise<void> {
  await updateDoc(doc(db, 'users', studentId), {
    reservationBanUntil: null,
    updatedAt: serverTimestamp(),
  })
}
