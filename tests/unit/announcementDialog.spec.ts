import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import AnnouncementDialog from '@/components/common/AnnouncementDialog.vue'

// Vuetify yerine sade taslaklar: v-dialog içeriği yalnız model-value true iken çizer,
// v-btn gerçek <button> olur (tıklama dinleyicisi ona düşer).
const Pass = defineComponent({ setup: (_, { slots }) => () => h('div', slots.default?.()) })
const VDialog = defineComponent({
  props: { modelValue: Boolean },
  setup: (props, { slots }) => () => (props.modelValue ? h('div', { class: 'dialog' }, slots.default?.()) : null)
})
const VBtn = defineComponent({ setup: (_, { slots }) => () => h('button', slots.default?.()) })
const components = {
  VDialog, VBtn, VCard: Pass, VCardTitle: Pass, VCardText: Pass, VCardActions: Pass, VIcon: Pass, VSpacer: Pass
}
const mountDialog = () => mount(AnnouncementDialog, { global: { components } })

describe('AnnouncementDialog (tek seferlik duyuru)', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.useRealTimers())

  it('güncellemeden önce açılır; "Anladım" ile kapanır ve bir daha açılmaz', async () => {
    vi.setSystemTime(new Date('2026-12-15T21:00:00+03:00'))

    const first = mountDialog()
    expect(first.find('.dialog').exists()).toBe(true)
    expect(first.text()).toContain('00:00 – 02:00')
    expect(first.text()).toContain('Bilginize')

    await first.get('button').trigger('click')
    expect(first.find('.dialog').exists()).toBe(false)
    first.unmount()

    // Sayfa yeniden açıldı: aynı tarayıcıda tekrar gösterilmez.
    expect(mountDialog().find('.dialog').exists()).toBe(false)
  })

  it('güncelleme bitince (02:00 sonrası) hiç açılmaz', () => {
    vi.setSystemTime(new Date('2026-12-16T02:00:00+03:00'))
    expect(mountDialog().find('.dialog').exists()).toBe(false)
  })
})
