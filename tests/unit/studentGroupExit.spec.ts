import { describe, it, expect } from 'vitest'
import {
  resolveGroupExitOnSave,
  isGoingPassive,
  passiveConfirmMessage,
  isOnOrAfterDay,
  groupIdsToLeave,
} from '@/utils/studentGroupExit'

// Grup türü sayılan üyelik anahtarları (membershipTypesStore.isGroupType taklidi)
const GROUP_TYPES = ['adult_group', 'private_group_3_8', 'tennis_school_age']
const isGroupMembership = (t?: string | null) => GROUP_TYPES.includes(t ?? '')

describe('resolveGroupExitOnSave — grup öğrencisi pasife alınınca gruptan çıkarma', () => {
  it('grup öğrencisi pasife alınınca: basic, grup yok, çıkarılıyor', () => {
    const d = resolveGroupExitOnSave({
      oldMembershipType: 'adult_group',
      oldGroupAssignment: 'group-1',
      formMembershipType: 'adult_group',
      formGroupAssignment: 'group-1',
      newStatus: 'inactive',
    }, isGroupMembership)

    expect(d.goingPassiveFromGroup).toBe(true)
    expect(d.effectiveMembershipType).toBe('basic')
    expect(d.effectiveGroupAssignment).toBeNull()
    expect(d.groupBeingRemoved).toBe(true)
  })

  it('grup öğrencisi aktif kalıyorsa (değişiklik yok): grupta kalır', () => {
    const d = resolveGroupExitOnSave({
      oldMembershipType: 'adult_group',
      oldGroupAssignment: 'group-1',
      formMembershipType: 'adult_group',
      formGroupAssignment: 'group-1',
      newStatus: 'active',
    }, isGroupMembership)

    expect(d.goingPassiveFromGroup).toBe(false)
    expect(d.effectiveMembershipType).toBe('adult_group')
    expect(d.effectiveGroupAssignment).toBe('group-1')
    expect(d.groupBeingRemoved).toBe(false)
  })

  it('basic öğrenci pasife alınınca: grup mantığı no-op', () => {
    const d = resolveGroupExitOnSave({
      oldMembershipType: 'basic',
      oldGroupAssignment: null,
      formMembershipType: 'basic',
      formGroupAssignment: '',
      newStatus: 'inactive',
    }, isGroupMembership)

    expect(d.goingPassiveFromGroup).toBe(false)
    expect(d.effectiveMembershipType).toBe('basic')
    expect(d.effectiveGroupAssignment).toBeNull()
    expect(d.groupBeingRemoved).toBe(false)
  })

  it('özel ders öğrencisi pasife alınınca: grup mantığı no-op, tür korunur', () => {
    const d = resolveGroupExitOnSave({
      oldMembershipType: 'private_1_45',
      oldGroupAssignment: null,
      formMembershipType: 'private_1_45',
      formGroupAssignment: '',
      newStatus: 'inactive',
    }, isGroupMembership)

    expect(d.goingPassiveFromGroup).toBe(false)
    expect(d.effectiveMembershipType).toBe('private_1_45')
    expect(d.effectiveGroupAssignment).toBeNull()
    expect(d.groupBeingRemoved).toBe(false)
  })

  it('aktifken grup değişimi (eski id ≠ yeni id): normal değişim akışı bozulmaz', () => {
    const d = resolveGroupExitOnSave({
      oldMembershipType: 'adult_group',
      oldGroupAssignment: 'group-1',
      formMembershipType: 'adult_group',
      formGroupAssignment: 'group-2',
      newStatus: 'active',
    }, isGroupMembership)

    expect(d.goingPassiveFromGroup).toBe(false)
    expect(d.effectiveGroupAssignment).toBe('group-2')
    // groupAssignment değişiyor ama gruptan çıkma değil (yeni grup atanıyor)
    expect(d.groupBeingRemoved).toBe(false)
  })

  it('zaten inactive + grup alanları dolu yeniden kaydedilirse: kendiliğinden onarır (idempotent)', () => {
    const d = resolveGroupExitOnSave({
      oldMembershipType: 'private_group_3_8',
      oldGroupAssignment: 'group-9',
      formMembershipType: 'private_group_3_8',
      formGroupAssignment: 'group-9',
      newStatus: 'inactive',
    }, isGroupMembership)

    expect(d.goingPassiveFromGroup).toBe(true)
    expect(d.effectiveMembershipType).toBe('basic')
    expect(d.effectiveGroupAssignment).toBeNull()
    expect(d.groupBeingRemoved).toBe(true)
  })

  it('pasif + yeni grup seçimi aynı kayıtta: pasif kazanır (grup atanmaz)', () => {
    const d = resolveGroupExitOnSave({
      oldMembershipType: 'adult_group',
      oldGroupAssignment: 'group-1',
      formMembershipType: 'adult_group',
      formGroupAssignment: 'group-2',
      newStatus: 'inactive',
    }, isGroupMembership)

    expect(d.goingPassiveFromGroup).toBe(true)
    expect(d.effectiveGroupAssignment).toBeNull()
    expect(d.groupBeingRemoved).toBe(true)
  })
})

