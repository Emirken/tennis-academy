<template>
  <div class="student-management">
    <v-container fluid class="pa-0">
      <v-container>
        <!-- Enhanced Welcome Section -->
        <div class="welcome-section mt-6 mb-6">
          <v-row align="center" class="py-4">
            <v-col cols="12" md="8">
              <div class="welcome-content">
                <h1 class="welcome-title mb-3">
                  <v-icon icon="mdi-account-group" class="mr-3" color="white" />
                  Öğrenci Yönetimi
                </h1>
                <p class="welcome-subtitle">
                  Öğrenci profillerini, üyeliklerini ve hesap bilgilerini yönetin
                </p>
              </div>
            </v-col>
            <v-col cols="12" md="4" class="text-md-right">
              <div class="date-time-widget">
                <div class="current-date">{{ getCurrentDate() }}</div>
                <div class="current-time">{{ filteredStudents.length }} Öğrenci</div>
              </div>
            </v-col>
          </v-row>
        </div>
        <!-- Enhanced Stats Cards -->
        <v-row class="mb-6">
          <v-col cols="12" sm="6" md="3">
            <v-card class="stat-card modern-card" elevation="0">
              <div class="stat-card-overlay"></div>
              <v-card-text class="stat-content">
                <div class="stat-icon-wrapper primary-gradient">
                  <v-icon icon="mdi-account-multiple" size="32" color="white" />
                </div>
                <div class="stat-details">
                  <h3 class="stat-number primary--text">{{ stats.totalStudents }}</h3>
                  <p class="stat-label">Toplam Öğrenci</p>
                  <div class="stat-trend">
                    <v-icon size="16" color="success">mdi-trending-up</v-icon>
                    <span class="trend-text">+{{ stats.newThisMonth }} bu ay</span>
                  </div>
                </div>
              </v-card-text>
            </v-card>
          </v-col>

          <v-col cols="12" sm="6" md="3">
            <v-card class="stat-card modern-card" elevation="0">
              <div class="stat-card-overlay"></div>
              <v-card-text class="stat-content">
                <div class="stat-icon-wrapper success-gradient">
                  <v-icon icon="mdi-account-check" size="32" color="white" />
                </div>
                <div class="stat-details">
                  <h3 class="stat-number success--text">{{ stats.activeStudents }}</h3>
                  <p class="stat-label">Aktif Öğrenci</p>
                  <div class="stat-trend">
                    <v-icon size="16" color="success">mdi-check-circle</v-icon>
                    <span class="trend-text">Bu hafta</span>
                  </div>
                </div>
              </v-card-text>
            </v-card>
          </v-col>

          <v-col cols="12" sm="6" md="3">
            <v-card class="stat-card modern-card" elevation="0">
              <div class="stat-card-overlay"></div>
              <v-card-text class="stat-content">
                <div class="stat-icon-wrapper warning-gradient">
                  <v-icon icon="mdi-account-clock" size="32" color="white" />
                </div>
                <div class="stat-details">
                  <h3 class="stat-number warning--text">{{ stats.inactiveStudents }}</h3>
                  <p class="stat-label">Pasif Öğrenci</p>
                  <div class="stat-trend">
                    <v-icon size="16" color="warning">mdi-clock-alert</v-icon>
                    <span class="trend-text">Bu ay</span>
                  </div>
                </div>
              </v-card-text>
            </v-card>
          </v-col>

          <v-col cols="12" sm="6" md="3">
            <v-card class="stat-card modern-card" elevation="0">
              <div class="stat-card-overlay"></div>
              <v-card-text class="stat-content">
                <div class="stat-icon-wrapper amber-gradient">
                  <v-icon icon="mdi-cash-multiple" size="32" color="white" />
                </div>
                <div class="stat-details">
                  <h3 class="stat-number amber--text">{{ totalBalance.toLocaleString('tr-TR') }}₺</h3>
                  <p class="stat-label">Toplam Bakiye</p>
                  <div class="stat-trend">
                    <v-icon size="16" color="amber">mdi-currency-try</v-icon>
                    <span class="trend-text">Nakit akışı</span>
                  </div>
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <!-- Enhanced Filters Section -->
        <v-card class="modern-card mb-6" elevation="0">
          <div class="action-card-overlay"></div>
          <v-card-title class="pa-4">
            <div class="d-flex align-center">
              <div class="stat-icon-wrapper info-gradient mr-4" style="width: 48px; height: 48px;">
                <v-icon icon="mdi-filter" size="24" color="white" />
              </div>
              <div>
                <h3 class="text-h6 font-weight-bold mb-0">Filtreler ve Arama</h3>
                <p class="text-body-2 text-grey-600 mb-0">Öğrencileri filtreleyin ve hızlı arama yapın</p>
              </div>
            </div>
          </v-card-title>
          <v-card-text class="pa-4">
            <v-row>
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="filters.search"
                    label="Öğrenci Ara"
                    variant="outlined"
                    prepend-inner-icon="mdi-magnify"
                    density="compact"
                    clearable
                    placeholder="İsim, email veya telefon ara..."
                />
              </v-col>
              <v-col cols="12" md="4">
                <v-select
                    v-model="filters.membership"
                    label="Üyelik Türü"
                    :items="membershipTypes"
                    variant="outlined"
                    density="compact"
                    clearable
                    prepend-inner-icon="mdi-card-account-details"
                />
              </v-col>
              <v-col cols="12" md="4">
                <v-select
                    v-model="filters.status"
                    label="Durum"
                    :items="statusOptions"
                    variant="outlined"
                    density="compact"
                    clearable
                    prepend-inner-icon="mdi-account-check"
                />
              </v-col>
            </v-row>

            <!-- Kayıt formu filtreleri -->
            <v-row dense class="mt-1">
              <v-col cols="12" sm="6" md="3">
                <v-select
                    v-model="registrationFilters.trainingType"
                    label="Eğitim Türü"
                    :items="TRAINING_TYPE_OPTIONS"
                    item-title="title"
                    item-value="value"
                    variant="outlined"
                    density="compact"
                    clearable
                    prepend-inner-icon="mdi-tennis"
                />
              </v-col>
              <v-col cols="12" sm="6" md="3">
                <v-select
                    v-model="registrationFilters.referralSource"
                    label="Nereden Duydu"
                    :items="REFERRAL_SOURCE_OPTIONS"
                    item-title="title"
                    item-value="value"
                    variant="outlined"
                    density="compact"
                    clearable
                    prepend-inner-icon="mdi-bullhorn"
                />
              </v-col>
              <v-col cols="12" sm="6" md="3">
                <v-select
                    v-model="registrationFilters.age"
                    label="Yaş"
                    :items="AGE_FILTER_OPTIONS"
                    item-title="title"
                    item-value="value"
                    variant="outlined"
                    density="compact"
                    clearable
                    prepend-inner-icon="mdi-account-child"
                />
              </v-col>
              <v-col cols="12" sm="6" md="3">
                <v-select
                    v-model="registrationFilters.marketing"
                    label="Pazarlama İzni"
                    :items="MARKETING_FILTER_OPTIONS"
                    item-title="title"
                    item-value="value"
                    variant="outlined"
                    density="compact"
                    clearable
                    prepend-inner-icon="mdi-email-check"
                />
              </v-col>
              <v-col cols="12" sm="6" md="3">
                <v-text-field
                    v-model="registrationFilters.joinedFrom"
                    label="Kayıt tarihi (başlangıç)"
                    type="date"
                    variant="outlined"
                    density="compact"
                    clearable
                />
              </v-col>
              <v-col cols="12" sm="6" md="3">
                <v-text-field
                    v-model="registrationFilters.joinedTo"
                    label="Kayıt tarihi (bitiş)"
                    type="date"
                    variant="outlined"
                    density="compact"
                    clearable
                />
              </v-col>
              <v-col cols="12" sm="6" md="3" class="d-flex align-center">
                <v-checkbox
                    v-model="registrationFilters.healthOnly"
                    label="Sağlık durumu bildirenler"
                    density="compact"
                    hide-details
                />
              </v-col>
              <v-col cols="12" sm="6" md="3" class="d-flex align-center justify-end">
                <v-btn variant="text" prepend-icon="mdi-filter-remove" @click="resetRegistrationFilters">
                  Form Filtrelerini Temizle
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <!-- Enhanced Students Table -->
        <v-card class="modern-card" elevation="0">
          <div class="action-card-overlay"></div>
          <v-card-title class="pa-6 d-flex justify-space-between align-center">
            <div class="d-flex align-center">
              <div class="stat-icon-wrapper success-gradient mr-4" style="width: 48px; height: 48px;">
                <v-icon icon="mdi-table" size="24" color="white" />
              </div>
              <div>
                <h3 class="text-h6 font-weight-bold mb-0">Öğrenci Listesi</h3>
                <p class="text-body-2 text-grey-600 mb-0">Tüm öğrenci bilgileri ve detayları</p>
              </div>
            </div>
            <div class="d-flex  align-center gap-2">
              <v-chip color="success" variant="flat" class="mr-2 font-weight-bold">
                {{ filteredStudents.length }} öğrenci
              </v-chip>
              <v-btn
                  color="primary"
                  variant="tonal"
                  prepend-icon="mdi-file-delimited-outline"
                  class="mr-2"
                  :disabled="filteredStudents.length === 0"
                  @click="exportFilteredStudentsCsv"
              >
                CSV İndir
              </v-btn>
              <v-btn
                  color="success"
                  prepend-icon="mdi-account-plus"
                  @click="openAddStudentDialog"
              >
                Öğrenci Ekle
              </v-btn>
            </div>
          </v-card-title>

          <v-card-text class="pa-0">
            <v-data-table
                :headers="headers"
                :items="filteredStudents"
                :items-per-page="itemsPerPage"
                :loading="loading"
                class="elevation-0"
                loading-text="Öğrenciler yükleniyor..."
                no-data-text="Henüz öğrenci kaydı bulunmamaktadır"
            >
              <template #item.student="{ item }">
                <div class="d-flex align-center py-2">
                  <v-avatar
                      :color="(item.status === 'active' || item.status === 'approved') ? 'success' : item.status === 'suspended' ? 'error' : item.status === 'pending' ? 'warning' : 'grey'"
                      class="mr-3"
                      size="40"
                  >
                    <span class="white--text font-weight-bold text-h6">
                      {{ item.firstName?.charAt(0) }}{{ item.lastName?.charAt(0) }}
                    </span>
                  </v-avatar>
                  <div>
                    <div class="font-weight-bold text-body-1 d-flex align-center">
                      {{ item.firstName }} {{ item.lastName }}
                      <!-- Veli bilgisi ikonu (uygun üyelik türünde ya da 18 yaş altında) -->
                      <v-icon
                          v-if="needsParentInfo(item.membershipType, item.isMinor)"
                          icon="mdi-information-outline"
                          size="16"
                          color="info"
                          class="ml-2"
                      >
                        <v-tooltip activator="parent" location="top">
                          <template v-if="item.parentFirstName || item.parentLastName || item.parentPhone">
                            Veli: {{ `${item.parentFirstName || ''} ${item.parentLastName || ''}`.trim() || '—' }}<br>
                            Tel: {{ item.parentPhone || '—' }}
                          </template>
                          <template v-else>Veli bilgisi girilmemiş</template>
                        </v-tooltip>
                      </v-icon>
                    </div>
                    <div class="text-body-2 text-grey-600">{{ item.phone_number }}</div>
                  </div>
                </div>
              </template>

              <template #item.membershipType="{ item }">
                <div class="d-flex flex-column align-start">
                  <v-chip
                      :color="getMembershipColor(item.membershipType)"
                      variant="flat"
                      size="small"
                      class="font-weight-bold mb-1"
                  >
                    {{ getMembershipDisplayName(item.membershipType) }}
                  </v-chip>
                  <!-- UTA PLUS rezervasyon hakkı (üyelik türünden bağımsız) -->
                  <v-chip
                      v-if="item.reservationAccess"
                      color="amber-darken-2"
                      variant="flat"
                      size="x-small"
                      class="font-weight-bold mb-1"
                  >
                    UTA PLUS
                  </v-chip>
                  <!-- Grup bilgisi -->
                  <v-chip
                      v-if="item.groupAssignment"
                      :color="getGroupStatusColor(item.membershipType, item.groupAssignment)"
                      variant="outlined"
                      size="x-small"
                      class="font-weight-medium"
                  >
                    <v-icon start size="12">mdi-account-group</v-icon>
                    {{ getGroupDisplayNameWithCapacity(item.membershipType, item.groupAssignment) }}
                  </v-chip>
                </div>
              </template>

              <template #item.status="{ item }">
                <v-chip
                    :color="getStatusColor(item.status)"
                    variant="flat"
                    size="small"
                    :class="['font-weight-bold', item.status === 'pending' ? 'pending-chip' : '']"
                >
                  <v-icon
                      start
                      size="16"
                      :icon="getStatusIcon(item.status)"
                  />
                  {{ getStatusDisplayName(item.status) }}
                </v-chip>
              </template>

              <template #item.joinDate="{ item }">
                <div class="text-body-2">
                  {{ formatDate(item.joinDate) }}
                </div>
              </template>

              <template #item.balance="{ item }">
                <div class="font-weight-bold" :class="getBalanceColor(item.balance)">
                  {{ item.balance?.toLocaleString('tr-TR') }}₺
                </div>
              </template>

              <template #item.actions="{ item }">
                <div class="d-flex justify-center gap-2">
                  <v-btn
                      icon
                      size="small"
                      color="primary"
                      variant="tonal"
                      @click="viewStudentDetails(item)"
                  >
                    <v-icon size="16">mdi-eye</v-icon>
                    <v-tooltip activator="parent" location="top">Profili Görüntüle</v-tooltip>
                  </v-btn>
                  <v-btn
                      class="ml-2"
                      icon
                      size="small"
                      color="error"
                      variant="tonal"
                      @click="deleteStudent(item)"
                  >
                    <v-icon size="16">mdi-delete</v-icon>
                    <v-tooltip activator="parent" location="top">Sil</v-tooltip>
                  </v-btn>
                </div>
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </v-container>
    </v-container>

    <!-- Enhanced Student Details Dialog -->
    <v-dialog
        v-model="showStudentDetailsDialog"
        max-width="900"
        scrollable
    >
      <v-card class="modern-card" elevation="8">
        <v-card-title class="pa-0">
          <div class="welcome-section" style="margin: 0; border-radius: 0;">
            <div class="welcome-content py-4 px-4">
              <div class="d-flex align-center">
                <v-avatar
                    :color="(selectedStudent?.status === 'active' || selectedStudent?.status === 'approved') ? 'success' : selectedStudent?.status === 'suspended' ? 'error' : selectedStudent?.status === 'pending' ? 'warning' : 'grey'"
                    class="mr-4"
                    size="56"
                >
                  <span class="white--text font-weight-bold text-h5">
                    {{ selectedStudent?.firstName?.charAt(0) }}{{ selectedStudent?.lastName?.charAt(0) }}
                  </span>
                </v-avatar>
                <div>
                  <h2 class="text-h5 font-weight-bold text-white mb-1">
                    {{ selectedStudent?.firstName }} {{ selectedStudent?.lastName }}
                  </h2>
                  <p class="text-body-1 text-white opacity-90 mb-0">
                    {{ selectedStudent?.phone_number }}
                  </p>
                </div>
                <v-spacer />
                <v-btn
                    icon
                    color="white"
                    variant="text"
                    @click="showStudentDetailsDialog = false"
                >
                  <v-icon>mdi-close</v-icon>
                </v-btn>
              </div>
            </div>
          </div>
        </v-card-title>

        <v-card-text class="pa-0">
          <v-container class="py-4">
            <v-row>
              <!-- Student Info Section -->
              <v-col cols="12" md="6">
                <v-card class="modern-card mb-4" elevation="2">
                  <v-card-title class="pa-4 bg-primary text-white">
                    <v-icon icon="mdi-account-details" class="mr-2" />
                    Kişisel Bilgiler
                  </v-card-title>
                  <v-card-text class="pa-4">
                    <div v-if="!isEditMode">
                      <div class="info-item mb-3">
                        <label class="info-label">Ad Soyad:</label>
                        <span class="info-value">{{ selectedStudent?.firstName }} {{ selectedStudent?.lastName }}</span>
                      </div>
                      <div class="info-item mb-3">
                        <label class="info-label">E-posta:</label>
                        <span class="info-value">{{ selectedStudent?.email }}</span>
                      </div>
                      <div class="info-item mb-3">
                        <label class="info-label">Telefon:</label>
                        <span class="info-value">{{ selectedStudent?.phone_number }}</span>
                      </div>
                      <div class="info-item mb-3">
                        <label class="info-label">Adres:</label>
                        <span class="info-value">{{ selectedStudent?.address }}</span>
                      </div>
                      <div class="info-item" :class="{ 'mb-3': needsParentInfo(selectedStudent?.membershipType, selectedStudent?.isMinor) }">
                        <label class="info-label">Acil Durum İletişim:</label>
                        <span class="info-value">{{ selectedStudent?.emergencyContact }}</span>
                      </div>
                      <!-- Veli bilgileri (uygun üyelik türünde ya da 18 yaş altında) -->
                      <template v-if="needsParentInfo(selectedStudent?.membershipType, selectedStudent?.isMinor)">
                        <v-divider class="my-2" />
                        <div class="info-item mb-3">
                          <label class="info-label">Veli Ad Soyad:</label>
                          <span class="info-value">
                            {{ (selectedStudent?.parentFirstName || selectedStudent?.parentLastName)
                              ? `${selectedStudent?.parentFirstName || ''} ${selectedStudent?.parentLastName || ''}`.trim()
                              : '—' }}
                          </span>
                        </div>
                        <div class="info-item mb-3">
                          <label class="info-label">Veli Telefon:</label>
                          <span class="info-value">{{ selectedStudent?.parentPhone || '—' }}</span>
                        </div>
                        <div class="info-item mb-3">
                          <label class="info-label">Veli E-posta:</label>
                          <span class="info-value">{{ selectedStudent?.parentEmail || '—' }}</span>
                        </div>
                        <div class="info-item">
                          <label class="info-label">Yakınlık:</label>
                          <span class="info-value">{{ parentRelationLabel(selectedStudent?.parentRelation || '') || '—' }}</span>
                        </div>
                      </template>
                    </div>
                    <div v-else>
                      <v-text-field
                          v-model="editForm.firstName"
                          label="Ad"
                          variant="outlined"
                          density="compact"
                          class="mb-3"
                      />
                      <v-text-field
                          v-model="editForm.lastName"
                          label="Soyad"
                          variant="outlined"
                          density="compact"
                          class="mb-3"
                      />
                      <v-text-field
                          v-model="editForm.email"
                          label="E-posta"
                          variant="outlined"
                          density="compact"
                          class="mb-3"
                      />
                      <v-text-field
                          v-model="editForm.phone_number"
                          label="Telefon"
                          variant="outlined"
                          density="compact"
                          class="mb-3"
                      />
                      <v-textarea
                          v-model="editForm.address"
                          label="Adres"
                          variant="outlined"
                          density="compact"
                          rows="2"
                          class="mb-3"
                      />
                      <v-text-field
                          v-model="editForm.emergencyContact"
                          label="Acil Durum İletişim"
                          variant="outlined"
                          density="compact"
                          :class="{ 'mb-3': needsParentInfo(editForm.membershipType, editRegistration.isMinor) }"
                      />
                      <!-- Veli bilgileri (uygun üyelik türünde ya da 18 yaş altında gösterilir) -->
                      <template v-if="needsParentInfo(editForm.membershipType, editRegistration.isMinor)">
                        <v-divider class="mb-3" />
                        <div class="text-subtitle-2 font-weight-bold mb-2 text-grey-700">Veli Bilgileri</div>
                        <v-text-field
                            v-model="editForm.parentFirstName"
                            label="Veli Adı"
                            variant="outlined"
                            density="compact"
                            class="mb-3"
                        />
                        <v-text-field
                            v-model="editForm.parentLastName"
                            label="Veli Soyadı"
                            variant="outlined"
                            density="compact"
                            class="mb-3"
                        />
                        <v-text-field
                            v-model="editForm.parentPhone"
                            label="Veli Telefon"
                            variant="outlined"
                            density="compact"
                            class="mb-3"
                        />
                        <v-text-field
                            v-model="editForm.parentEmail"
                            label="Veli E-posta"
                            variant="outlined"
                            density="compact"
                            class="mb-3"
                        />
                        <v-select
                            v-model="editForm.parentRelation"
                            label="Yakınlık"
                            :items="PARENT_RELATION_OPTIONS"
                            item-title="title"
                            item-value="value"
                            variant="outlined"
                            density="compact"
                            clearable
                        />
                      </template>
                    </div>
                  </v-card-text>
                </v-card>
              </v-col>

              <!-- Membership & Status Section -->
              <v-col cols="12" md="6">
                <v-card class="modern-card mb-4" elevation="2">
                  <v-card-title class="pa-4 bg-success text-white">
                    <v-icon icon="mdi-card-account-details" class="mr-2" />
                    Üyelik Bilgileri
                  </v-card-title>
                  <v-card-text class="pa-4">
                    <div v-if="!isEditMode">
                      <div class="info-item mb-3">
                        <label class="info-label">Üyelik Türü:</label>
                        <v-chip
                            :color="getMembershipColor(selectedStudent?.membershipType)"
                            variant="flat"
                            size="small"
                            class="font-weight-bold"
                        >
                          {{ getMembershipDisplayName(selectedStudent?.membershipType) }}
                        </v-chip>
                        <v-chip
                            v-if="selectedStudent?.reservationAccess"
                            color="amber-darken-2"
                            variant="flat"
                            size="small"
                            class="font-weight-bold ml-1"
                            title="Kort rezervasyonu yapabilir"
                        >
                          UTA PLUS
                        </v-chip>
                      </div>
                      <!-- Grup bilgisi gösterimi -->
                      <div v-if="selectedStudent?.groupAssignment" class="info-item mb-3">
                        <label class="info-label">Grup:</label>
                        <div class="d-flex align-center gap-2">
                          <v-chip
                              :color="getGroupStatusColor(selectedStudent?.membershipType, selectedStudent?.groupAssignment)"
                              variant="flat"
                              size="small"
                              class="font-weight-bold"
                          >
                            <v-icon start size="16">mdi-account-group</v-icon>
                            {{ getGroupDisplayNameWithCapacity(selectedStudent?.membershipType, selectedStudent?.groupAssignment) }}
                          </v-chip>

                          <!-- Grup üyelerini göster -->
                          <v-tooltip location="top">
                            <template #activator="{ props }">
                              <v-btn
                                  v-bind="props"
                                  icon="mdi-information-outline"
                                  size="x-small"
                                  variant="text"
                                  color="info"
                                  @click="showGroupMembersDialog(selectedStudent?.membershipType, selectedStudent?.groupAssignment)"
                              />
                            </template>
                            <span>Grup üyelerini görüntüle</span>
                          </v-tooltip>
                        </div>
                      </div>
                      <!-- Grup programı gösterimi -->
                      <div v-if="(isGroupMembership(selectedStudent?.membershipType) || selectedStudent?.groupAssignment) && selectedStudent?.groupSchedule?.weeklyPlan?.length" class="info-item mb-3">
                        <label class="info-label">Haftalık Program:</label>
                        <div class="mt-2">
                          <v-chip
                              v-for="(plan, index) in selectedStudent.groupSchedule.weeklyPlan"
                              :key="index"
                              color="indigo"
                              variant="flat"
                              size="small"
                              class="mr-2 mb-2"
                          >
                            <v-icon start size="16">mdi-calendar-clock</v-icon>
                            {{ getDayDisplayName(plan.day) }} {{ plan.time }} - {{ getCourtDisplayName(plan.court) }}
                          </v-chip>
                        </div>
                      </div>
                      <!-- Özel ders haftalık program gösterimi (grup olmayan, basic olmayan üyelikler) -->
                      <div v-if="!selectedStudent?.groupAssignment && !isGroupMembership(selectedStudent?.membershipType) && !isBasicMembership(selectedStudent?.membershipType) && selectedStudent?.weeklyPlan?.length" class="info-item mb-3">
                        <label class="info-label">Haftalık Program:</label>
                        <div class="mt-2">
                          <v-chip
                              v-for="(plan, index) in selectedStudent.weeklyPlan"
                              :key="index"
                              color="purple"
                              variant="flat"
                              size="small"
                              class="mr-2 mb-2"
                          >
                            <v-icon start size="16">mdi-calendar-clock</v-icon>
                            {{ getDayDisplayName(plan.day) }} {{ plan.time }} - {{ getCourtDisplayName(plan.court) }}
                          </v-chip>
                        </div>
                      </div>
                      <div class="info-item mb-3">
                        <label class="info-label">Durum:</label>
                        <v-chip
                            :color="getStatusColor(selectedStudent?.status)"
                            variant="flat"
                            size="small"
                            :class="['font-weight-bold', selectedStudent?.status === 'pending' ? 'pending-chip' : '']"
                        >
                          <v-icon
                              start
                              size="16"
                              :icon="getStatusIcon(selectedStudent?.status)"
                          />
                          {{ getStatusDisplayName(selectedStudent?.status) }}
                        </v-chip>
                      </div>
                      <div class="info-item mb-3">
                        <label class="info-label">Kayıt Tarihi:</label>
                        <span class="info-value">{{ formatDate(selectedStudent?.joinDate) }}</span>
                      </div>
                      <div class="info-item">
                        <label class="info-label">Bakiye:</label>
                        <span class="font-weight-bold" :class="getBalanceColor(selectedStudent?.balance)">
                          {{ selectedStudent?.balance?.toLocaleString('tr-TR') }}₺
                        </span>
                      </div>
                    </div>
                    <div v-else>
                      <v-select
                          v-model="editForm.membershipType"
                          label="Üyelik Türü"
                          :items="membershipTypes"
                          variant="outlined"
                          density="compact"
                          class="mb-3"
                          @update:model-value="onMembershipTypeChange"
                      />

                      <!-- Grup seçimi - sadece grup üyeliklerinde göster -->
                      <v-select
                          v-if="isGroupMembership(editForm.membershipType)"
                          v-model="editForm.groupAssignment"
                          label="Grup Seçimi"
                          :items="getGroupOptionsWithCapacity(editForm.membershipType)"
                          item-title="title"
                          item-value="value"
                          variant="outlined"
                          density="compact"
                          class="mb-3"
                          clearable
                          placeholder="Grup seçiniz"
                          @update:model-value="onGroupSelectionChange(editForm.membershipType, $event)"
                      >
                        <template #prepend-inner>
                          <v-icon color="purple">mdi-account-group</v-icon>
                        </template>

                        <!-- Grup seçeneklerini özelleştir -->
                        <template #item="{ props, item }">
                          <v-list-item
                              v-bind="props"
                              :disabled="item.raw.disabled"
                              :color="item.raw.props?.color || 'primary'"
                          >
                            <template #prepend>
                              <v-icon
                                  :color="item.raw.disabled ? 'grey' : item.raw.props?.color || 'primary'"
                                  class="mr-2"
                              >
                                {{ item.raw.disabled ? 'mdi-account-group-outline' : 'mdi-account-group' }}
                              </v-icon>
                            </template>

