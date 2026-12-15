// Firestore EMÜLATÖRÜ gerektirir:
//   npx firebase emulators:exec --only firestore "npx vitest run tests/integration/groupLessonIdempotency.spec.ts"
//
// Canlı olay (2026-06..12): aynı grup dersleri aynı öğrenciye üst üste yazıldı.
// Gruplar > "Güncelle" art arda tıklanınca ders üretimi aynı anda birkaç kez
// koştu (2026-09-23: 10 saniyede 12 kopya). Üretim kaç kez ve hangi sırayla
// koşarsa koşsun her ders TEK doküman olmalı; var olan (iptal dahil) ders
// yeniden yazılmamalı.
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest'

const holder = vi.hoisted(() => ({ db: null as any }))
vi.mock('@/services/firebase', () => ({
  get db() {
    return holder.db
  },
}))

import { createFutureGroupReservations } from '@/services/groupScheduleSync'

let testEnv: RulesTestEnvironment

const OPEN_RULES = `
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} { allow read, write: if true; }
  }
}`

const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

// Bugünden sonraki ilk Salı, 20:00 (yerel).
const nextTuesdayEvening = (): Date => {
  const d = new Date()
  d.setHours(20, 0, 0, 0)
  do d.setDate(d.getDate() + 1)
  while (d.getDay() !== 2)
  return d
}

const generate = () =>
  createFutureGroupReservations(
    'g1',
    [{ day: 'Salı', time: '20:00', court: 'K1' }],
    [{ id: 's1', name: 'Ali Veli' }] as any,
    'adult_group',
    true,
    'Akşam Grubu'
  )

type Lesson = { id: string; day: string; status: string }

const lessons = async (): Promise<Lesson[]> => {
  const snap = await holder.db.collection('reservations').where('groupId', '==', 'g1').get()
  return snap.docs.map((doc: any) => ({ id: doc.id, day: ymd(doc.data().date.toDate()), status: doc.data().status }))
}

const days = (list: Lesson[]) => list.map(l => l.day)

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'demo-group-lesson-idempotency',
    firestore: { rules: OPEN_RULES },
  })
  holder.db = testEnv.unauthenticatedContext().firestore()
})

beforeEach(async () => {
  await testEnv.clearFirestore()
})

afterAll(async () => {
  await testEnv.cleanup()
})

describe('Grup dersi üretimi tekrar yazmaz (emülatör)', () => {
  it('aynı anda iki kez koşan üretim her dersi bir kez yazar', async () => {
    await Promise.all([generate(), generate()])

    const list = await lessons()
    expect(list.length).toBeGreaterThan(8)
    expect(new Set(days(list)).size).toBe(list.length)
  })

  it('iptal edilmiş ders yeniden üretimde açılmaz, kopyası da yazılmaz', async () => {
    await generate()
    const before = await lessons()
    const cancelled = before.find(l => l.day === ymd(nextTuesdayEvening()))!
    await holder.db.collection('reservations').doc(cancelled.id).update({ status: 'cancelled' })

    await generate()

    const after = await lessons()
    expect(after.length).toBe(before.length)
    expect(after.filter(l => l.day === cancelled.day)).toEqual([{ ...cancelled, status: 'cancelled' }])
  })

  it('eski biçimli (rastgele id, court-1) ders varsa o güne ikinci ders yazılmaz', async () => {
    const day = nextTuesdayEvening()
    const legacy = await holder.db.collection('reservations').add({
      date: day,
      courtId: 'court-1',
      startTime: '20:00',
      endTime: '21:00',
      groupId: 'g1',
      groupAssignment: 'g1',
      studentId: 's1',
      studentName: 'Ali Veli',
      type: 'group-lesson',
      groupSchedule: true,
      status: 'confirmed',
    })

    await generate()

    const list = await lessons()
    expect(list.filter(l => l.day === ymd(day)).map(l => l.id)).toEqual([legacy.id])
    expect(new Set(days(list)).size).toBe(list.length)
  })
})
