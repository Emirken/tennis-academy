import { ref } from 'vue'

/**
 * İşlem sürerken gelen ikinci tıkı yok sayar; `busy` düğmenin :loading'ine bağlanır.
 *
 * NEDEN: Gruplar > "Güncelle" penceresi program senkronu bitene kadar açık kalıyor,
 * düğme kilitsiz olduğu için her tık yeni bir senkron başlatıyordu. Eşzamanlı
 * senkronlar aynı dersleri üst üste yazdı (canlı iz 2026-09-23: 10 saniyede 12 kopya).
 */
export function useSingleFlight() {
  const busy = ref(false)
  const run = async (action: () => Promise<unknown>): Promise<void> => {
    if (busy.value) return
    busy.value = true
    try {
      await action()
    } finally {
      busy.value = false
    }
  }
  return { busy, run }
}