<!--                            <v-list-item-title>{{ item.raw.title }}</v-list-item-title>
                            <v-list-item-subtitle v-if="item.raw.props?.subtitle">
                              {{ item.raw.props.subtitle }}
                            </v-list-item-subtitle>-->

                            <template #append>
                              <v-chip
                                  v-if="item.raw.disabled"
                                  size="x-small"
                                  color="error"
                                  variant="flat"
                              >
                                DOLU
                              </v-chip>
                              <v-chip
                                  v-else
                                  size="x-small"
                                  :color="item.raw.props?.color || 'success'"
                                  variant="flat"
                              >
                                {{ item.raw.props?.subtitle || 'Müsait' }}
                              </v-chip>
                            </template>
                          </v-list-item>
                        </template>
                      </v-select>

                      <!-- Seçilen grubun detay bilgisi -->
                      <v-alert
                          v-if="editForm.groupAssignment"
                          :color="getGroupStatusColor(editForm.membershipType, editForm.groupAssignment)"
                          variant="tonal"
                          density="compact"
                          class="mb-3"
                      >
                        <template #prepend>
                          <v-icon>mdi-information</v-icon>
                        </template>

                        <div class="d-flex align-center justify-space-between">
                          <div>
                            <strong>Seçilen Grup:</strong> {{ getGroupDisplayNameWithCapacity(editForm.membershipType, editForm.groupAssignment) }}
                          </div>

                          <v-btn
                              size="small"
                              color="info"
                              variant="text"
                              @click="showGroupMembersDialog(editForm.membershipType, editForm.groupAssignment)"
                          >
                            Üyeleri Görüntüle
                          </v-btn>
                        </div>
                      </v-alert>

                      <!-- Haftalık program düzenleyici -->
                      <div v-if="(isGroupMembership(editForm.membershipType) && editForm.groupAssignment) || (!isGroupMembership(editForm.membershipType) && !isBasicMembership(editForm.membershipType))">
                        <div class="d-flex align-center justify-space-between mb-3">
                          <label class="text-subtitle-1 font-weight-medium">Haftalık Program</label>
                          <v-btn
                              size="small"
                              color="primary"
                              variant="tonal"
                              @click="addDayToPlan"
                              prepend-icon="mdi-plus"
                          >
                            Gün Ekle
                          </v-btn>
                        </div>

                        <!-- Her gün için ayrı seçim -->
                        <v-card
                            v-for="(dayPlan, index) in editForm.weeklyPlan"
                            :key="index"
                            class="mb-3 pa-3"
                            variant="outlined"
                        >
                          <div class="d-flex align-center justify-space-between mb-2">
                            <span class="text-subtitle-2 font-weight-medium">{{ index + 1 }}. Ders Günü</span>
                            <v-btn
                                size="x-small"
                                color="error"
                                variant="text"
                                icon="mdi-delete"
                                @click="removeDayFromPlan(index)"
                            />
                          </div>

                          <v-row dense>
                            <!-- Gün seçimi -->
                            <v-col cols="12">
                              <v-select
                                  v-model="dayPlan.day"
                                  label="Gün"
                                  :items="dayOptions"
                                  variant="outlined"
                                  density="compact"
                                  placeholder="Gün seçiniz"
                                  @update:model-value="onDayPlanDayChange(index)"
                              >
                                <template #prepend-inner>
                                  <v-icon color="blue" size="16">mdi-calendar</v-icon>
                                </template>
                              </v-select>
                            </v-col>

                            <!-- Saat seçimi -->
                            <v-col cols="12">
                              <v-select
                                  v-model="dayPlan.time"
                                  label="Saat"
                                  :items="getTimeOptionsForDayPlan(index)"
                                  item-title="title"
                                  item-value="value"
                                  variant="outlined"
                                  density="compact"
                                  placeholder="Saat seçiniz"
                                  :disabled="!dayPlan.day"
                                  :hint="!dayPlan.day ? 'Önce gün seçin' : ''"
                                  no-data-text="Bu gün için boş saat yok"
                              >
                                <template #prepend-inner>
                                  <v-icon color="green" size="16">mdi-clock</v-icon>
                                </template>
                              </v-select>
                            </v-col>

                            <!-- Kort seçimi -->
                            <v-col cols="12">
                              <v-select
                                  v-model="dayPlan.court"
                                  label="Kort"
                                  :items="getCourtOptionsForDayPlan(index)"
                                  item-title="title"
                                  item-value="value"
                                  variant="outlined"
                                  density="compact"
                                  placeholder="Kort seçiniz"
                                  :disabled="!dayPlan.day"
                                  :hint="!dayPlan.day ? 'Önce gün seçin' : ''"
                                  no-data-text="Bu gün için boş kort yok"
                              >
                                <template #prepend-inner>
                                  <v-icon color="orange" size="16">mdi-tennis-ball</v-icon>
                                </template>
                              </v-select>
                            </v-col>
                          </v-row>

                          <!-- Seçim özeti -->
                          <div v-if="dayPlan.day && dayPlan.time && dayPlan.court" class="mt-2">
                            <v-chip color="success" size="small" variant="flat">
                              <v-icon start size="16">mdi-check</v-icon>
                              {{ getDayDisplayName(dayPlan.day) }} {{ dayPlan.time }} - {{ getCourtDisplayName(dayPlan.court) }}
                            </v-chip>
                          </div>
                        </v-card>

                        <!-- Program özeti -->
                        <div v-if="editForm.weeklyPlan.length > 0" class="my-3">
                          <v-alert
                              color="info"
                              variant="tonal"
                              density="compact"
                              icon="mdi-information"
                          >
                            <strong>Program Özeti:</strong><br>
                            {{ getWeeklyPlanDisplay(editForm.weeklyPlan.filter(p => p.day && p.time && p.court)) }}
                          </v-alert>
                        </div>
                      </div>

                      <v-select
                          v-model="editForm.status"
                          label="Durum"
                          :items="statusOptions"
                          variant="outlined"
                          density="compact"
                          class="mb-3"
                      />
                    </div>
                  </v-card-text>
                </v-card>
              </v-col>

              <!-- Kayıt Formu (UTA dijital form) -->
              <v-col v-if="selectedStudent" cols="12">
                <StudentRegistrationSection
                    v-model:form="editRegistration"
                    :info="selectedStudent"
                    :edit-mode="isEditMode"
                    :errors="registrationEditErrors"
                />
              </v-col>

              <!-- Şifre Sıfırlama Section -->
              <v-col v-if="!isEditMode" cols="12">
                <v-card class="modern-card mb-4" elevation="2">
                  <v-card-title class="pa-4 bg-warning text-white d-flex align-center">
                    <v-icon icon="mdi-lock-reset" class="mr-2" />
                    Şifre Sıfırlama
                  </v-card-title>
                  <v-card-text class="pa-4">
                    <p class="text-body-2 text-medium-emphasis mb-3">
                      Şifresini unutan öğrenciye geçici bir şifre atayın. Öğrenci bu geçici
                      şifreyle giriş yaptığında, sistem kendisinden yeni bir kalıcı şifre
                      belirlemesini isteyecektir.
                    </p>
                    <v-row align="center">
                      <v-col cols="12" sm="6">
                        <v-text-field
                            v-model="tempPasswordInput"
                            label="Geçici Şifre"
                            variant="outlined"
                            density="compact"
                            :type="showTempPassword ? 'text' : 'password'"
                            :append-inner-icon="showTempPassword ? 'mdi-eye-off' : 'mdi-eye'"
                            hint="En az 6 karakter"
                            persistent-hint
                            @click:append-inner="showTempPassword = !showTempPassword"
                        />
                      </v-col>
                      <v-col cols="12" sm="6" class="d-flex gap-2 flex-wrap">
                        <v-btn
                            color="grey-darken-1"
                            variant="tonal"
                            size="small"
                            @click="generateTempPasswordForStudent"
                        >
                          <v-icon icon="mdi-dice-multiple" class="mr-1" />
                          Otomatik Üret
                        </v-btn>
                        <v-btn
                            class="ml-2"
                            color="warning"
                            variant="flat"
                            size="small"
                            :loading="assigningTempPassword"
                            :disabled="!tempPasswordInput || tempPasswordInput.length < 6"
                            @click="handleAssignTempPassword"
                        >
                          <v-icon icon="mdi-lock-reset" class="mr-1" />
                          Geçici Şifre Ata
                        </v-btn>
                      </v-col>
                    </v-row>

                    <!-- Atanan geçici şifreyi göster (admin öğrenciye iletsin) -->
                    <v-alert
                        v-if="assignedTempPassword"
                        type="success"
                        variant="tonal"
                        class="mt-3"
                        density="compact"
                    >
                      <div class="d-flex align-center justify-space-between flex-wrap gap-2">
                        <span>
                          Geçici şifre atandı:
                          <strong class="text-h6 ml-1">{{ assignedTempPassword }}</strong>
                        </span>
                        <v-btn
                            size="x-small"
                            variant="text"
                            color="success"
                            @click="copyTempPassword"
                        >
                          <v-icon icon="mdi-content-copy" class="mr-1" />
                          Kopyala
                        </v-btn>
                      </div>
                      <div class="text-caption mt-1">
                        Bu şifreyi öğrenciye iletin. Öğrenci giriş yapınca yeni şifre belirleyecek.
                      </div>
                    </v-alert>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-container>
        </v-card-text>

        <v-card-actions class="pa-4 bg-grey-50">
          <div v-if="!isEditMode" class="d-flex w-100 gap-2">
            <v-btn color="primary" variant="flat" @click="toggleEditMode">
              <v-icon icon="mdi-pencil" class="mr-1" />
              Düzenle
            </v-btn>
            <v-btn
                class="ml-1"
              color="success" 
              variant="tonal" 
              @click="handleExportStudentAttendance"
              :loading="exportingAttendance"
            >
              <v-icon icon="mdi-microsoft-excel" class="mr-1" />
              Yoklama İndir
            </v-btn>
            <!-- Rezervasyon engeli: gelmeyen öğrenciye 3/5/7 gün; sürerken kaldırılabilir -->
            <template v-if="selectedStudent">
              <v-btn
                  v-if="isReservationBanActive(selectedStudent.reservationBanUntil)"
                  class="ml-1"
                  color="error"
                  variant="tonal"
                  :loading="banSaving"
                  :title="`${formatBanUntil(selectedStudent.reservationBanUntil)} tarihine kadar rezervasyon yapamaz`"
                  @click="handleClearReservationBan"
              >
                <v-icon icon="mdi-cancel" class="mr-1" />
                Engeli Kaldır ({{ formatBanUntil(selectedStudent.reservationBanUntil) }})
              </v-btn>
              <v-menu v-else>
                <template #activator="{ props }">
                  <v-btn v-bind="props" class="ml-1" color="error" variant="tonal" :loading="banSaving">
                    <v-icon icon="mdi-cancel" class="mr-1" />
                    Rezervasyon Engeli
                  </v-btn>
                </template>
                <v-list density="compact">
                  <v-list-item
                      v-for="days in RESERVATION_BAN_DAYS"
                      :key="days"
                      :title="`${days} gün`"
                      @click="handleApplyReservationBan(days)"
                  />
                </v-list>
              </v-menu>
              <!-- UTA PLUS rezervasyon hakkı: üyelik türünden/gruptan bağımsız aç-kapat -->
              <v-btn
                  class="ml-1"
                  color="amber-darken-2"
                  :variant="selectedStudent.reservationAccess ? 'flat' : 'tonal'"
                  :loading="accessSaving"
                  @click="handleToggleReservationAccess"
              >
                <v-icon :icon="selectedStudent.reservationAccess ? 'mdi-star-off' : 'mdi-star'" class="mr-1" />
                {{ selectedStudent.reservationAccess ? "UTA PLUS'ı Kaldır" : 'UTA PLUS Ver' }}
              </v-btn>
            </template>
            <v-spacer />
            <v-btn color="red" variant="text" @click="showStudentDetailsDialog = false">Kapat</v-btn>
          </div>

          <div v-else class="d-flex w-100 gap-2">
            <v-btn color="success" variant="flat" @click="saveStudentChanges" :loading="savingChanges">
              <v-icon icon="mdi-check" class="mr-1" />
              Kaydet
            </v-btn>
            <v-spacer />
            <v-btn color="grey" variant="flat" @click="cancelEdit">
              <v-icon icon="mdi-close" class="mr-1" />
              İptal
            </v-btn>
          </div>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Grup üyeleri dialog -->
    <v-dialog
        v-model="showGroupMembersDialogState"
        max-width="600"
    >
      <v-card>
        <v-card-title class="pa-4 bg-primary text-white">
          <v-icon icon="mdi-account-group" class="mr-2" />
          Grup Üyeleri
        </v-card-title>

        <v-card-text class="pa-4">
          <div v-if="selectedGroupMembers.length === 0" class="text-center py-8">
            <v-icon size="64" color="grey-400" class="mb-4">mdi-account-group-outline</v-icon>
            <p class="text-grey-600">Bu grupta henüz üye bulunmuyor</p>
          </div>

          <div v-else>
            <div class="mb-4">
              <v-chip :color="getGroupStatusColor(selectedGroupMembershipType, selectedGroupId)" variant="flat" class="font-weight-bold">
                {{ getGroupDisplayNameWithCapacity(selectedGroupMembershipType, selectedGroupId) }}
              </v-chip>
            </div>

            <v-list density="compact">
              <v-list-item
                  v-for="member in selectedGroupMembers"
                  :key="member.id"
                  class="mb-2"
              >
                <template #prepend>
                  <v-avatar
                      :color="(member.status === 'active' || member.status === 'approved') ? 'success' : member.status === 'pending' ? 'warning' : 'grey'"
                      size="32"
                  >
                    <span class="text-caption font-weight-bold">
                      {{ member.firstName.charAt(0) }}{{ member.lastName.charAt(0) }}
                    </span>
                  </v-avatar>
                </template>

                <v-list-item-title class="font-weight-medium">
                  {{ member.firstName }} {{ member.lastName }}
                </v-list-item-title>

                <v-list-item-subtitle>
                  {{ member.phone_number }}
                </v-list-item-subtitle>

                <template #append>
                  <v-chip
                      :color="getStatusColor(member.status)"
                      size="small"
                      variant="flat"
                      :class="member.status === 'pending' ? 'pending-chip' : ''"
                  >
                    {{ getStatusDisplayName(member.status) }}
                  </v-chip>
                </template>
              </v-list-item>
            </v-list>
          </div>
        </v-card-text>

        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn
              color="primary"
              variant="text"
              @click="showGroupMembersDialogState = false"
          >
            Kapat
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Öğrenci Ekleme Dialog -->
    <v-dialog
        v-model="showAddStudentDialog"
        max-width="700"
        persistent
    >
      <v-card class="modern-card" elevation="8">
        <v-card-title class="pa-0">
          <div class="welcome-section" style="margin: 0; border-radius: 0;">
            <div class="welcome-content py-4 px-4">
              <div class="d-flex align-center justify-space-between">
                <div class="d-flex align-center">
                  <div class="stat-icon-wrapper success-gradient mr-4" style="width: 56px; height: 56px;">
                    <v-icon icon="mdi-account-plus" size="32" color="white" />
                  </div>
                  <div>
                    <h2 class="text-h5 font-weight-bold text-white mb-1">
                      Yeni Öğrenci Ekle
                    </h2>
                    <p class="text-body-1 text-white opacity-90 mb-0">
                      Öğrenci bilgilerini girin ve hesap oluşturun
                    </p>
                  </div>
                </div>
                <v-btn
                    icon
                    color="white"
                    variant="text"
                    @click="closeAddStudentDialog"
                >
                  <v-icon>mdi-close</v-icon>
                </v-btn>
              </div>
            </div>
          </div>
        </v-card-title>

        <v-card-text class="pa-4">
          <v-form ref="addStudentFormRef" v-model="addStudentFormValid">
            <v-row>
              <!-- Ad -->
              <v-col cols="12" md="6">
                <v-text-field
                    v-model="addStudentForm.firstName"
                    label="Ad"
                    variant="outlined"
                    :rules="nameRules"
                    prepend-inner-icon="mdi-account"
                    density="comfortable"
                    required
                />
              </v-col>

              <!-- Soyad -->
              <v-col cols="12" md="6">
                <v-text-field
                    v-model="addStudentForm.lastName"
                    label="Soyad"
                    variant="outlined"
                    :rules="nameRules"
                    density="comfortable"
                    required
                />
              </v-col>

              <!-- Telefon Numarası -->
              <v-col cols="12" md="6">
                <v-text-field
                    v-model="addStudentForm.phone_number"
                    label="Telefon Numarası"
                    type="tel"
                    variant="outlined"
                    :rules="phoneRules"
                    prepend-inner-icon="mdi-phone"
                    placeholder="05XX XXX XX XX"
                    density="comfortable"
                    required
                />
              </v-col>

              <!-- E-posta -->
              <v-col cols="12" md="6">
                <v-text-field
                    v-model="addStudentForm.email"
                    label="E-posta"
                    type="email"
                    variant="outlined"
                    :rules="emailRules"
                    prepend-inner-icon="mdi-email"
                    placeholder="ornek@mail.com"
                    density="comfortable"
                    required
                />
              </v-col>

              <!-- Doğum Tarihi -->
              <v-col cols="12" md="6">
                <v-text-field
                    v-model="addStudentForm.birthDate"
                    label="Doğum Tarihi"
                    type="date"
                    variant="outlined"
                    :rules="birthDateRules"
                    prepend-inner-icon="mdi-cake-variant"
                    density="comfortable"
                    required
                />
              </v-col>

              <!-- Seviye -->
              <v-col cols="12" md="6">
                <v-select
                    v-model="addStudentForm.level"
                    label="Seviye"
                    :items="levelOptions"
                    variant="outlined"
                    :rules="levelRules"
                    prepend-inner-icon="mdi-tennis-ball"
                    density="comfortable"
                    required
                />
              </v-col>

              <!-- Şifre -->
              <v-col cols="12" md="6">
                <v-text-field
                    v-model="addStudentForm.password"
                    label="Şifre"
                    :type="showPassword ? 'text' : 'password'"
                    variant="outlined"
                    :rules="passwordRules"
                    prepend-inner-icon="mdi-lock"
                    :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                    @click:append-inner="showPassword = !showPassword"
                    density="comfortable"
                    required
                />
              </v-col>

              <!-- Şifre Tekrar -->
              <v-col cols="12" md="6">
                <v-text-field
                    v-model="addStudentForm.confirmPassword"
                    label="Şifre Tekrar"
                    :type="showConfirmPassword ? 'text' : 'password'"
                    variant="outlined"
                    :rules="confirmPasswordRules"
                    prepend-inner-icon="mdi-lock-check"
                    :append-inner-icon="showConfirmPassword ? 'mdi-eye' : 'mdi-eye-off'"
                    @click:append-inner="showConfirmPassword = !showConfirmPassword"
                    density="comfortable"
                    required
                />
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>

        <v-divider></v-divider>

        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn
              variant="text"
              @click="closeAddStudentDialog"
          >
            İptal
          </v-btn>
          <v-btn
              color="success"
              variant="flat"
              :loading="savingChanges"
              :disabled="!addStudentFormValid"
              @click="createNewStudent"
              prepend-icon="mdi-check"
          >
            Öğrenci Ekle
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Yoklama Arşivleme Uyarı Dialog -->
    <AttendanceArchiveWarning
        v-model="showArchiveWarningDialog"
        :student-id="archiveWarningData.studentId"
        :student-name="archiveWarningData.studentName"
        :group-id="archiveWarningData.groupId"
        :group-name="archiveWarningData.groupName"
        :attendance-count="archiveWarningData.attendanceCount"
        :archive-reason="archiveWarningData.archiveReason"
        @archive="handleArchiveAndContinue"
        @continue-without-archive="handleContinueWithoutArchive"
        @cancel="handleArchiveCancel"
    />

    <!-- Success Snackbar -->
    <v-snackbar
        v-model="successSnackbar"
        color="success"
        :timeout="3000"
        location="top"
    >
      {{ successMessage }}
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, watch } from 'vue'
import { collection, deleteDoc, query, where, getDocs, orderBy, doc, updateDoc, serverTimestamp, addDoc, getDoc, setDoc, onSnapshot, type Unsubscribe } from 'firebase/firestore'
import { db } from '@/services/firebase'
import AttendanceArchiveWarning from '@/components/common/AttendanceArchiveWarning.vue'
import {
  checkStudentAttendanceHistory,
  archiveStudentAttendance,
  exportToExcel,
  exportStudentAttendanceToExcel
} from '@/services/attendanceArchive'
import { syncGroupSchedule, skippedLessonsWarning } from '@/services/groupScheduleSync'
import { isLessonDoc, type RawReservationDoc } from '@/utils/dailyReservationLimit'
import { normalizeForComparison, groupToStudentFormat } from '@/utils/scheduleFormats'
import {
  resolveGroupExitOnSave,
  isGoingPassive,
  passiveConfirmMessage,
  groupRemovalConfirmMessage,
  isOnOrAfterDay,
  groupIdsToLeave
} from '@/utils/studentGroupExit'
import { needsParentInfo } from '@/utils/parentInfo'
import StudentRegistrationSection from '@/components/admin/students/StudentRegistrationSection.vue'
import {
  PARENT_RELATION_OPTIONS,
  REFERRAL_SOURCE_OPTIONS,
  TRAINING_TYPE_OPTIONS,
  toYmd
} from '@/utils/registrationForm'
import {
  AGE_FILTER_OPTIONS,
  MARKETING_FILTER_OPTIONS,
  STUDENT_CSV_HEADERS,
  buildRegistrationUpdate,
  emptyRegistrationFilters,
  matchesRegistrationFilters,
  parentRelationLabel,
  readRegistrationInfo,
  registrationWipePatch,
  studentCsvRow,
  toRegistrationEditForm,
  validateRegistrationEdit,
  type RegistrationEditErrors,
  type RegistrationEditForm,
  type StudentRegistrationInfo
} from '@/utils/studentRegistrationAdmin'
import { buildCsv, downloadCsv } from '@/utils/csv'
import type { ParentRelation } from '@/types/user'
import { useScheduleSettings } from '@/composables/useScheduleSettings'
import { applyReservationBan, clearReservationBan } from '@/services/reservationBan'
import { grantsReservationAccess } from '@/utils/reservationMembership'
import {
  RESERVATION_BAN_DAYS,
  formatBanUntil,
  isReservationBanActive,
  type ReservationBanDays,
} from '@/utils/reservationBan'
import type { ArchiveReason, AttendanceRecord } from '@/types/attendanceArchive'
import {
  loadOccupiedSlots,
  fetchReservationsInRange,
  findSlotConflict,
  normalizeCourtToCourt,
  getSelectableTimeOptions,
  getSelectableCourtOptions,
  type OccupiedSlot
} from '@/services/courtAvailability'
import { useMembershipTypesStore } from '@/store/modules/membershipTypes'
import { assignTempPassword, generateTempPassword, updateStudentPhone, deleteStudentAuth } from '@/services/passwordResetService'

