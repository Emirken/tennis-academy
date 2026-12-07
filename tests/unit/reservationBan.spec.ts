import { describe, it, expect, beforeEach, vi } from 'vitest'

// Rezervasyon engeli: saf yardımcılar + admin yazım servisi. Kuralın kendisi
// tests/unit/firestore-rules.spec.ts'te (emülatör) sınanır.
const updates: Array<{ path: string; data: Record<string, unknown> }> = []
const notify = vi.fn()

vi.mock('firebase/firestore', () => ({
  doc: (_db: unknown, col: string, id: string) => ({ path: `${col}/${id}` }),
  updateDoc: vi.fn(async (ref: { path: string }, data: Record<string, unknown>) => {
    updates.push({ path: ref.path, data })
  }),
  serverTimestamp: () => 'SERVER_TS',
}))
vi.mock('@/services/firebase', () => ({ db: {} }))
vi.mock('@/services/notificationService', () => ({
  notificationService: { createStudentNotification: (...args: unknown[]) => notify(...args) },
}))

import { applyReservationBan, clearReservationBan } from '../../src/services/reservationBan'
import {
  RESERVATION_BAN_DAYS,
  banUntilToDate,
  isReservationBanActive,
  reservationBanBlockedMessage,
  reservationBanNotice,
  reservationBanUntil,
} from '../../src/utils/reservationBan'

const DAY = 24 * 60 * 60 * 1000
const NOW = new Date('2026-12-07T10:00:00Z')

beforeEach(() => {
  updates.length = 0
  notify.mockReset()
  notify.mockResolvedValue('n1')
})

describe('reservationBan yardımcıları', () => {
  it('seçenekler 3, 5 ve 7 gün', () => {
    expect([...RESERVATION_BAN_DAYS]).toEqual([3, 5, 7])
  })

  it('bitiş anı = şimdi + N×24 saat', () => {
    expect(reservationBanUntil(5, NOW).getTime()).toBe(NOW.getTime() + 5 * DAY)
  })

  it('engel yalnız bitiş anı ilerideyken aktif', () => {
    expect(isReservationBanActive(new Date(NOW.getTime() + 1), NOW)).toBe(true)
    expect(isReservationBanActive(new Date(NOW.getTime()), NOW)).toBe(false)
    expect(isReservationBanActive(new Date(NOW.getTime() - DAY), NOW)).toBe(false)
    expect(isReservationBanActive(null, NOW)).toBe(false)
    expect(isReservationBanActive(undefined, NOW)).toBe(false)
  })

  it('Firestore Timestamp (toDate) değerini de okur', () => {
    const ts = { toDate: () => new Date(NOW.getTime() + DAY) }
    expect(banUntilToDate(ts)?.getTime()).toBe(NOW.getTime() + DAY)
    expect(isReservationBanActive(ts, NOW)).toBe(true)
  })

  it('bildirim metni seçilen gün sayısını taşır', () => {
    expect(reservationBanNotice(7)).toBe('Son rezervasyona gelmediğiniz için 7 gün rezervasyon yapamazsınız.')
  })

  it('engelli mesajı bitiş anını içerir', () => {
    expect(reservationBanBlockedMessage(new Date(2026, 11, 10, 14, 30))).toMatch(
      /^Son rezervasyona gelmediğiniz için 10 Aralık 14:30 tarihine kadar rezervasyon yapamazsınız\.$/
    )
  })
})

describe('reservationBan servisi', () => {
  it('applyReservationBan: users belgesine bitiş anını yazar + öğrenciye bildirim', async () => {
    const before = Date.now()
    const until = await applyReservationBan('stu-1', 3)
    const after = Date.now()

    expect(until.getTime()).toBeGreaterThanOrEqual(before + 3 * DAY)
    expect(until.getTime()).toBeLessThanOrEqual(after + 3 * DAY)
    expect(updates).toEqual([
      { path: 'users/stu-1', data: { reservationBanUntil: until, updatedAt: 'SERVER_TS' } },
    ])
    expect(notify).toHaveBeenCalledWith(
      'stu-1',
      'Rezervasyon Engeli',
      'Son rezervasyona gelmediğiniz için 3 gün rezervasyon yapamazsınız.',
      'system',
      { days: 3 },
    )
  })

  it('bildirim gönderilemese de engel yazılmış sayılır', async () => {
    notify.mockRejectedValue(new Error('offline'))
    await expect(applyReservationBan('stu-1', 7)).resolves.toBeInstanceOf(Date)
    expect(updates).toHaveLength(1)
  })

  it('clearReservationBan: alanı null yapar, bildirim göndermez', async () => {
    await clearReservationBan('stu-1')
    expect(updates).toEqual([
      { path: 'users/stu-1', data: { reservationBanUntil: null, updatedAt: 'SERVER_TS' } },
    ])
    expect(notify).not.toHaveBeenCalled()
  })
})
