import { describe, it, expect } from 'vitest'
import { findSlotConflict } from '@/services/courtAvailability'

// Canlı olay (2026-12): aynı kort + aynı saate iki kayıt düşüyordu.
//  - Grup dersi üretimi mevcut kort kiralamasına bakmıyordu (5 Ara K3 15:00).
//  - Admin takviminden elle kiralama yalnız ekranda yüklü haftaya bakıyordu.
// findSlotConflict her iki yazım yolunun ortak, canlı veriye bakan kontrolüdür.

const rental = {
  type: 'court-rental',
  status: 'confirmed',
  courtId: 'court-3',
  dateKey: '2026-12-05',
  date: new Date(Date.UTC(2026, 11, 5)),
  startTime: '15:00',
  endTime: '16:00',
}

const lesson = {
  type: 'lesson',
  reservationType: 'group-lesson',
  status: 'confirmed',
  courtId: 'K1',
  groupId: 'g1',
  date: new Date(2026, 11, 7, 17, 0),
  startTime: '17:00',
  endTime: '18:00',
}

const slot = (over: Record<string, string> = {}) => ({
  courtId: 'K3',
  dateKey: '2026-12-05',
  startTime: '15:00',
  endTime: '16:00',
  ...over,
})

describe('findSlotConflict', () => {
  it('kort yazımı farklı olsa da (K3 / court-3) aynı slottaki kiralamayı bulur', () => {
    expect(findSlotConflict([rental], slot())).toBe(rental)
  })

  it('onay bekleyen (pending) kiralama da slotu tutar', () => {
    expect(findSlotConflict([{ ...rental, status: 'pending' }], slot())).not.toBeNull()
  })

  it('iptal edilmiş kayıt slotu tutmaz', () => {
    expect(findSlotConflict([{ ...rental, status: 'cancelled' }], slot())).toBeNull()
  })

  it('başka gün, başka kort ya da bitişik saat çakışma değildir', () => {
    expect(findSlotConflict([rental], slot({ dateKey: '2026-12-12' }))).toBeNull()
    expect(findSlotConflict([rental], slot({ courtId: 'K2' }))).toBeNull()
    expect(findSlotConflict([rental], slot({ startTime: '16:00', endTime: '17:00' }))).toBeNull()
  })

  it('kısmi örtüşmeyi yakalar (90 dk ders, 16:00 kiralama)', () => {
    expect(findSlotConflict([{ ...rental, startTime: '16:00', endTime: '17:00' }],
      slot({ startTime: '15:00', endTime: '16:30' }))).not.toBeNull()
  })

  it('dolgusuz bitiş saati ("9:00") ve eksik bitiş saati doğru yorumlanır', () => {
    const early = { ...rental, startTime: '08:00', endTime: '9:00' }
    expect(findSlotConflict([early], slot({ startTime: '08:00', endTime: '09:00' }))).not.toBeNull()
    expect(findSlotConflict([early], slot({ startTime: '09:00', endTime: '10:00' }))).toBeNull()
    expect(findSlotConflict([{ ...rental, endTime: undefined }], slot())).not.toBeNull()
  })

  it('dateKey yoksa date alanının yerel gününe bakar (dersler)', () => {
    expect(findSlotConflict([lesson], {
      courtId: 'court-1', dateKey: '2026-12-07', startTime: '17:00', endTime: '18:00',
    })).toBe(lesson)
  })

  it('rentalsOnly: dersler sayılmaz (grup üretimi yalnız kiralamaya bakar)', () => {
    const q = { courtId: 'K1', dateKey: '2026-12-07', startTime: '17:00', endTime: '18:00' }
    expect(findSlotConflict([lesson], q, { rentalsOnly: true })).toBeNull()
  })

  it('silinmiş grubun yetim dersi çakışma sayılmaz', () => {
    const q = { courtId: 'K1', dateKey: '2026-12-07', startTime: '17:00', endTime: '18:00' }
    expect(findSlotConflict([lesson], q, { existingGroupIds: new Set(['baska']) })).toBeNull()
    expect(findSlotConflict([lesson], q, { existingGroupIds: new Set(['g1']) })).toBe(lesson)
  })
})