interface WeeklyPlan {
  day: string
  time: string
  court: string
}

// Define student interface (kayıt formu + veli alanları StudentRegistrationInfo'dan)
interface Student extends StudentRegistrationInfo {
  id: string
  firstName: string
  lastName: string
  phone_number: string
  email: string
  level: string
  address: string
  emergencyContact: string
  membershipType: string
  groupAssignment?: string
  groupSchedule?: {
    weeklyPlan: Array<{
      day: string
      time: string
      court: string
    }>
  }
  weeklyPlan?: Array<{
    day: string
    time: string
    court: string
  }>
  status: 'active' | 'inactive' | 'suspended'
  joinDate: Date
  balance: number
  notes?: string
  role: string
  createdAt: Date
  updatedAt: Date
  lastLoginAt?: Date
  // Rezervasyon engelinin bittiği an (yok/geçmiş → engel yok)
  reservationBanUntil?: Date | null
  // UTA PLUS rezervasyon hakkı — üyelik türünden bağımsız (grup ezmez).
  reservationAccess?: boolean
}

// Reactive state
const membershipTypesStore = useMembershipTypesStore()
const students = ref<Student[]>([])
const groups = ref<any[]>([]) // GroupManagement'tan gelen gerçek gruplar
const loading = ref(false)
const successSnackbar = ref(false)
const successMessage = ref('')
const showStudentDetailsDialog = ref(false)
const showAddStudentDialog = ref(false)
const selectedStudent = ref<Student | null>(null)
const isEditMode = ref(false)
const savingChanges = ref(false)
const itemsPerPage = ref(10)

