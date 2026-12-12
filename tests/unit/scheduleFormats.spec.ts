import { describe, it, expect } from 'vitest'
import { groupToStudentFormat, normalizeForComparison } from '@/utils/scheduleFormats'

/**
 * Öğrenci kaydında "haftalık program değişti mi?" kararı yalnız bu
 * karşılaştırmaya dayanır (StudentManagement.saveStudentChanges): yanlışlıkla
 * "değişti" derse öğrencinin gelecek dersleri silinip yeniden yazılır.
 */
describe('normalizeForComparison', () => {
  // Firestore map alanlarını rastgele sırayla döndürür (canlıda 50 slotun 44'ü).
  const stored = [
    { time: '10:00', court: 'court-1', day: 'monday' },
    { court: 'court-2', day: 'friday', time: '18:00' },
  ]

  it('alan sırası farklı ama içeriği aynı program DEĞİŞMEMİŞ sayılır', () => {
    const form = groupToStudentFormat(stored)
    expect(JSON.stringify(form)).not.toBe(JSON.stringify(stored)) // ham karşılaştırma yanılır
    expect(normalizeForComparison(form)).toBe(normalizeForComparison(stored))
  })

  it('Pazartesi/K1 ile monday/court-1 aynı sayılır', () => {
    expect(normalizeForComparison([{ day: 'Pazartesi', time: '10:00', court: 'K1' }]))
      .toBe(normalizeForComparison([{ day: 'monday', time: '10:00', court: 'court-1' }]))
  })

  it('gün, saat, kort ya da slot sayısı değişince DEĞİŞMİŞ sayılır', () => {
    const base = normalizeForComparison(stored)
    expect(normalizeForComparison([{ ...stored[0], day: 'tuesday' }, stored[1]])).not.toBe(base)
    expect(normalizeForComparison([{ ...stored[0], time: '11:00' }, stored[1]])).not.toBe(base)
    expect(normalizeForComparison([{ ...stored[0], court: 'court-3' }, stored[1]])).not.toBe(base)
    expect(normalizeForComparison([stored[0]])).not.toBe(base)
  })
})
