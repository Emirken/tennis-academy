import { describe, it, expect } from 'vitest'
import { useSingleFlight } from '../../src/utils/singleFlight'

describe('useSingleFlight (çift tık koruması)', () => {
  it('işlem sürerken gelen tıklar yeni işlem başlatmaz', async () => {
    const { busy, run } = useSingleFlight()
    let started = 0
    let finish!: () => void
    const action = () => {
      started++
      return new Promise<void>(resolve => { finish = resolve })
    }

    const first = run(action)
    await Promise.all([run(action), run(action)])
    expect(started).toBe(1)
    expect(busy.value).toBe(true)

    finish()
    await first
    expect(busy.value).toBe(false)
  })

  it('işlem hata verse de kilit açılır', async () => {
    const { busy, run } = useSingleFlight()
    await expect(run(async () => { throw new Error('ağ') })).rejects.toThrow('ağ')
    expect(busy.value).toBe(false)

    let started = 0
    await run(async () => { started++ })
    expect(started).toBe(1)
  })
})