// Şifre sıfırlama (geçici şifre) state'leri
const tempPasswordInput = ref('')
const showTempPassword = ref(false)
const assigningTempPassword = ref(false)
const assignedTempPassword = ref('')

// Grup üyeleri dialog state'leri
const showGroupMembersDialogState = ref(false)
const selectedGroupMembers = ref<Student[]>([])
const selectedGroupMembershipType = ref('')
const selectedGroupId = ref('')

// Yoklama arşivleme dialog state'leri
const showArchiveWarningDialog = ref(false)
const archiveWarningData = ref({
  studentId: '',
  studentName: '',
  groupId: '',
  groupName: '',
  attendanceCount: 0,
  archiveReason: 'student_deleted' as ArchiveReason,
  attendanceRecords: [] as AttendanceRecord[]
})
const pendingDeleteStudent = ref<Student | null>(null)
const pendingGroupChangeData = ref<{
  oldGroupId: string
  oldGroupName: string
  reason: ArchiveReason
} | null>(null)
const exportingAttendance = ref(false)

// Yeni öğrenci ekleme formu
const addStudentForm = ref({
  firstName: '',
  lastName: '',
  phone_number: '',
  email: '',
  birthDate: '',
  level: '' as '' | 'temel' | 'orta' | 'ileri',
  password: '',
  confirmPassword: ''
})

const levelOptions = [
  { title: 'Temel', value: 'temel' },
  { title: 'Orta', value: 'orta' },
  { title: 'İleri', value: 'ileri' }
]

// Form validation
const addStudentFormValid = ref(false)
const showPassword = ref(false)
const showConfirmPassword = ref(false)

// Filters
const filters = reactive({
  search: '',
  membership: '',
  status: ''
})

// Kayıt formu filtreleri (eğitim türü, kaynak, yaş, pazarlama izni, sağlık, kayıt tarihi)
const registrationFilters = reactive(emptyRegistrationFilters())
const resetRegistrationFilters = () => Object.assign(registrationFilters, emptyRegistrationFilters())

// Edit form
const editForm = ref({
  firstName: '',
  lastName: '',
  phone_number: '',
  email: '',
  address: '',
  emergencyContact: '',
  parentFirstName: '',
  parentLastName: '',
  parentPhone: '',
  parentEmail: '',
  parentRelation: '' as ParentRelation | '',
  membershipType: '',
  groupAssignment: '',
  weeklyPlan: [] as WeeklyPlan[],
  status: '',
  balance: 0,
  notes: ''
})

// Detaydaki "Kayıt Formu" bölümünün düzenleme durumu
const editRegistration = ref<RegistrationEditForm>(toRegistrationEditForm(readRegistrationInfo({})))
const registrationEditErrors = ref<RegistrationEditErrors>({})

// Table headers
const headers = [
  { title: 'Öğrenci', key: 'student', sortable: false },
  { title: 'Üyelik Türü', key: 'membershipType', align: 'center' as const },
  { title: 'Durum', key: 'status', align: 'center' as const },
  { title: 'Kayıt Tarihi', key: 'joinDate', align: 'center' as const },
  { title: 'İşlemler', key: 'actions', sortable: false, align: 'center' as const }
]

const membershipTypes = computed(() => membershipTypesStore.selectOptions)

const statusOptions = [
  { title: 'Aktif', value: 'active' },
  { title: 'Bekliyor', value: 'pending' },
  { title: 'Pasif', value: 'inactive' },
  { title: 'Askıda', value: 'suspended' }
]

// Hafta günleri seçenekleri
const dayOptions = [
  { title: 'Pazartesi', value: 'monday' },
  { title: 'Salı', value: 'tuesday' },
  { title: 'Çarşamba', value: 'wednesday' },
  { title: 'Perşembe', value: 'thursday' },
  { title: 'Cuma', value: 'friday' },
  { title: 'Cumartesi', value: 'saturday' },
  { title: 'Pazar', value: 'sunday' }
]

// Saat seçenekleri ders saatleri config'inden (settings/schedule) üretilir.
// firstHour dahil, lastHour HARİÇ (son seçenek lastHour-1).
const { timeSlots: scheduleTimeSlots } = useScheduleSettings()
const timeOptions = computed(() =>
  scheduleTimeSlots.value.map(t => ({ title: t, value: t }))
)

// Kort seçenekleri
const courtOptions = [
  { title: 'Kort 1', value: 'court-1' },
  { title: 'Kort 2', value: 'court-2' },
  { title: 'Kort 3', value: 'court-3' }
]

// Occupied slots for availability checking
const occupiedSlots = ref<OccupiedSlot[]>([])
const loadingSlots = ref(false)

// Bir gün-planı slotu için saat seçenekleri. DOLU saatler AdminCalendar mantığıyla
// LİSTEDEN TAMAMEN ÇIKARILIR (disabled+gösterim yerine filtreleme) — dolu saat hiç
// görünmez ve seçilemez.
// GÜN-ÖNCELİKLİ KASKAD: yalnızca gün seçilmişken de liste boşluğa düşer —
// `allCourts` sayesinde bir saat ancak o gün TÜM kortlarda doluysa elenir.
// `currentTime` satırın kendi seçimini korur.
const getTimeOptionsForDayPlan = (slotIndex: number) => {
  const slot = editForm.value.weeklyPlan[slotIndex]
  if (!slot?.day) {
    return timeOptions.value
  }
  // Convert time values for the service
  const timeValues = timeOptions.value.map(t => t.value)
  return getSelectableTimeOptions(occupiedSlots.value, slot.day, slot.court || '', timeValues, {
    currentTime: slot.time,
    allCourts: courtOptions.map(c => c.value)
  })
}

// Bir gün-planı slotu için kort seçenekleri. DOLU kortlar listeden çıkarılır.
// Saat seçilmemişken de gün boyu dolu kortlar elenir (`allTimes`).
const getCourtOptionsForDayPlan = (slotIndex: number) => {
  const slot = editForm.value.weeklyPlan[slotIndex]
  if (!slot?.day) {
    return courtOptions
  }
  return getSelectableCourtOptions(occupiedSlots.value, slot.day, slot.time || '', courtOptions, 'court', {
    currentCourt: slot.court,
    allTimes: timeOptions.value.map(t => t.value)
  })
}

// Gün değişince saat/kort sıfırlanır: kullanıcı yeni günün BOŞ seçenekleri
// arasından seçsin.
const onDayPlanDayChange = (slotIndex: number) => {
  const slot = editForm.value.weeklyPlan[slotIndex]
  if (!slot) return
  slot.time = ''
  slot.court = ''
}

// Load occupied slots
const loadOccupiedSlotsData = async () => {
  loadingSlots.value = true
  try {
    // Exclude current student when editing
    const excludeId = selectedStudent.value?.id
    // Öğrencinin KENDİ grubu da doluluktan düşer: Düzenle formu grup üyesinin
    // haftalık planını zaten o grubun schedule'ından yüklüyor; grup dolu
    // sayılırsa öğrenci kendi programını kaydedemiyor ("Seçilen programda
    // çakışma var"). Formda başka bir grup seçildiyse hedef grup düşer.
    const excludeGroupId =
      editForm.value.groupAssignment || selectedStudent.value?.groupAssignment || undefined
    occupiedSlots.value = await loadOccupiedSlots(excludeGroupId, excludeId)
  } catch (error) {
    console.error('Error loading occupied slots:', error)
  } finally {
    loadingSlots.value = false
  }
}

// Formda grup değişince doluluk yeniden kurulur (hedef grubun kendi slotları
// dolu görünmemeli) — tenis-project-new resolveOccupancyExcludeGroupId paritesi.
watch(
  () => editForm.value.groupAssignment,
  () => {
    if (isEditMode.value) void loadOccupiedSlotsData()
  }
)

// Validation rules
const nameRules = [
  (v: string) => !!v || 'Bu alan gereklidir',
  (v: string) => v.length >= 2 || 'En az 2 karakter olmalıdır'
]

const emailRules = [
  (v: string) => !!v || 'E-posta gereklidir',
  (v: string) => /.+@.+\..+/.test(v) || 'Geçerli bir e-posta adresi giriniz'
]

const phoneRules = [
  (v: string) => !!v || 'Telefon numarası gereklidir',
  (v: string) => /^[0-9]+$/.test(v) || 'Telefon numarası sadece rakamlardan oluşmalıdır',
  (v: string) => v.length === 11 || 'Telefon numarası 11 haneli olmalıdır',
  (v: string) => v.startsWith('0') || 'Telefon numarası 0 ile başlamalıdır'
]

const birthDateRules = [
  (v: string) => !!v || 'Doğum tarihi gereklidir',
  (v: string) => {
    if (!v) return true
    const d = new Date(v)
    if (isNaN(d.getTime())) return 'Geçerli bir tarih giriniz'
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (d > today) return 'Doğum tarihi gelecekte olamaz'
    return true
  }
]

const levelRules = [
  (v: string) => !!v || 'Seviye seçiniz'
]

const passwordRules = [
  (v: string) => !!v || 'Şifre gereklidir',
  (v: string) => v.length >= 6 || 'Şifre en az 6 karakter olmalıdır'
]

const confirmPasswordRules = computed(() => [
  (v: string) => !!v || 'Şifre tekrarı gereklidir',
  (v: string) => v === addStudentForm.value.password || 'Şifreler eşleşmiyor'
])

// Grup kapasitesi bilgilerini almak için computed property
const groupCapacityInfo = computed(() => {
  const capacityMap: { [key: string]: { [key: string]: { current: number, max: number } } } = {}

  // Mevcut öğrencileri gruplar halinde say
  students.value.forEach(student => {
    if (student.groupAssignment && isGroupMembership(student.membershipType)) {
      const membershipType = student.membershipType
      const groupId = student.groupAssignment

      if (!capacityMap[membershipType]) {
        capacityMap[membershipType] = {}
      }

      if (!capacityMap[membershipType][groupId]) {
        capacityMap[membershipType][groupId] = {
          current: 0,
          max: membershipTypesStore.getMaxCapacity(membershipType) || 10
        }
      }

      capacityMap[membershipType][groupId].current++
    }
  })

  return capacityMap
})

// Grup üyelik türlerini kontrol eden fonksiyon
const isGroupMembership = (membershipType: string | undefined | null): boolean => {
  if (!membershipType) return false
  return membershipTypesStore.isGroupType(membershipType)
}

// Basic (temel) üyelik türünü kontrol eden fonksiyon
const isBasicMembership = (membershipType: string | undefined | null): boolean => {
  if (!membershipType) return false
  const type = membershipTypesStore.getByKey(membershipType)
  // key'i 'basic' olan veya açıkça basic olarak işaretlenmiş türler
  return membershipType === 'basic'
}

// Grup seçeneklerini kapasite bilgisiyle birlikte getiren fonksiyon
const getGroupOptionsWithCapacity = (membershipType: string) => {
  if (!isGroupMembership(membershipType)) return []

  // GroupManagement'tan gelen gerçek grupları filtrele
  const filteredGroups = groups.value.filter(group => group.membershipType === membershipType)

  // Grupları seçenek formatına dönüştür
  return filteredGroups.map(group => {
    const currentCapacity = group.members?.length || 0
    const maxCapacity = group.maxCapacity || 8
    const isFull = currentCapacity >= maxCapacity

    return {
      title: `${group.name} (${currentCapacity}/${maxCapacity})`,
      value: group.id,
      disabled: isFull,
      props: {
        subtitle: isFull ? 'Grup dolu' : `${maxCapacity - currentCapacity} boş yer`,
        color: isFull ? 'error' : currentCapacity >= maxCapacity * 0.8 ? 'warning' : 'success'
      }
    }
  })
}

// Grup seçimi validasyonu
const validateGroupSelection = (membershipType: string, groupId: string, excludeStudentId?: string): boolean => {
  if (!isGroupMembership(membershipType) || !groupId) return true

  // Gerçek gruptan kapasite bilgisini al
  const group = groups.value.find(g => g.id === groupId)
  if (!group) return false

  const maxCapacity = group.maxCapacity || 8

  // Grup members array'inden mevcut üye sayısını al
  const currentMembers = group.members?.filter((member: any) => member.id !== excludeStudentId).length || 0

  return currentMembers < maxCapacity
}

// Grup kapasitesi kontrol fonksiyonu
const checkGroupCapacity = (membershipType: string, groupId: string): { current: number, max: number, available: number, isFull: boolean } => {
  // Gerçek gruptan kapasite bilgisini al
  const group = groups.value.find(g => g.id === groupId)

  if (!group) {
    return { current: 0, max: 0, available: 0, isFull: true }
  }

  const maxCapacity = group.maxCapacity || 8
  const currentMembers = group.members?.length || 0

  return {
    current: currentMembers,
    max: maxCapacity,
    available: maxCapacity - currentMembers,
    isFull: currentMembers >= maxCapacity
  }
}

// Grup görüntü adını kapasite bilgisiyle getiren fonksiyon
const getGroupDisplayNameWithCapacity = (membershipType: string, groupAssignment: string): string => {
  if (!groupAssignment) return ''

  // Gerçek gruptan isim ve kapasite bilgisini al
  const group = groups.value.find(g => g.id === groupAssignment)

  if (!group) {
    return 'Grup bulunamadı'
  }

  const currentMembers = group.members?.length || 0
  const maxCapacity = group.maxCapacity || 8

  return `${group.name} (${currentMembers}/${maxCapacity})`
}

// Grup üyelerini listeleyen fonksiyon
const getGroupMembers = (membershipType: string, groupId: string): Student[] => {
  // Gerçek gruptan üye ID'lerini al
  const group = groups.value.find(g => g.id === groupId)

  if (!group || !group.members) {
    return []
  }

  // Grup members array'indeki ID'lere göre students listesinden öğrencileri bul
  return students.value.filter(student =>
      group.members.some((member: any) => member.id === student.id)
  )
}

