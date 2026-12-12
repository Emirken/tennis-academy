import { describe, it, expect } from 'vitest'
import {
  canSelfReserve,
  grantsReservationAccess,
  RESERVATION_MEMBERSHIP_KEY,
} from '@/utils/reservationMembership'

describe('canSelfReserve — rezervasyon yalnız UTA PLUS hakkı olana açık', () => {
  it('reservationAccess true → açabilir (üyelik türü ne olursa olsun)', () => {
    expect(canSelfReserve({ reservationAccess: true })).toBe(true)
    // Grup üyesi + PLUS birlikte yaşar: tür grubun türü, hak ayrı alanda.
    expect(canSelfReserve({ reservationAccess: true, membershipType: 'adult_group' } as any)).toBe(true)
  })

  it("üyelik türü 'plus' tek başına YETMEZ (hak ayrı alan)", () => {
    expect(canSelfReserve({ membershipType: 'plus' } as any)).toBe(false)
  })

  it.each([[{ reservationAccess: false }], [{ reservationAccess: null }], [{}], [null], [undefined]])(
    '%o → açamaz',
    (user) => {
      expect(canSelfReserve(user as any)).toBe(false)
    }
  )
})

describe("grantsReservationAccess — tür 'plus'a geçince hak verilir", () => {
  it('anahtar plus', () => {
    expect(RESERVATION_MEMBERSHIP_KEY).toBe('plus')
  })

  it.each([['basic'], ['adult_group'], [null], [undefined]])("%s → plus: verir", (oldType) => {
    expect(grantsReservationAccess(oldType, 'plus')).toBe(true)
  })

  it('zaten plus iken kayıt: vermez (butonla kaldırılan hak geri gelmesin)', () => {
    expect(grantsReservationAccess('plus', 'plus')).toBe(false)
  })

  it.each([['plus', 'basic'], ['basic', 'adult_group'], ['plus', null]])('%s → %s: vermez', (o, n) => {
    expect(grantsReservationAccess(o, n)).toBe(false)
  })
})
