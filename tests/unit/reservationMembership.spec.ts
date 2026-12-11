import { describe, it, expect } from 'vitest'
import { canSelfReserve, RESERVATION_MEMBERSHIP_KEY } from '@/utils/reservationMembership'

describe('canSelfReserve — rezervasyon yalnız UTA PLUS üyeye açık', () => {
  it("'plus' üye rezervasyon açabilir", () => {
    expect(RESERVATION_MEMBERSHIP_KEY).toBe('plus')
    expect(canSelfReserve('plus')).toBe(true)
  })

  it.each([['basic'], ['adult_group'], ['court_rental_1h'], ['Plus'], [''], [null], [undefined]])(
    '%s → açamaz',
    (membershipType) => {
      expect(canSelfReserve(membershipType)).toBe(false)
    }
  )
})