// Grup durumu gösterimi için yardımcı fonksiyon
const getGroupStatusColor = (membershipType: string, groupId: string): string => {
  const capacity = checkGroupCapacity(membershipType, groupId)

  if (capacity.isFull) return 'error'
  if (capacity.current >= capacity.max * 0.8) return 'warning'
  return 'success'
}

// Grup üyeleri dialog fonksiyonu
const showGroupMembersDialog = (membershipType: string, groupId: string) => {
  selectedGroupMembershipType.value = membershipType
  selectedGroupId.value = groupId
  selectedGroupMembers.value = getGroupMembers(membershipType, groupId)
  showGroupMembersDialogState.value = true
}

// Grup seçimi değiştiğinde validasyon
const onGroupSelectionChange = (membershipType: string, groupId: string) => {
  if (!groupId) return true

  const isValid = validateGroupSelection(membershipType, groupId, selectedStudent.value?.id)

  if (!isValid) {
    const capacity = checkGroupCapacity(membershipType, groupId)
    successMessage.value = `Seçilen grup dolu! Mevcut kapasite: ${capacity.current}/${capacity.max}`
    successSnackbar.value = true

    // Geçersiz seçimi temizle
    editForm.value.groupAssignment = ''
    return false
  }

  return true
}

// Üyelik türü değiştiğinde grup seçimini sıfırla
const onMembershipTypeChange = () => {
  if (!isGroupMembership(editForm.value.membershipType)) {
    // Formdaki program grubun programıysa (öğrenci gruptan çıkıyor) o da
    // temizlenir; yoksa grubun slotları öğrenciye bireysel plan olarak yazılır.
    const leavingGroup = !!editForm.value.groupAssignment
    editForm.value.groupAssignment = ''
    // Basic üyelikte haftalık programı temizle, diğerlerinde koru
    if (leavingGroup || isBasicMembership(editForm.value.membershipType)) {
      editForm.value.weeklyPlan = []
    }
  } else {
    // Grup üyeliğine geçince önceki özel ders programını temizle
    editForm.value.weeklyPlan = []
  }
}

// Günlük program yönetimi
const addDayToPlan = () => {
  editForm.value.weeklyPlan.push({
    day: '',
    time: '',
    court: ''
  })
}

const removeDayFromPlan = async (index: number) => {
  if (!selectedStudent.value) return

  const removedPlan = editForm.value.weeklyPlan[index]
  editForm.value.weeklyPlan.splice(index, 1)

  // Eğer kayıtlı bir öğrenciyse ve silinen planın gün/zaman/kort bilgisi varsa
  if (selectedStudent.value.id && removedPlan.day && removedPlan.time && removedPlan.court) {
    try {
      // İlgili rezervasyonları sil
      const reservationsRef = collection(db, 'reservations')
      const q = query(
          reservationsRef,
          where('studentId', '==', selectedStudent.value.id),
          where('groupSchedule', '==', true),
          where('courtId', '==', removedPlan.court),
          where('startTime', '==', removedPlan.time)
      )

      const querySnapshot = await getDocs(q)
      const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref))
      await Promise.all(deletePromises)

      // Court schedule'ı güncelle
      const courtId = convertCourtIdToScheduleFormat(removedPlan.court)
      const dateStrings = getReservationDateStrings(selectedStudent.value.joinDate, removedPlan.day)

      const scheduleUpdates = dateStrings.map(async dateString => {
        const docRef = doc(db, 'courtSchedule', dateString)
        const docSnap = await getDoc(docRef)

        if (docSnap.exists()) {
          const schedule = docSnap.data().schedule || {}
          if (schedule[courtId] && schedule[courtId][removedPlan.time] === 'occupied') {
            schedule[courtId][removedPlan.time] = 'available'
            await setDoc(docRef, {
              schedule: schedule,
              lastUpdated: new Date(),
              updatedBy: 'manual-delete'
            })
          }
        }
      })

      await Promise.all(scheduleUpdates)

      console.log('✅ Silinen plan için rezervasyonlar ve court schedule güncellendi')
    } catch (error) {
      console.error('❌ Rezervasyon silinirken hata:', error)
    }
  }
}

// Yardımcı fonksiyonlar
const getReservationDateStrings = (joinDate: Date, dayOfWeek: string) => {
  const dates = getReservationDatesForDay(
      new Date(joinDate),
      new Date(),
      dayOfWeek
  )
  return dates.map(date => date.toISOString().split('T')[0])
}

const getReservationDatesForDay = (startDate: Date, endDate: Date, dayName: string): Date[] => {
  const dayMap: Record<string, number> = {
    'sunday': 0, 'monday': 1, 'tuesday': 2, 'wednesday': 3,
    'thursday': 4, 'friday': 5, 'saturday': 6
  }

  const targetDay = dayMap[dayName.toLowerCase()]
  if (targetDay === undefined) return []

  const current = new Date(startDate)
  const dates: Date[] = []

  while (current.getDay() !== targetDay) {
    current.setDate(current.getDate() + 1)
  }

  while (current <= endDate) {
    dates.push(new Date(current))
    current.setDate(current.getDate() + 7)
  }

  return dates
}

const convertCourtIdToScheduleFormat = (courtId: string): string => {
  const mapping: { [key: string]: string } = {
    'court-1': 'K1',
    'court-2': 'K2',
    'court-3': 'K3'
  }
  return mapping[courtId] || courtId
}

// Gün isimlerini Türkçe olarak getiren fonksiyon
const getDayDisplayName = (day: string): string => {
  const dayMap: { [key: string]: string } = {
    'monday': 'Pazartesi',
    'tuesday': 'Salı',
    'wednesday': 'Çarşamba',
    'thursday': 'Perşembe',
    'friday': 'Cuma',
    'saturday': 'Cumartesi',
    'sunday': 'Pazar'
  }
  return dayMap[day] || day
}

// Kort isimlerini görüntüleme fonksiyonu
const getCourtDisplayName = (court: string): string => {
  // Kort değeri 'court-2' / 'K2' / '2' gibi farklı yazımlarla gelebiliyor
  // (migration + iki ayrı form ekranı mirası) — hepsi tek etikete indirgenir.
  if (!court) return ''
  const match = /^court-([1-9][0-9]*)$/.exec(normalizeCourtToCourt(court))
  return match ? `Kort ${match[1]}` : court
}

// Haftalık programı string olarak gösterme
const getWeeklyPlanDisplay = (weeklyPlan: Array<{day: string, time: string, court: string}>): string => {
  if (!weeklyPlan || weeklyPlan.length === 0) return 'Program belirlenmemiş'

  return weeklyPlan.map(plan =>
      `${getDayDisplayName(plan.day)} ${plan.time} - ${getCourtDisplayName(plan.court)}`
  ).join(', ')
}

// Computed properties
const filteredStudents = computed(() => {
  let filtered = students.value

  if (filters.search) {
    filtered = filtered.filter(student =>
        `${student.firstName} ${student.lastName}`.toLowerCase().includes(filters.search.toLowerCase()) ||
        student.phone_number.toLowerCase().includes(filters.search.toLowerCase()) ||
        student.email.toLowerCase().includes(filters.search.toLowerCase())
    )
  }

  if (filters.membership) {
    filtered = filtered.filter(student => student.membershipType === filters.membership)
  }

  if (filters.status) {
    if (filters.status === 'active') {
      filtered = filtered.filter(student => student.status === 'active' || student.status === 'approved')
    } else {
      filtered = filtered.filter(student => student.status === filters.status)
    }
  }

  filtered = filtered.filter(student => matchesRegistrationFilters(student, registrationFilters))

  return filtered
})

const stats = computed(() => {
  const total = students.value.length
  const active = students.value.filter(s => s.status === 'active' || s.status === 'approved').length
  const inactive = students.value.filter(s => s.status === 'inactive').length

  const now = new Date()
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const newThisMonth = students.value.filter(s =>
      s.joinDate && new Date(s.joinDate) >= thisMonth
  ).length

  return {
    totalStudents: total,
    activeStudents: active,
    inactiveStudents: inactive,
    newThisMonth
  }
})

const totalBalance = computed(() => {
  return students.value.reduce((sum, student) => sum + (student.balance || 0), 0)
})

// Utility functions
const getCurrentDate = () => {
  const now = new Date()
  return now.toLocaleDateString('tr-TR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const formatDate = (date: any) => {
  if (!date) return '-'
  const d = date.toDate ? date.toDate() : new Date(date)
  return d.toLocaleDateString('tr-TR')
}

// Filtrelenmiş öğrenci listesini CSV indir (sağlık notları ve boy/kilo hariç).
const exportFilteredStudentsCsv = () => {
  const rows = filteredStudents.value.map(student =>
    studentCsvRow(student, {
      membership: getMembershipDisplayName(student.membershipType),
      status: getStatusDisplayName(student.status)
    })
  )
  downloadCsv(`ogrenciler_${toYmd(new Date())}.csv`, buildCsv(STUDENT_CSV_HEADERS, rows))
}

const getMembershipColor = (type: string | undefined) => {
  if (!type) return 'grey'
  return membershipTypesStore.getDisplayInfo(type)?.color || 'grey'
}

const getMembershipDisplayName = (type: string | undefined) => {
  if (!type) return 'Belirtilmemiş'
  return membershipTypesStore.getDisplayInfo(type)?.name || type || 'Belirtilmemiş'
}

const getStatusColor = (status: string | undefined) => {
  switch (status) {
    case 'active':
    case 'approved': return 'success'
    case 'pending': return 'warning'
    case 'inactive': return 'grey'
    case 'suspended': return 'error'
    default: return 'grey'
  }
}

const getStatusIcon = (status: string | undefined) => {
  switch (status) {
    case 'active':
    case 'approved': return 'mdi-check-circle'
    case 'pending': return 'mdi-clock-outline'
    case 'inactive': return 'mdi-pause-circle'
    case 'suspended': return 'mdi-cancel'
    default: return 'mdi-help-circle'
  }
}

const getStatusDisplayName = (status: string | undefined) => {
  switch (status) {
    case 'active': return 'Aktif'
    case 'approved': return 'Aktif'
    case 'pending': return 'Bekliyor'
    case 'inactive': return 'Pasif'
    case 'suspended': return 'Askıda'
    default: return status || '-'
  }
}

const getBalanceColor = (balance: number | undefined) => {
  if (!balance) return 'text-grey-600'
  if (balance > 0) return 'text-success'
  if (balance < 0) return 'text-error'
  return 'text-grey-600'
}

// Rezervasyon oluşturma fonksiyonları
const createGroupReservations = async (
  student: Student,
  weeklyPlan: WeeklyPlan[],
  fromToday: boolean = false,
  skippedOut: string[] = []
): Promise<void> => {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0) // Günün başlangıcı
    const endDate = new Date()
    endDate.setMonth(today.getMonth() + 12) // 1 yıl ileri (12 ay)

    // Kort kiralaması guard'ı (groupScheduleSync paritesi): aynı kort + saatte
    // aktif kiralama olan güne ders yazılmaz. Okuma hatasında dersler üretilir.
    let rentals: RawReservationDoc[] = []
    try {
      rentals = (await fetchReservationsInRange(today, endDate)).filter(r => !isLessonDoc(r))
    } catch (e) {
      console.error('Kort kiralamaları okunamadı (guard devre dışı):', e)
    }
    const localYmd = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

    // Eğer fromToday true ise bugünden başla (güncelleme işlemleri için)
    // Değilse student.joinDate'den başla (yeni kayıt için)
    const startDate = fromToday ? today : new Date(student.joinDate)
    
    // Güncelleme durumunda bugünden önceki tarihlere rezervasyon oluşturma
    const effectiveStartDate = startDate < today && fromToday ? today : startDate

    for (const plan of weeklyPlan) {
      const dates = getReservationDatesForDay(effectiveStartDate, endDate, plan.day)
      const courtId = convertCourtIdToScheduleFormat(plan.court)

      await Promise.all(dates.map(async date => {
        const dateKey = localYmd(date)
        if (findSlotConflict(rentals, { courtId: plan.court, dateKey, startTime: plan.time }, { rentalsOnly: true })) {
          skippedOut.push(`${dateKey.split('-').reverse().join('.')} ${plan.time} ${courtId}`)
          return
        }

        const reservationData = {
          studentId: student.id,
          studentName: `${student.firstName} ${student.lastName}`,
          courtId: plan.court,
          courtName: `Kort ${plan.court.split('-')[1]}`,
          date,
          startTime: plan.time,
          endTime: `${parseInt(plan.time.split(':')[0]) + 1}:00`,
          duration: 60,
          type: 'group-lesson',
          status: 'confirmed',
          groupId: student.groupAssignment,
          membershipType: student.membershipType,
          groupSchedule: true,
          createdAt: new Date()
        }

        await addDoc(collection(db, 'reservations'), reservationData)

        // Court schedule'ı güncelle - ENHANCED VERSION
        const dateString = date.toISOString().split('T')[0]
        const docRef = doc(db, 'courtSchedule', dateString)
        const docSnap = await getDoc(docRef)

        const schedule = docSnap.exists() ? docSnap.data().schedule || {} : {}
        if (!schedule[courtId]) schedule[courtId] = {}

        // ÖNCEKİ HALİ: schedule[courtId][plan.time] = 'occupied'
        // YENİ HAL: Detaylı rezervasyon bilgisi
        schedule[courtId][plan.time] = {
          status: 'occupied',
          studentId: student.id,
          studentFirstName: student.firstName,
          studentLastName: student.lastName,
          studentFullName: `${student.firstName} ${student.lastName}`,
          groupAssignment: student.groupAssignment,
          membershipType: student.membershipType,
          reservationType: 'group-lesson',
          updatedAt: new Date(),
          updatedBy: 'system-reservation'
        }

        await setDoc(docRef, {
          schedule,
          lastUpdated: new Date(),
          updatedBy: 'system-reservation'
        })
      }))
    }
  } catch (error) {
    console.error('Rezervasyon oluşturma hatası:', error)
    throw error
  }
}
const deleteGroupReservations = async (student: Student) => {
  if (!student.groupSchedule?.weeklyPlan || student.groupSchedule.weeklyPlan.length === 0) {
    return
  }

  try {
    console.log('🗑️ Grup rezervasyonları siliniyor...', { student: student.id })

    // Rezervasyonları sil
    const reservationsRef = collection(db, 'reservations')
    const q = query(
        reservationsRef,
        where('studentId', '==', student.id),
        where('groupSchedule', '==', true)
    )

    const querySnapshot = await getDocs(q)
    querySnapshot.forEach(async (doc) => {
      await deleteDoc(doc.ref)
      console.log(`✅ Rezervasyon silindi: ${doc.id}`)
    })

    // Court schedule'dan ilgili slotları temizle
    await clearCourtScheduleSlots(student)

    console.log('✅ Tüm grup rezervasyonları başarıyla silindi')

  } catch (error) {
    console.error('❌ Grup rezervasyonları silinirken hata:', error)
    throw error
  }
}

const clearCourtScheduleSlots = async (student: Student) => {
  if (!student.groupSchedule?.weeklyPlan) return

  try {
    console.log('🔄 Court schedule güncelleniyor...')

    for (const plan of student.groupSchedule.weeklyPlan) {
      if (plan.day && plan.time && plan.court) {
        const reservationDates = getReservationDatesForDay(
            new Date(student.joinDate),
            new Date(),
            plan.day
        )

        for (const date of reservationDates) {
          const dateString = date.toISOString().split('T')[0]
          const docRef = doc(db, 'courtSchedule', dateString)
          const docSnap = await getDoc(docRef)

          if (docSnap.exists()) {
            const schedule = docSnap.data().schedule || {}
            const courtId = convertCourtIdToScheduleFormat(plan.court)

            // Önce bu slotun bu öğrenciye ait olup olmadığını kontrol et
            const currentSlot = schedule[courtId]?.[plan.time]

            if (currentSlot &&
                (currentSlot === 'occupied' || // Eski format
                    (typeof currentSlot === 'object' && currentSlot.studentId === student.id))) { // Yeni format

              // ÖNCEKİ HAL: schedule[courtId][plan.time] = 'available'
              // YENİ HAL: Slot'u temizle
              schedule[courtId][plan.time] = 'available'

              await setDoc(docRef, {
                schedule: schedule,
                lastUpdated: new Date(),
                updatedBy: 'group-lesson-auto-delete'
              })

              console.log(`✅ Court schedule güncellendi: ${dateString} ${courtId} ${plan.time}`)
            }
          }
        }
      }
    }

  } catch (error) {
    console.error('❌ Court schedule güncellerken hata:', error)
  }
}

