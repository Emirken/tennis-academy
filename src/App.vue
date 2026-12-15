<template>
  <v-app>
    <AppHeader />

    <v-main class="page-info">
      <router-view />
    </v-main>

    <AppFooter />

    <!-- Geçici şifreyle giriş yapan kullanıcı için zorunlu şifre belirleme dialog'u.
         Global olduğu için kullanıcı hangi sayfada olursa olsun gösterilir ve
         şifre belirlenene kadar kapatılamaz. -->
    <ForcePasswordReset />

    <!-- Tek seferlik duyuru (sistem güncellemesi); "Anladım" sonrası bir daha açılmaz. -->
    <AnnouncementDialog />
  </v-app>
</template>

<script setup lang="ts">
import AppHeader from '@/components/common/AppHeader.vue'
import AppFooter from '@/components/common/AppFooter.vue'
import ForcePasswordReset from '@/components/common/ForcePasswordReset.vue'
import AnnouncementDialog from '@/components/common/AnnouncementDialog.vue'
</script>

<style>

.page-info{
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}
.v-application {
  font-family: 'Roboto', sans-serif;
}

.tennis-gradient {
  background: linear-gradient(135deg, #b8642f 0%, #d17d45 100%);
}

.court-pattern {
  background-image:
      linear-gradient(90deg, rgba(255,255,255,0.1) 50%, transparent 50%),
      linear-gradient(rgba(255,255,255,0.1) 50%, transparent 50%);
  background-size: 20px 20px;
}
</style>