// Canlıda grupların çoğu isGroupType=false bir türle tanımlı (private_package_1_8,
// private_1_45, vip…). Gruptan çıkma kararı üyelik TÜRÜNE bakıyordu: böyle bir
// grubun üyesi herhangi bir alan için düzenlenip kaydedilince gruptan düşüyor,
// gelecek dersleri siliniyordu. Karar artık grup ATAMASINA dayanır.
describe('resolveGroupExitOnSave — grup-türü olmayan türle tanımlı grubun üyesi', () => {
  it('türü ve grubu değişmeden kaydedilirse: grupta KALIR', () => {
    const d = resolveGroupExitOnSave({
      oldMembershipType: 'private_package_1_8',
      oldGroupAssignment: 'group-1',
      formMembershipType: 'private_package_1_8',
      formGroupAssignment: 'group-1',
      newStatus: 'active',
    }, isGroupMembership)

    expect(d.effectiveMembershipType).toBe('private_package_1_8')
    expect(d.effectiveGroupAssignment).toBe('group-1')
    expect(d.groupBeingRemoved).toBe(false)
  })

  it('pasife alınınca: basic, grup yok, çıkarılıyor (tür grup-türü olmasa da)', () => {
    const d = resolveGroupExitOnSave({
      oldMembershipType: 'private_package_1_8',
      oldGroupAssignment: 'group-1',
      formMembershipType: 'private_package_1_8',
      formGroupAssignment: 'group-1',
      newStatus: 'inactive',
    }, isGroupMembership)

    expect(d.goingPassiveFromGroup).toBe(true)
    expect(d.effectiveMembershipType).toBe('basic')
    expect(d.effectiveGroupAssignment).toBeNull()
    expect(d.groupBeingRemoved).toBe(true)
  })

  it('türü başka bir grup-dışı türe çevrilirse: gruptan çıkar (form ataması kalsa bile)', () => {
    const d = resolveGroupExitOnSave({
      oldMembershipType: 'private_package_1_8',
      oldGroupAssignment: 'group-1',
      formMembershipType: 'private_1_45',
      formGroupAssignment: 'group-1',
      newStatus: 'active',
    }, isGroupMembership)

    expect(d.effectiveGroupAssignment).toBeNull()
    expect(d.groupBeingRemoved).toBe(true)
  })

  it('grup türündeki üye grup-dışı türe (ör. plus) çevrilirse: gruptan çıkar', () => {
    const d = resolveGroupExitOnSave({
      oldMembershipType: 'adult_group',
      oldGroupAssignment: 'group-1',
      formMembershipType: 'plus',
      formGroupAssignment: '',
      newStatus: 'active',
    }, isGroupMembership)

    expect(d.effectiveMembershipType).toBe('plus')
    expect(d.effectiveGroupAssignment).toBeNull()
    expect(d.groupBeingRemoved).toBe(true)
  })

  it('grupsuz özel ders öğrencisi: bayat form ataması gruba SOKMAZ', () => {
    const d = resolveGroupExitOnSave({
      oldMembershipType: 'private_1_45',
      oldGroupAssignment: null,
      formMembershipType: 'private_1_45',
      formGroupAssignment: 'group-9',
      newStatus: 'active',
    }, isGroupMembership)

    expect(d.effectiveGroupAssignment).toBeNull()
    expect(d.groupBeingRemoved).toBe(false)
  })
})