// SADECE gelecekteki court schedule slotlarını temizle (geçmişe dokunma)
const clearFutureCourtScheduleSlots = async (student: Student) => {
  if (!student.groupSchedule?.weeklyPlan) return

  try {
    console.log('🔄 Gelecekteki court schedule slotları temizleniyor...')
    
    // Bugünün başlangıcını al
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    // 1 yıl sonrasına kadar olan tarihler için
    const endDate = new Date()
    endDate.setMonth(endDate.getMonth() + 12)

    for (const plan of student.groupSchedule.weeklyPlan) {
      if (plan.day && plan.time && plan.court) {
        // Bugünden 1 yıl sonrasına kadar olan tarihleri al
        const reservationDates = getReservationDatesForDay(
            today,
            endDate,
            plan.day
        )

        for (const date of reservationDates) {
          const dateString = date.toISOString().split('T')[0]
          const docRef = doc(db, 'courtSchedule', dateString)
          const docSnap = await getDoc(docRef)

          if (docSnap.exists()) {
            const schedule = docSnap.data().schedule || {}
            const courtId = convertCourtIdToScheduleFormat(plan.court)

            // Önce bu slotun bu öğrenciye ait olup olmadığını kontrol et
            const currentSlot = schedule[courtId]?.[plan.time]

            if (currentSlot &&
                (currentSlot === 'occupied' || // Eski format
                    (typeof currentSlot === 'object' && currentSlot.studentId === student.id))) { // Yeni format

              schedule[courtId][plan.time] = 'available'

              await setDoc(docRef, {
                schedule: schedule,
                lastUpdated: new Date(),
                updatedBy: 'group-lesson-future-delete'
              })

              console.log(`✅ Gelecek court schedule temizlendi: ${dateString} ${courtId} ${plan.time}`)
            }
          }
        }
      }
    }

  } catch (error) {
    console.error('❌ Gelecek court schedule temizlerken hata:', error)
  }
}

// Belirli bir plan için rezervasyonları sil
const deleteReservationsForPlan = async (studentId: string, plan: WeeklyPlan, joinDate: Date): Promise<void> => {
  try {
    // 1. Rezervasyonları sil
    const reservationsRef = collection(db, 'reservations')
    const q = query(
        reservationsRef,
        where('studentId', '==', studentId),
        where('groupSchedule', '==', true),
        where('courtId', '==', plan.court),
        where('startTime', '==', plan.time)
    )

    const querySnapshot = await getDocs(q)
    const reservationDeletes = querySnapshot.docs.map(async (doc: any) => {
      const reservationData = doc.data()
      const reservationDate = reservationData.date.toDate()
      const dateString = reservationDate.toISOString().split('T')[0]

      await deleteDoc(doc.ref)

      // Court schedule'ı güncelle
      const courtId = convertCourtIdToScheduleFormat(plan.court)
      const courtScheduleRef = doc(db, 'courtSchedule', dateString)
      const courtScheduleSnap: any = await getDoc(courtScheduleRef)

      if (courtScheduleSnap.exists()) {
        const schedule = courtScheduleSnap.data().schedule || {}
        const currentSlot = schedule[courtId]?.[plan.time]

        // Bu slotun bu öğrenciye ait olup olmadığını kontrol et
        if (currentSlot &&
            (currentSlot === 'occupied' || // Eski format
                (typeof currentSlot === 'object' && currentSlot.studentId === studentId))) { // Yeni format

          schedule[courtId][plan.time] = 'available'
          await setDoc(courtScheduleRef, {
            schedule,
            lastUpdated: new Date(),
            updatedBy: 'system-delete'
          })
        }
      }
    })

    await Promise.all(reservationDeletes)

    // 2. Geçmiş tarihlerdeki court schedule'ı da temizle
    const today = new Date()
    const dates = getReservationDatesForDay(new Date(joinDate), today, plan.day)

    const scheduleUpdates = dates.map(async date => {
      const dateString = date.toISOString().split('T')[0]
      const docRef = doc(db, 'courtSchedule', dateString)
      const docSnap = await getDoc(docRef)

      if (docSnap.exists()) {
        const schedule = docSnap.data().schedule || {}
        const courtId = convertCourtIdToScheduleFormat(plan.court)
        const currentSlot = schedule[courtId]?.[plan.time]

        // Bu slotun bu öğrenciye ait olup olmadığını kontrol et
        if (currentSlot &&
            (currentSlot === 'occupied' || // Eski format
                (typeof currentSlot === 'object' && currentSlot.studentId === studentId))) { // Yeni format

          schedule[courtId][plan.time] = 'available'
          await setDoc(docRef, {
            schedule,
            lastUpdated: new Date(),
            updatedBy: 'system-cleanup'
          })
        }
      }
    })

    await Promise.all(scheduleUpdates)

    console.log(`✅ Tüm rezervasyonlar ve court schedule temizlendi: ${plan.day} ${plan.time} ${plan.court}`)
  } catch (error) {
    console.error(`❌ Temizleme işlemi sırasında hata:`, error)
    throw error
  }
}
const getCourtScheduleWithDetails = async (dateString: string) => {
  try {
    const docRef = doc(db, 'courtSchedule', dateString)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      const data = docSnap.data()
      return data.schedule || {}
    }

    return {}
  } catch (error) {
    console.error('Court schedule okuma hatası:', error)
    return {}
  }
}

// 5. Belirli bir slot için rezervasyon detaylarını al
const getSlotDetails = (schedule: any, courtId: string, timeSlot: string) => {
  const slot = schedule[courtId]?.[timeSlot]

  if (!slot) {
    return { status: 'available', details: null }
  }

  if (slot === 'available') {
    return { status: 'available', details: null }
  }

  if (slot === 'occupied') {
    // Eski format - sadece durum bilgisi
    return { status: 'occupied', details: { legacy: true } }
  }

  if (typeof slot === 'object') {
    // Yeni format - detaylı bilgi
    return {
      status: slot.status || 'occupied',
      details: {
        studentId: slot.studentId,
        studentFirstName: slot.studentFirstName,
        studentLastName: slot.studentLastName,
        studentFullName: slot.studentFullName,
        groupAssignment: slot.groupAssignment,
        membershipType: slot.membershipType,
        reservationType: slot.reservationType,
        updatedAt: slot.updatedAt,
        updatedBy: slot.updatedBy
      }
    }
  }

  return { status: 'unknown', details: null }
}

const getGroupReservations = async (membershipType: string, groupId: string) => {
  try {
    const reservationsRef = collection(db, 'reservations')
    const q = query(
        reservationsRef,
        where('membershipType', '==', membershipType),
        where('groupId', '==', groupId),
        where('groupSchedule', '==', true),
        orderBy('date', 'asc')
    )

    const querySnapshot = await getDocs(q)
    const reservations: any[] = []

    querySnapshot.forEach((doc) => {
      reservations.push({
        ...doc.data(),
        id: doc.id
      })
    })

    return reservations
  } catch (error) {
    console.error('Grup rezervasyonları getirme hatası:', error)
    return []
  }
}

// 7. Çakışma kontrolü için gelişmiş fonksiyon
const checkScheduleConflict = async (
    courtId: string,
    timeSlot: string,
    dateString: string,
    excludeStudentId?: string
) => {
  try {
    const schedule = await getCourtScheduleWithDetails(dateString)
    const slotInfo = getSlotDetails(schedule, courtId, timeSlot)

    if (slotInfo.status === 'available') {
      return { hasConflict: false, details: null }
    }

    if (slotInfo.details && slotInfo.details.studentId === excludeStudentId) {
      // Aynı öğrencinin kendi rezervasyonu - çakışma yok
      return { hasConflict: false, details: slotInfo.details }
    }

    return {
      hasConflict: true,
      details: slotInfo.details,
      conflictInfo: slotInfo.details ? {
        studentName: slotInfo.details.studentFullName,
        groupAssignment: slotInfo.details.groupAssignment,
        membershipType: slotInfo.details.membershipType
      } : { legacy: true }
    }
  } catch (error) {
    console.error('Çakışma kontrolü hatası:', error)
    return { hasConflict: true, details: null }
  }
}
// Canlı öğrenci listesi dinleyicisi — users/{id}.membershipType gibi alanlar
// dışarıdan (ör. GroupManagement) değiştiğinde tablo anında güncellenir.
let studentsUnsubscribe: Unsubscribe | null = null

const fetchStudents = async (): Promise<void> => {
  // Listener zaten aktifse tekrar kurma (fetchStudents eski kodda yenileme için
  // çağrılıyordu; onSnapshot olunca bu gereksiz ama geri uyumlu bir no-op)
  if (studentsUnsubscribe) {
    return
  }

  loading.value = true

  return new Promise<void>((resolve) => {
    let resolved = false
    const usersRef = collection(db, 'users')
    const q = query(usersRef, where('role', '==', 'student'))

    console.log('🔍 Firebase\'den öğrenciler için canlı dinleyici kuruluyor...')

    studentsUnsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const fetchedStudents: Student[] = []

        querySnapshot.forEach((doc) => {
          const data = doc.data()

          if (data.deleted === true) {
            return
          }

          const rawPhoneNumber = data.phone_number || ''
          let actualPhone = rawPhoneNumber
          let actualEmail = data.email || ''

          // Eski edit formu kaynaklı kirlenmiş veriyi düzelt (email, phone_number alanına kaydedilmişse)
          if (rawPhoneNumber.includes('@')) {
            actualEmail = rawPhoneNumber
            actualPhone = data.phone || ''
          }

          const student: Student = {
            // Kayıt formu + veli alanları (eskiden veli alanları hiç okunmuyordu; düzenleme
            // formu boş açılıp kaydedince veli bilgisini siliyordu)
            ...readRegistrationInfo(data),
            id: doc.id,
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            phone_number: actualPhone,
            email: actualEmail,
            level: data.level || '',
            address: data.address || '',
            emergencyContact: data.emergencyContact || '',
            membershipType: data.membershipType || 'basic',
            groupAssignment: data.groupAssignment || '',
            groupSchedule: data.groupSchedule || undefined,
            weeklyPlan: data.weeklyPlan || undefined,
            status: data.status || 'active',
            joinDate: data.createdAt?.toDate() || new Date(),
            balance: data.balance || 0,
            notes: data.notes || '',
            role: data.role,
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate() || new Date(),
            lastLoginAt: data.lastLoginAt?.toDate(),
            reservationBanUntil: data.reservationBanUntil?.toDate?.() ?? null,
            reservationAccess: data.reservationAccess === true
          }

          fetchedStudents.push(student)
        })

        fetchedStudents.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        students.value = fetchedStudents
        console.log(`✅ ${fetchedStudents.length} öğrenci güncellendi (snapshot)`)

        loading.value = false

        if (!resolved) {
          resolved = true
          resolve()
        }
      },
      (error: any) => {
        console.error('❌ Öğrencileri dinleme hatası:', error)
        successMessage.value = 'Öğrenciler yüklenirken hata oluştu: ' + error.message
        successSnackbar.value = true
        loading.value = false
        if (!resolved) {
          resolved = true
          resolve()
        }
      }
    )
  })
}

// Fetch groups from Firebase
const fetchGroups = async () => {
  try {
    console.log('🔍 Firebase\'den gruplar getiriliyor...')
    const groupsRef = collection(db, 'groups')
    const querySnapshot = await getDocs(groupsRef)

    const validStudentIds = new Set(students.value.map(s => s.id))
    const fetchedGroups: any[] = []
    const updatePromises: any[] = []

    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data()
      
      if (data.members && Array.isArray(data.members)) {
        const validMembers = data.members.filter((m: any) => validStudentIds.has(m.id))
        
        // Eğer grupta artık sistemde olmayan bir öğrenci varsa veritabanından temizle
        if (validMembers.length !== data.members.length) {
           updatePromises.push(updateDoc(docSnap.ref, { members: validMembers }).catch(() => { /* sessizce yoksay */ }))
           data.members = validMembers
           console.log(`Silinmiş veya reddedilmiş hayalet üyeler gruptan temizlendi: ${docSnap.id}`)
        }
      }

      fetchedGroups.push({
        ...data,
        id: docSnap.id
      })
    })

    await Promise.all(updatePromises)

    groups.value = fetchedGroups
    console.log(`✅ ${fetchedGroups.length} grup başarıyla yüklendi`)
  } catch (error: any) {
    console.error('❌ Grupları yükleme hatası:', error)
  }
}

// Öğrenci ekleme dialog'unu aç
const openAddStudentDialog = () => {
  addStudentForm.value = {
    firstName: '',
    lastName: '',
    phone_number: '',
    email: '',
    birthDate: '',
    level: '',
    password: '',
    confirmPassword: ''
  }
  showAddStudentDialog.value = true
}

// Öğrenci ekleme dialog'unu kapat
const closeAddStudentDialog = () => {
  showAddStudentDialog.value = false
  addStudentForm.value = {
    firstName: '',
    lastName: '',
    phone_number: '',
    email: '',
    birthDate: '',
    level: '',
    password: '',
    confirmPassword: ''
  }
}

// Yeni öğrenci kaydet
const createNewStudent = async () => {
  if (!addStudentFormValid.value) return

  savingChanges.value = true

  try {
    // Önce silinmiş bir kullanıcı olup olmadığını kontrol et
    const usersRef = collection(db, 'users')
    const emailQuery = query(usersRef, where('phone_number', '==', addStudentForm.value.phone_number))
    const emailSnapshot = await getDocs(emailQuery)

    let reactivatedUser = false

    if (!emailSnapshot.empty) {
      // E-posta ile bir kullanıcı bulundu
      const existingUserDoc = emailSnapshot.docs[0]
      const existingUserData = existingUserDoc.data()

      if (existingUserData.deleted === true) {
        // Silinmiş kullanıcıyı yeniden aktif et
        console.log('🔄 Silinmiş öğrenci yeniden aktif ediliyor:', existingUserData.phone_number)

        await updateDoc(existingUserDoc.ref, {
          firstName: addStudentForm.value.firstName,
          lastName: addStudentForm.value.lastName,
          email: addStudentForm.value.email,
          birthDate: addStudentForm.value.birthDate,
          level: addStudentForm.value.level,
          deleted: false,
          deletedAt: null,
          status: 'active',
          updatedAt: serverTimestamp()
        })

        reactivatedUser = true
        successMessage.value = 'Daha önce silinmiş öğrenci yeniden aktif edildi!'
      } else {
        // Kullanıcı aktif ve zaten var
        throw new Error('Bu e-posta adresi zaten kullanılıyor!')
      }
    }

    if (!reactivatedUser) {
      // Yeni öğrenci oluştur
      const { createUserWithEmailAndPassword, getAuth } = await import('firebase/auth')
      const { initializeApp, deleteApp } = await import('firebase/app')
      const { auth, default: app } = await import('@/services/firebase')

      const currentUser = auth.currentUser
      if (!currentUser) {
        throw new Error('Admin kullanıcısı bulunamadı!')
      }

      // İkinci bir Firebase Auth instance oluştur
      const appOptions = (app as any).options || app
      const secondaryApp = initializeApp(appOptions, 'Secondary')
      const secondaryAuth = getAuth(secondaryApp)

      // İkinci instance ile yeni öğrenci oluştur
      const dummyEmail = `${addStudentForm.value.phone_number}@tennis.local`
      const userCredential = await createUserWithEmailAndPassword(
          secondaryAuth,
          dummyEmail,
          addStudentForm.value.password
      )

      // Firestore'a öğrenci bilgilerini kaydet
      const userDocRef = doc(db, 'users', userCredential.user.uid)
      await setDoc(userDocRef, {
        firstName: addStudentForm.value.firstName,
        lastName: addStudentForm.value.lastName,
        phone_number: addStudentForm.value.phone_number,
        email: addStudentForm.value.email,
        birthDate: addStudentForm.value.birthDate,
        level: addStudentForm.value.level,
        address: '',
        emergencyContact: '',
        membershipType: 'basic',
        role: 'student',
        status: 'active',
        balance: 0,
        deleted: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      })

      // İkinci instance'ı temizle
      await secondaryAuth.signOut()
      await deleteApp(secondaryApp)

      successMessage.value = 'Öğrenci başarıyla oluşturuldu!'
    }

    // Local state'i güncelle
    await fetchStudents()

    successSnackbar.value = true
    closeAddStudentDialog()
  } catch (error: any) {
    console.error('Öğrenci oluşturma hatası:', error)

    let errorMessage = 'Öğrenci oluşturulurken hata oluştu!'

    if (error.code === 'auth/email-already-in-use') {
      errorMessage = 'Bu telefon numarası zaten kullanılıyor!'
    } else if (error.code === 'auth/invalid-email') {
      errorMessage = 'Geçersiz telefon numarası!'
    } else if (error.code === 'auth/weak-password') {
      errorMessage = 'Şifre çok zayıf!'
    } else if (error.message) {
      errorMessage = error.message
    }

    successMessage.value = errorMessage
    successSnackbar.value = true
  } finally {
    savingChanges.value = false
  }
}

