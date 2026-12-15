<template>
  <!-- Tek seferlik duyuru: uygulama açılınca çıkar, yalnız "Anladım" ile kapanır ve
       bu tarayıcıda bir daha açılmaz. -->
  <v-dialog :model-value="show" persistent max-width="440">
    <v-card>
      <v-card-title class="d-flex align-center pa-4 bg-primary text-white">
        <v-icon icon="mdi-bullhorn-outline" class="mr-2" />
        Duyuru
      </v-card-title>

      <v-card-text class="pa-4 text-body-1">
        Bu gece <strong>00:00 – 02:00</strong> saatleri arasında sistem güncellemesi olacaktır.
        Bu süre içinde sisteme erişimde kesinti yaşanabilir.
        <div class="mt-3 font-weight-medium">Bilginize.</div>
      </v-card-text>

      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn color="primary" variant="flat" @click="acknowledge">Anladım</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { StorageHelpers } from '@/services/helpers'

// Yeni bir duyuru yazarken anahtarı da değiştir; yoksa eski "Anladım" yeni duyuruyu gizler.
// ponytail: "Anladım" tarayıcıda tutulur; aynı kişi başka cihazdan girerse orada bir kez daha
// görür. Hesap bazlı gerekirse users/{uid}'ye alan + firestore.rules izni.
const STORAGE_KEY = 'tennis_academy_announcement_2026-12-16'
// Güncelleme bitince ("bu gece" artık yanlış olur) kimseye gösterme.
const SHOW_UNTIL = Date.parse('2026-12-16T02:00:00+03:00')

const show = ref(Date.now() < SHOW_UNTIL && StorageHelpers.getItem<boolean>(STORAGE_KEY) !== true)

function acknowledge() {
  show.value = false
  StorageHelpers.setItem(STORAGE_KEY, true)
}
</script>