describe('pasife alma — yardımcılar', () => {
  it('basic öğrenci aynı kayıtta hem gruba hem pasife alınırsa: pasif kazanır', () => {
    const d = resolveGroupExitOnSave({
      oldMembershipType: 'basic',
      oldGroupAssignment: null,
      formMembershipType: 'adult_group',
      formGroupAssignment: 'group-2',
      newStatus: 'inactive',
    }, isGroupMembership)

    expect(d.effectiveMembershipType).toBe('basic')
    expect(d.effectiveGroupAssignment).toBeNull()
  })

  it('isGoingPassive: yalnız inactive durumuna GEÇİŞTE true', () => {
    expect(isGoingPassive('active', 'inactive')).toBe(true)
    expect(isGoingPassive('approved', 'inactive')).toBe(true)
    expect(isGoingPassive('inactive', 'inactive')).toBe(false)
    expect(isGoingPassive('inactive', 'active')).toBe(false)
    expect(isGoingPassive('active', 'active')).toBe(false)
  })

  it('onay metni grup çıkışını ve rezervasyon engelini söyler', () => {
    const msg = passiveConfirmMessage('Ali Veli')
    expect(msg).toContain('Ali Veli')
    expect(msg).toContain('Tüm gruplardan çıkarılır')
    expect(msg).toContain('rezervasyon yapamaz')
  })

  it('isOnOrAfterDay: Timestamp/Date/string — bugün dahil, dün hariç', () => {
    const today = new Date(2026, 11, 9) // 9 Ara 2026 yerel gece yarısı
    const ts = (d: Date) => ({ toDate: () => d })
    expect(isOnOrAfterDay(ts(new Date(2026, 11, 9, 3)), today)).toBe(true)
    expect(isOnOrAfterDay(new Date(2026, 11, 10), today)).toBe(true)
    expect(isOnOrAfterDay('2026-12-09', today)).toBe(true)
    expect(isOnOrAfterDay(ts(new Date(2026, 11, 8, 23)), today)).toBe(false)
    expect(isOnOrAfterDay('2026-12-08', today)).toBe(false)
    expect(isOnOrAfterDay(undefined, today)).toBe(false)
  })

  const groups = [
    { id: 'g1', members: [{ id: 's1' }, { id: 's2' }] },
    { id: 'g2', members: [{ id: 's1' }] },
    { id: 'g3', members: [{ id: 's9' }] },
    { id: 'g4', members: null },
  ]

  it('groupIdsToLeave: pasife alınınca üyesi olduğu TÜM gruplar', () => {
    expect(groupIdsToLeave(groups, 's1', 'g1', null, true).sort()).toEqual(['g1', 'g2'])
  })

  it('groupIdsToLeave: members[] bayatsa da eski grup atanır', () => {
    expect(groupIdsToLeave(groups, 's5', 'g3', null, true)).toEqual(['g3'])
  })

  it('groupIdsToLeave: aktif grup değişimi → yalnız eski grup', () => {
    expect(groupIdsToLeave(groups, 's1', 'g1', 'g3', false)).toEqual(['g1'])
  })

  it('groupIdsToLeave: aktif + grup aynı → çıkış yok', () => {
    expect(groupIdsToLeave(groups, 's1', 'g1', 'g1', false)).toEqual([])
  })
})