// Rezervasyon engeli (rezervasyona gelmeyen öğrenci). selectedStudent canlı
// snapshot'tan beslenmediği için sonuç elle geri yazılır.
const banSaving = ref(false)

const setSelectedBan = (studentId: string, until: Date | null) => {
  if (selectedStudent.value?.id === studentId) {
    selectedStudent.value = { ...selectedStudent.value, reservationBanUntil: until }
  }
}

const handleApplyReservationBan = async (days: ReservationBanDays) => {
  const student = selectedStudent.value
  if (!student || banSaving.value) return
  if (!confirm(
    `${student.firstName} ${student.lastName} için ${days} gün rezervasyon engeli konulsun mu?\n\nÖğrenciye bildirim gönderilir.`
  )) return

  banSaving.value = true
  try {
    const until = await applyReservationBan(student.id, days)
    setSelectedBan(student.id, until)
    successMessage.value = `${days} gün rezervasyon engeli konuldu`
  } catch (error) {
    console.error('Rezervasyon engeli konulamadı:', error)
    successMessage.value = 'Rezervasyon engeli konulamadı. Lütfen tekrar deneyin.'
  } finally {
    successSnackbar.value = true
    banSaving.value = false
  }
}

const handleClearReservationBan = async () => {
  const student = selectedStudent.value
  if (!student || banSaving.value) return

  banSaving.value = true
  try {
    await clearReservationBan(student.id)
    setSelectedBan(student.id, null)
    successMessage.value = 'Rezervasyon engeli kaldırıldı'
  } catch (error) {
    console.error('Rezervasyon engeli kaldırılamadı:', error)
    successMessage.value = 'Rezervasyon engeli kaldırılamadı. Lütfen tekrar deneyin.'
  } finally {
    successSnackbar.value = true
    banSaving.value = false
  }
}

// UTA PLUS rezervasyon hakkı (users.reservationAccess). Üyelik türünden ve
// gruptan bağımsızdır: grup senkronu membershipType'ı ezer ama bu alana
// dokunmaz. Kural tarafı: alanı yalnız admin/boss yazabilir.
const accessSaving = ref(false)

const handleToggleReservationAccess = async () => {
  const student = selectedStudent.value
  if (!student || accessSaving.value) return
  const enabled = !student.reservationAccess

  accessSaving.value = true
  try {
    await updateDoc(doc(db, 'users', student.id), {
      reservationAccess: enabled,
      updatedAt: serverTimestamp()
    })
    // selectedStudent canlı snapshot'tan beslenmez → detay + liste elle güncellenir.
    if (selectedStudent.value?.id === student.id) {
      selectedStudent.value = { ...selectedStudent.value, reservationAccess: enabled }
    }
    const row = students.value.find(s => s.id === student.id)
    if (row) row.reservationAccess = enabled
    successMessage.value = enabled
      ? 'UTA PLUS verildi: öğrenci kort rezervasyonu yapabilir'
      : 'UTA PLUS kaldırıldı: öğrenci kort rezervasyonu yapamaz'
  } catch (error) {
    console.error('UTA PLUS hakkı güncellenemedi:', error)
    successMessage.value = 'UTA PLUS hakkı güncellenemedi. Lütfen tekrar deneyin.'
  } finally {
    successSnackbar.value = true
    accessSaving.value = false
  }
}

const viewStudentDetails = (student: Student) => {
  console.log('Öğrenci detayları görüntüle:', student)
  selectedStudent.value = student
  showStudentDetailsDialog.value = true
  isEditMode.value = false
  // Şifre sıfırlama alanını her öğrenci açılışında temizle
  tempPasswordInput.value = ''
  showTempPassword.value = false
  assignedTempPassword.value = ''
}

const toggleEditMode = async () => {
  if (!isEditMode.value && selectedStudent.value) {
    // Grup üyesi mi? Türe değil ATAMAYA bakılır: gruplar isGroupType=false
    // türlerle de tanımlanır (özel paket, vip…); o üyenin programı da grubunkidir.
    const isGroup =
      isGroupMembership(selectedStudent.value.membershipType) || !!selectedStudent.value.groupAssignment
    let weeklyPlan: WeeklyPlan[] = []

    if (isGroup) {
      // Grup üyeliği: groupSchedule.weeklyPlan kullan
      const rawPlan = selectedStudent.value.groupSchedule?.weeklyPlan || []
      weeklyPlan = rawPlan.length > 0 ? groupToStudentFormat(rawPlan) : []
    } else if (!isBasicMembership(selectedStudent.value.membershipType)) {
      // Özel ders: weeklyPlan doğrudan kullan
      const rawPlan = selectedStudent.value.weeklyPlan || []
      weeklyPlan = rawPlan.length > 0 ? groupToStudentFormat(rawPlan) : []
    }

    editForm.value = {
      firstName: selectedStudent.value.firstName,
      lastName: selectedStudent.value.lastName,
      phone_number: selectedStudent.value.phone_number,
      email: selectedStudent.value.email,
      address: selectedStudent.value.address,
      emergencyContact: selectedStudent.value.emergencyContact,
      parentFirstName: selectedStudent.value.parentFirstName || '',
      parentLastName: selectedStudent.value.parentLastName || '',
      parentPhone: selectedStudent.value.parentPhone || '',
      parentEmail: selectedStudent.value.parentEmail || '',
      parentRelation: selectedStudent.value.parentRelation || '',
      membershipType: selectedStudent.value.membershipType,
      groupAssignment: selectedStudent.value.groupAssignment || '',
      weeklyPlan,
      status: selectedStudent.value.status,
      balance: selectedStudent.value.balance,
      notes: selectedStudent.value.notes || ''
    }
    editRegistration.value = toRegistrationEditForm(selectedStudent.value)
    registrationEditErrors.value = {}

    // Load occupied slots when entering edit mode
    await loadOccupiedSlotsData()
  }
  isEditMode.value = !isEditMode.value
}

const cancelEdit = () => {
  isEditMode.value = false
  editForm.value = {
    firstName: '',
    lastName: '',
    phone_number: '',
    email: '',
    address: '',
    emergencyContact: '',
    parentFirstName: '',
    parentLastName: '',
    parentPhone: '',
    parentEmail: '',
    parentRelation: '',
    membershipType: '',
    groupAssignment: '',
    weeklyPlan: [],
    status: 'active',
    balance: 0,
    notes: ''
  }
  editRegistration.value = toRegistrationEditForm(readRegistrationInfo({}))
  registrationEditErrors.value = {}
}

const saveStudentChanges = async (): Promise<void> => {
  if (!selectedStudent.value) return

  // Kayıt formu alanları (boy/kilo aralığı, metin uzunlukları)
  const registrationErrors = validateRegistrationEdit(editRegistration.value)
  registrationEditErrors.value = registrationErrors
  if (Object.keys(registrationErrors).length > 0) {
    successMessage.value = 'Kayıt formu alanlarında hata var; lütfen kontrol edin.'
    successSnackbar.value = true
    return
  }

  // Grup seçimi validasyonu
  if (editForm.value.groupAssignment) {
    const isValid = validateGroupSelection(
        editForm.value.membershipType,
        editForm.value.groupAssignment,
        selectedStudent.value.id
    )

    if (!isValid) {
      const capacity = checkGroupCapacity(editForm.value.membershipType, editForm.value.groupAssignment)
      successMessage.value = `Grup kapasitesi dolu! Mevcut: ${capacity.current}/${capacity.max}`
      successSnackbar.value = true
      return
    }
  }

  const oldStudent = selectedStudent.value
  const validWeeklyPlan = editForm.value.weeklyPlan.filter(p => p.day && p.time && p.court)
  
  // Program Çakışma Kontrolü
  if (validWeeklyPlan.length > 0) {
    const { getScheduleConflicts, normalizeDayToTurkish } = await import('@/services/courtAvailability')
    const conflicts = getScheduleConflicts(occupiedSlots.value, validWeeklyPlan)
    if (conflicts.length > 0) {
      // Kimin doldurduğu mesajda görünsün — "monday 18:00" tek başına yetersizdi.
      const conflictMsg = conflicts
        .map(c => {
          const owner = c.slot.isGroup ? (c.slot.groupName || 'Grup') : (c.slot.studentName || 'Öğrenci')
          return `${normalizeDayToTurkish(c.slot.day)} ${c.slot.time} ${getCourtDisplayName(c.slot.court)} → ${owner}`
        })
        .join(', ')
      successMessage.value = `Seçilen programda çakışma var: ${conflictMsg}`
      successSnackbar.value = true
      return
    }
  }

  // Gruba dahil bir öğrenci pasife (inactive) alınıyorsa: gruptan otomatik çıkar
  // (basic'e çek, grup atamasını/programını temizle). Böylece aşağıdaki gruptan-çıkarma
  // dalları (yoklama arşivi, kendi gelecek rezervasyonlarını silme, members[] çıkarma)
  // doğal olarak çalışır. Pasif + yeni grup seçimi aynı kayıttaysa pasif kazanır.
  const groupExit = resolveGroupExitOnSave({
    oldMembershipType: oldStudent.membershipType,
    oldGroupAssignment: oldStudent.groupAssignment,
    formMembershipType: editForm.value.membershipType,
    formGroupAssignment: editForm.value.groupAssignment,
    newStatus: editForm.value.status,
  }, isGroupMembership)

  // Pasife alma geri dönüşü zahmetli yan etkiler taşır → önce admin onayı.
  const goingInactive = editForm.value.status === 'inactive'
  if (
    isGoingPassive(oldStudent.status, editForm.value.status) &&
    !confirm(passiveConfirmMessage(`${oldStudent.firstName} ${oldStudent.lastName}`))
  ) {
    return
  }

  // Pasife alma dışında gruptan çıkarma da sessiz olmasın (gelecek dersler silinir).
  if (
    groupExit.groupBeingRemoved &&
    !goingInactive &&
    !confirm(groupRemovalConfirmMessage(`${oldStudent.firstName} ${oldStudent.lastName}`))
  ) {
    return
  }

  const effectiveMembershipType = groupExit.effectiveMembershipType
  const groupAssignment:any = groupExit.effectiveGroupAssignment
  // Grup üyesi mi? Türe değil ATAMAYA bakılır (grup-türü olmayan türle tanımlı
  // grubun üyesi de grup öğrencisidir): groupSchedule korunur, bireysel
  // weeklyPlan yazılmaz. Bkz. resolveGroupExitOnSave.
  const isGroup = isGroupMembership(effectiveMembershipType) || !!groupAssignment
  const hadGroup = oldStudent.groupAssignment
  const hasGroup = groupAssignment

  // Grup değişikliği kontrolü - Eğer gruptan çıkarılıyorsa veya grup değişiyorsa yoklama arşivle
  const groupBeingRemoved = hadGroup && !hasGroup
  const groupBeingChanged = hadGroup && hasGroup && groupAssignment !== oldStudent.groupAssignment

  if (groupBeingRemoved || groupBeingChanged) {
    // Yoklama geçmişini kontrol et
    const { hasHistory, attendanceCount, records } = await checkStudentAttendanceHistory(oldStudent.id)

    if (hasHistory) {
      // Eski grup bilgisini al
      const oldGroup = groups.value.find(g => g.id === oldStudent.groupAssignment)
      
      // Arşivle
      await archiveStudentAttendance(
        oldStudent.id,
        `${oldStudent.firstName} ${oldStudent.lastName}`,
        oldStudent.groupAssignment,
        oldGroup?.name || '',
        oldStudent.membershipType,
        groupBeingRemoved ? 'removed_from_group' : 'group_changed'
      )
      console.log('✅ Grup değişikliği öncesi yoklama arşivlendi')
    }
  }

  savingChanges.value = true

  try {
    const studentId = selectedStudent.value.id
    const groupSchedule:any = isGroup && groupAssignment ? { weeklyPlan: validWeeklyPlan } : null

    // Haftalık program değişti mi - normalize ederek karşılaştır (Pazartesi/K1 vs monday/court-1 aynı sayılır).
    // Ham JSON.stringify ile karşılaştırma YAPMA: Firestore map alanlarını rastgele sırayla
    // döndürür; aynı program "değişti" sayılıp öğrencinin dersleri silinip yeniden yazılıyordu.
    const oldPlan = oldStudent.groupSchedule?.weeklyPlan || []
    const newPlanNormalized = normalizeForComparison(validWeeklyPlan)
    const oldPlanNormalized = normalizeForComparison(oldPlan)
    const weeklyPlanActuallyChanged = hadGroup && newPlanNormalized !== oldPlanNormalized

    // Aynı grupta program değiştiyse merkezi sync servisi kullanılacak (Group + tüm üyeler)
    const stayingInSameGroup = hadGroup && hasGroup && !!groupAssignment && groupAssignment === (oldStudent.groupAssignment || '')
    const weeklyPlanChanged = newPlanNormalized !== oldPlanNormalized
    const willRunSync = stayingInSameGroup && weeklyPlanChanged && validWeeklyPlan.length > 0

    // 1. Program değiştiyse SADECE GELECEKTEKİ rezervasyonları sil (sync kullanılmayacaksa)
    // Sync kullanılacaksa syncGroupSchedule hepsini halleder
    // Pasife alınan öğrencinin (hangi grupta olursa olsun) gelecek grup dersleri de silinir.
    if (((hadGroup && !hasGroup) || groupBeingChanged || weeklyPlanActuallyChanged || goingInactive) && !willRunSync) {
      console.log('🗑️ Öğrencinin GELECEKTEKİ grup rezervasyonları siliniyor...')

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      // Yalnız studentId ile sorgula; tür + tarih bellekte süzülür. Eski
      // (studentId + groupSchedule + date>=) sorgusu bileşik indeks istiyor ve
      // indeks olmadığından kaydı "Öğrenci güncellenirken hata oluştu" ile düşürüyordu.
      const snapshot = await getDocs(
        query(collection(db, 'reservations'), where('studentId', '==', studentId))
      )
      const futureLessons = snapshot.docs.filter(docSnap => {
        const data = docSnap.data()
        return data.groupSchedule === true && isOnOrAfterDay(data.date, today)
      })
      await Promise.all(futureLessons.map(docSnap => deleteDoc(docSnap.ref)))

      console.log(`✅ ${futureLessons.length} gelecekteki rezervasyon silindi (geçmiş korundu)`)
      
      if (oldStudent.groupSchedule?.weeklyPlan) {
        await clearFutureCourtScheduleSlots(oldStudent)
      }
    }

    // 2. Öğrenci bilgilerini güncelle
    // Özel ders (group olmayan, basic olmayan) için weeklyPlan direkt kaydedilir
    const isPrivateLesson = !isGroup && !isBasicMembership(effectiveMembershipType)
    const privateLessonWeeklyPlan = isPrivateLesson ? validWeeklyPlan : null

    // Telefon numarası değiştiyse: Auth email'i de güncellenmeli (giriş dummy email
    // üzerinden yapılıyor). updateUserPhone Cloud Function Auth + Firestore phone_number'ı
    // birlikte günceller; bu yüzden phone_number'ı aşağıdaki updateDoc'a DAHİL ETMİYORUZ
    // (çift kaynak yarışını önlemek için). Numara çakışırsa Function hata atar, kayıt durur.
    const phoneChanged = (editForm.value.phone_number || '') !== (oldStudent.phone_number || '')
    if (phoneChanged) {
      await updateStudentPhone(studentId, editForm.value.phone_number)
    }

    // Veli bilgileri: üyelik türü gerektiriyorsa YA DA öğrenci 18 yaş altıysa saklanır,
    // aksi hâlde temizlenir (eskiden yalnız üyelik türüne bakılıyordu; reşit olmayan
    // öğrencinin kayıtta girilen veli bilgisi admin düzenlemesinde siliniyordu).
    const keepParent = needsParentInfo(effectiveMembershipType, editRegistration.value.isMinor)
    const parentPatch = {
      parentFirstName: keepParent ? (editForm.value.parentFirstName || '').trim() : '',
      parentLastName: keepParent ? (editForm.value.parentLastName || '').trim() : '',
      parentPhone: keepParent ? (editForm.value.parentPhone || '').trim() : '',
      parentEmail: keepParent ? (editForm.value.parentEmail || '').trim() : '',
      parentRelation: keepParent ? editForm.value.parentRelation : ''
    }
    const registrationPatch = buildRegistrationUpdate(editRegistration.value, oldStudent)

    // Üyelik türü 'plus'a ÇEVRİLDİYSE rezervasyon hakkı da verilir (eski
    // alışkanlık çalışsın). Yalnız geçişte; hak ayrı alandır, grup ezmez.
    const accessPatch = grantsReservationAccess(oldStudent.membershipType, effectiveMembershipType)
      ? { reservationAccess: true }
      : {}

    const userDocRef = doc(db, 'users', studentId)
    await updateDoc(userDocRef, {
      firstName: editForm.value.firstName,
      lastName: editForm.value.lastName,
      email: editForm.value.email,
      address: editForm.value.address,
      emergencyContact: editForm.value.emergencyContact,
      ...parentPatch,
      ...registrationPatch,
      ...accessPatch,
      membershipType: effectiveMembershipType,
      groupAssignment,
      groupSchedule,
      weeklyPlan: privateLessonWeeklyPlan,
      status: editForm.value.status,
      balance: editForm.value.balance,
      notes: editForm.value.notes,
      updatedAt: serverTimestamp()
    })

    // Kort kiralaması olduğu için ders yazılmayan slotlar (kayıt sonunda uyarı).
    const skippedSlots: string[] = []

    // 3. Yeni grup rezervasyonları oluştur (sync kullanılmayacaksa - tek öğrenci için)
    // Yalnız 1. adım eskileri sildiyse ya da öğrenci gruba YENİ girdiyse: grup ve
    // program değişmeden yapılan kayıtta (ör. telefon düzeltme) üretim, silinmemiş
    // derslerin üstüne 12 aylık ÇİFT kayıt yazıyordu.
    const lessonsNeedRegenerate = (!hadGroup && hasGroup) || groupBeingChanged || weeklyPlanActuallyChanged
    if (groupSchedule && validWeeklyPlan.length > 0 && !willRunSync && lessonsNeedRegenerate) {
      await createGroupReservations({
        ...oldStudent,
        groupAssignment,
        groupSchedule
      }, validWeeklyPlan, true, skippedSlots) // fromToday: true - sadece bugünden itibaren rezervasyon oluştur
    }

    // 4. GRUP PROGRAM SENKRONİZASYONU - merkezi sync servisi
    // Aynı grupta program değiştiyse: Group.schedule + tüm üyeler + rezervasyonlar + courtSchedule güncellenir
    if (willRunSync && groupAssignment) {
      console.log('🔄 Grup programı değişti, sync servisi ile tüm veriler güncelleniyor...')
      skippedSlots.push(...await syncGroupSchedule(groupAssignment, validWeeklyPlan, {
        fromToday: true,
        membershipType: editForm.value.membershipType
      }))
      // Tüm grup üyelerinin profilleri Firestore'da güncellendi - local state'i yenile
      // ki diğer üyelerin profilleri açıldığında güncel program görünsün
      await fetchStudents()
    }

    // 4.5. Grup members array'ini güncelle
    // Eski gruptan çıkar (grup kaldırıldıysa veya değiştirildiyse); pasife
    // alınıyorsa üyesi göründüğü TÜM gruplardan çıkar.
    for (const leaveGroupId of groupIdsToLeave(
      groups.value, studentId, oldStudent.groupAssignment, groupAssignment, goingInactive
    )) {
      const oldGroupRef = doc(db, 'groups', leaveGroupId)
      const oldGroupSnap = await getDoc(oldGroupRef)

      if (oldGroupSnap.exists()) {
        const oldGroupData = oldGroupSnap.data()
        const updatedMembers = (oldGroupData.members || []).filter((m: any) => m.id !== studentId)

        await updateDoc(oldGroupRef, {
          members: updatedMembers
        })
      }
    }

    // Yeni gruba ekle (yeni grup atandıysa veya grup değiştirildiyse)
    if (hasGroup && groupAssignment) {
      const newGroupRef = doc(db, 'groups', groupAssignment)
      const newGroupSnap = await getDoc(newGroupRef)

      if (newGroupSnap.exists()) {
        const newGroupData = newGroupSnap.data()
        const existingMembers = newGroupData.members || []

        // Öğrenci zaten grupta değilse ekle
        const alreadyInGroup = existingMembers.some((m: any) => m.id === studentId)

        if (!alreadyInGroup) {
          const memberData = {
            id: studentId,
            name: `${editForm.value.firstName} ${editForm.value.lastName}`,
            phone_number: editForm.value.phone_number
          }

          await updateDoc(newGroupRef, {
            members: [...existingMembers, memberData]
          })
        }
      }
    }

    // Grupları yeniden yükle
    await fetchGroups()

    // 5. Local state'i güncelle
    const updatedStudent: Student = {
      ...oldStudent,
      firstName: editForm.value.firstName,
      lastName: editForm.value.lastName,
      phone_number: editForm.value.phone_number,
      email: editForm.value.email,
      address: editForm.value.address,
      emergencyContact: editForm.value.emergencyContact,
      ...readRegistrationInfo({ ...oldStudent, ...parentPatch, ...registrationPatch }),
      ...accessPatch,
      membershipType: effectiveMembershipType,
      groupAssignment,
      groupSchedule,
      weeklyPlan: privateLessonWeeklyPlan || undefined,
      status: editForm.value.status as 'active' | 'inactive' | 'suspended',
      balance: editForm.value.balance,
      notes: editForm.value.notes,
      updatedAt: new Date()
    }

    const index = students.value.findIndex(s => s.id === studentId)
    if (index > -1) {
      students.value[index] = updatedStudent
    }

    // Detay kartı (Kişisel Bilgiler vb.) selectedStudent'a bağlı olduğu için
    // sayfa yenilemeden güncellensin diye selectedStudent'ı da güncelle
    selectedStudent.value = updatedStudent

    // Pasife alınan grup öğrencisinin formu da temizlensin ki panel açık kalırsa
    // bayat grup/üyelik bilgisi görünmesin.
    if (groupExit.goingPassiveFromGroup) {
      editForm.value.membershipType = 'basic'
      editForm.value.groupAssignment = ''
      editForm.value.weeklyPlan = []
    }

    successMessage.value = willRunSync
      ? 'Öğrenci ve grup programı güncellendi! Tüm grup üyelerinin profilleri yenilendi.'
      : 'Öğrenci bilgileri başarıyla güncellendi!'
    if (skippedSlots.length > 0) successMessage.value += ` ${skippedLessonsWarning(skippedSlots)}`
    successSnackbar.value = true
    isEditMode.value = false
  } catch (error) {
    console.error('Öğrenci güncelleme hatası:', error)
    successMessage.value = 'Öğrenci güncellenirken hata oluştu!'
    successSnackbar.value = true
  } finally {
    savingChanges.value = false
  }
}

// Şifre Sıfırlama: rastgele geçici şifre üret
const generateTempPasswordForStudent = (): void => {
  tempPasswordInput.value = generateTempPassword(8)
  showTempPassword.value = true
}

// Şifre Sıfırlama: öğrenciye geçici şifre ata
const handleAssignTempPassword = async (): Promise<void> => {
  if (!selectedStudent.value) return

  const phone = selectedStudent.value.phone_number
  if (!phone) {
    successMessage.value = 'Bu öğrencinin telefon numarası yok, geçici şifre atanamıyor!'
    successSnackbar.value = true
    return
  }

  if (!tempPasswordInput.value || tempPasswordInput.value.length < 6) {
    successMessage.value = 'Geçici şifre en az 6 karakter olmalı!'
    successSnackbar.value = true
    return
  }

  assigningTempPassword.value = true
  try {
    await assignTempPassword(selectedStudent.value.id, phone, tempPasswordInput.value)
    assignedTempPassword.value = tempPasswordInput.value
    tempPasswordInput.value = ''
    showTempPassword.value = false
    successMessage.value = 'Geçici şifre atandı! Öğrenci bu şifreyle giriş yapıp yeni şifre belirleyebilir.'
    successSnackbar.value = true
  } catch (error: any) {
    console.error('Geçici şifre atama hatası:', error)
    successMessage.value = error?.message || 'Geçici şifre atanırken hata oluştu!'
    successSnackbar.value = true
  } finally {
    assigningTempPassword.value = false
  }
}

// Atanan geçici şifreyi panoya kopyala
const copyTempPassword = async (): Promise<void> => {
  if (!assignedTempPassword.value) return
  try {
    await navigator.clipboard.writeText(assignedTempPassword.value)
    successMessage.value = 'Geçici şifre panoya kopyalandı!'
    successSnackbar.value = true
  } catch {
    // Pano erişimi yoksa sessizce geç
  }
}

const deleteStudent = async (student: Student): Promise<void> => {
  // Önce yoklama geçmişini kontrol et
  const { hasHistory, attendanceCount, records } = await checkStudentAttendanceHistory(student.id)

  if (hasHistory) {
    // Yoklama geçmişi varsa uyarı dialog'u göster
    const group = groups.value.find(g => g.id === student.groupAssignment)
    
    archiveWarningData.value = {
      studentId: student.id,
      studentName: `${student.firstName} ${student.lastName}`,
      groupId: student.groupAssignment || '',
      groupName: group?.name || '',
      attendanceCount,
      archiveReason: 'student_deleted',
      attendanceRecords: records.map(r => ({
        date: r.date,
        present: r.present,
        lessonNumber: r.lessonNumber
      }))
    }
    pendingDeleteStudent.value = student
    showArchiveWarningDialog.value = true
    return
  }

  // Yoklama geçmişi yoksa direkt silme işlemine devam et
  if (!confirm(
    `${student.firstName} ${student.lastName} adlı öğrenciyi silmek istediğinizden emin misiniz?\n\n` +
    `Öğrencinin giriş hesabı (Auth kaydı) ve tüm kişisel bilgileri sistemden silinecek.\n` +
    `Öğrenci artık giriş yapamayacak. Aynı telefon numarasıyla yeniden kayıt yapılabilir.`
  )) {
    return
  }

  await performStudentDelete(student)
}

// Öğrenci silme işlemini gerçekleştir
const performStudentDelete = async (student: Student): Promise<void> => {
  savingChanges.value = true

  try {
    console.log('🗑️ Öğrenci siliniyor (Auth kaydı + soft delete):', student.id)

    // 1) Firebase Auth kaydını sil (Admin SDK / Cloud Function ile). Bu yapılmazsa
    // kullanıcı eski şifresiyle giriş yapmaya devam ederdi. Auth kaydı zaten yoksa
    // Function idempotent davranır (hata atmaz).
    await deleteStudentAuth(student.id)

    // 2) Firestore soft delete: kişisel alanları anonimleştirip deleted=true işaretle.
    // phone_number'ı da temizliyoruz ki aynı numarayla YENİDEN KAYIT mümkün olsun
    // (Auth kaydı silindi; register'daki "bu numara silinmişti" engeli artık gereksiz).
    // Veli ve kayıt formu alanları (sağlık notları dahil) da boşaltılır.
    const userDocRef = doc(db, 'users', student.id)
    await updateDoc(userDocRef, {
      deleted: true,
      deletedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      firstName: '',
      lastName: '',
      email: '',
      phone_number: '',
      birthDate: '',
      address: '',
      emergencyContact: '',
      level: '',
      membershipType: '',
      reservationAccess: false,
      groupAssignment: '',
      status: 'deleted',
      ...registrationWipePatch(),
    })

    console.log('✅ Öğrenci silindi (Auth kaydı + soft delete)')

    // Öğrenciyi gruplardan çıkar
    const groupsRef = collection(db, 'groups')
    const groupsSnapshot = await getDocs(groupsRef)

    const updatePromises: Promise<void>[] = []
    groupsSnapshot.forEach((groupDoc) => {
      const groupData = groupDoc.data()
      if (groupData.members && Array.isArray(groupData.members)) {
        const updatedMembers = groupData.members.filter((m: any) => m.id !== student.id)
        if (updatedMembers.length !== groupData.members.length) {
          updatePromises.push(updateDoc(groupDoc.ref, { members: updatedMembers }))
        }
      }
    })

    await Promise.all(updatePromises)

    // Local state'i GÜNCELLEMELİYİZ Kİ fetchGroups DOĞRU ÇALIŞSIN
    students.value = students.value.filter(s => s.id !== student.id)
    showStudentDetailsDialog.value = false

    // Grupları yeniden yükle
    await fetchGroups()


    successMessage.value = 'Öğrenci başarıyla silindi!'
    successSnackbar.value = true
  } catch (error: any) {
    console.error('Öğrenci silme hatası:', error)

    let errorMessage = 'Öğrenci silinirken hata oluştu!'

    if (error.message) {
      errorMessage = error.message
    }

    successMessage.value = errorMessage
    successSnackbar.value = true
  } finally {
    savingChanges.value = false
  }
}

// Arşivle ve devam et
const handleArchiveAndContinue = async (exportFirst: boolean) => {
  if (!pendingDeleteStudent.value) {
    showArchiveWarningDialog.value = false
    return
  }

  try {
    savingChanges.value = true
    const student = pendingDeleteStudent.value
    const data = archiveWarningData.value

    // Excel export istendiyse önce indir
    if (exportFirst && data.attendanceRecords.length > 0) {
      await exportToExcel(data.studentName, data.attendanceRecords)
    }

    // Yoklama arşivle
    await archiveStudentAttendance(
      student.id,
      `${student.firstName} ${student.lastName}`,
      student.groupAssignment,
      data.groupName,
      student.membershipType,
      'student_deleted'
    )

    // Öğrenciyi sil
    await performStudentDelete(student)

    successMessage.value = 'Yoklama arşivlendi ve öğrenci silindi!'
    successSnackbar.value = true
  } catch (error: any) {
    console.error('Arşivleme hatası:', error)
    successMessage.value = 'Arşivleme sırasında hata oluştu!'
    successSnackbar.value = true
  } finally {
    showArchiveWarningDialog.value = false
    pendingDeleteStudent.value = null
    savingChanges.value = false
  }
}

// Arşivlemeden devam et
const handleContinueWithoutArchive = async () => {
  if (!pendingDeleteStudent.value) {
    showArchiveWarningDialog.value = false
    return
  }

  try {
    await performStudentDelete(pendingDeleteStudent.value)
  } finally {
    showArchiveWarningDialog.value = false
    pendingDeleteStudent.value = null
  }
}

// Arşivleme iptal
const handleArchiveCancel = () => {
  showArchiveWarningDialog.value = false
  pendingDeleteStudent.value = null
  pendingGroupChangeData.value = null
}

// Manuel yoklama export
const handleExportStudentAttendance = async () => {
  if (!selectedStudent.value) return

  try {
    exportingAttendance.value = true
    const student = selectedStudent.value
    const result = await exportStudentAttendanceToExcel(
      student.id,
      `${student.firstName} ${student.lastName}`
    )

    if (result) {
      successMessage.value = 'Yoklama verileri başarıyla indirildi!'
    } else {
      successMessage.value = 'Bu öğrenci için yoklama kaydı bulunamadı.'
    }
    successSnackbar.value = true
  } catch (error: any) {
    console.error('❌ Yoklama export hatası:', error)
    successMessage.value = 'Yoklama verileri indirilirken hata oluştu!'
    successSnackbar.value = true
  } finally {
    exportingAttendance.value = false
  }
}

// Lifecycle
onMounted(async () => {
  await membershipTypesStore.initialize()
  await fetchStudents()
  await fetchGroups()
})

onUnmounted(() => {
  if (studentsUnsubscribe) {
    studentsUnsubscribe()
    studentsUnsubscribe = null
  }
})
</script>

<style scoped>
.pending-chip :deep(.v-chip__content),
.pending-chip :deep(.v-icon) {
  color: white !important;
}
</style>