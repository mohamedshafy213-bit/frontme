<template>
  <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
    <div class="flex gap-2 items-center">
      <SearchField v-model="search" />
      <div class="flex gap-2 grow justify-end">
        <Button class="p-2! text-sm gap-2" @click="addBattalionDialogVisible = true">
          <Shield class="w-4 h-4" />
          <span class="font-semibold">{{ t("structure.militaryHousing.addBattalion") }}</span>
        </Button>
      </div>
    </div>

    <LoadingSection v-if="store.loading" />

    <div
      v-else-if="battalionsFiltered.length === 0"
      class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
    >
      <div class="flex flex-col gap-4 items-center">
        <OctagonX class="w-10 h-10 text-surface-500" />
        <h1 class="text-2xl font-bold dark:text-white">
          {{ t("structure.militaryHousing.noBattalions") }}
        </h1>
        <p class="text-sm text-surface-500 dark:text-surface-400">
          {{ t("structure.militaryHousing.noBattalionsDescription") }}
        </p>
      </div>
    </div>

    <!-- ===================== BATTALIONS TABLE ===================== -->
<DataTable
  v-else
  class="w-full h-full"
  :value="battalionsFiltered"
  v-model:expandedRows="expandedBattalions"
  dataKey="id"
  @rowExpand="onBattalionExpand"
>
  <Column expander style="width: 5rem" />

  <!-- NEW -->
  
  <Column field="code" :header="t('structure.militaryHousing.battalionCode')" sortable />
  <Column field="nameAr" :header="t('structure.militaryHousing.battalionName')" sortable />
  <Column field="nameEn" :header="t('structure.militaryHousing.battalionName')+'(EN)'" sortable />

  <!-- NEW -->
  <Column field="description" :header="t('structure.common.description')" />

  <Column field="isActive" :header="t('structure.militaryHousing.isActive')">
    <template #body="{ data }">
      <span
        v-if="data.isActive"
        class="text-green-600 bg-green-600/10 px-2 py-1 rounded-md"
      >
        {{ t("structure.militaryHousing.active") }}
      </span>
      <span v-else class="text-surface-500 bg-surface-500/10 px-2 py-1 rounded-md">
        {{ t("structure.militaryHousing.inactive") }}
      </span>
    </template>
  </Column>

  <Column
    field="actions"
    :header="t('structure.common.actions')"
    headerClass="w-24"
    bodyClass="w-24 !p-0 !px-3"
  >
    <template #body="{ data }">
      <EditButton @click="editBattalion(data)" />
      <DeleteButtonPrompt
        :itemType="t('structure.militaryHousing.battalion')"
        :itemName="data.nameAr"
        :confirm="() => store.deleteBattalion(data.id)"
      />
    </template>
  </Column>

  <!-- ===================== EXPANSION: Companies ===================== -->
  <template #expansion="{ data: battalion }">
    <div class="p-4 bg-white dark:bg-surface-900 rounded-b-2xl">
      <div class="flex justify-between items-center mb-4">
        <h5 class="text-lg font-semibold dark:text-white">
          {{ t("structure.militaryHousing.companies") }} -{{  t("structure.militaryHousing.battalion1") }} {{ battalion.nameAr }}
        </h5>

        <Button class="p-2! text-sm gap-2" @click="openAddCompanyDialog(battalion)">
          <Plus class="w-4 h-4" />
          <span class="font-semibold">{{ t("structure.militaryHousing.addCompany") }}</span>
        </Button>
      </div>

      <div
        v-if="!companiesOf(battalion.id) || companiesOf(battalion.id).length === 0"
        class="flex flex-col gap-2 items-center py-8 text-surface-500"
      >
        <OctagonX class="w-8 h-8" />
        <span>{{ t("structure.militaryHousing.noCompanies") }}</span>
      </div>

      <DataTable
        v-else
        :value="companiesOf(battalion.id)"
        class="p-datatable-sm"
        dataKey="id"
        v-model:expandedRows="expandedCompanies"
        @rowExpand="onCompanyExpand"
      >
        <Column expander style="width: 4rem" />

        <!-- NEW -->
        
        <Column field="code" :header="t('structure.militaryHousing.companyCode')" sortable />
        <Column field="nameAr" :header="t('structure.militaryHousing.companyName')" sortable />
        <Column field="nameEn" :header="t('structure.militaryHousing.companyName')+' (EN)'" sortable />

        <!-- NEW -->
        <Column field="description" :header="t('structure.common.description')" />

        <Column field="isActive" :header="t('structure.militaryHousing.isActive')">
          <template #body="{ data }">
            <span
              v-if="data.isActive"
              class="text-green-600 bg-green-600/10 px-2 py-1 rounded-md"
            >
              {{ t("structure.militaryHousing.active") }}
            </span>
            <span
              v-else
              class="text-surface-500 bg-surface-500/10 px-2 py-1 rounded-md"
            >
              {{ t("structure.militaryHousing.inactive") }}
            </span>
          </template>
        </Column>

        <Column
          field="actions"
          :header="t('structure.common.actions')"
          headerClass="w-24"
          bodyClass="w-24 !p-0 !px-3"
        >
          <template #body="{ data: company }">
            <EditButton @click="editCompany(company, battalion)" />
            <DeleteButtonPrompt
              :itemType="t('structure.militaryHousing.company')"
              :itemName="company.nameAr"
              :confirm="() => deleteCompany(company.id, battalion.id)"
            />
          </template>
        </Column>

        <!-- ===================== EXPANSION: Platoons ===================== -->
        <template #expansion="{ data: company }">
          <div class="p-3 bg-surface-50 dark:bg-surface-900 rounded-xl">
            <div class="flex justify-between items-center mb-4">
              <h6 class="text-base font-semibold dark:text-white">
                {{ t("structure.militaryHousing.platoons") }} -{{  t("structure.militaryHousing.company1") }} {{ company.nameAr }}
              </h6>

              <Button class="p-2! text-sm gap-2" @click="openAddPlatoonDialog(company)">
                <Plus class="w-4 h-4" />
                <span class="font-semibold">{{ t("structure.militaryHousing.addPlatoon") }}</span>
              </Button>
            </div>

            <div
              v-if="!platoonsOf(company.id) || platoonsOf(company.id).length === 0"
              class="flex flex-col gap-2 items-center py-6 text-surface-500"
            >
              <OctagonX class="w-8 h-8" />
              <span>{{ t("structure.militaryHousing.noPlatoons") }}</span>
            </div>

            <DataTable v-else :value="platoonsOf(company.id)" class="p-datatable-sm" dataKey="id">
              <!-- NEW -->
              
              <Column field="code" :header="t('structure.militaryHousing.platoonCode')" sortable />
              <Column field="nameAr" :header="t('structure.militaryHousing.platoonName')" sortable />
              <Column field="nameEn" :header="t('structure.militaryHousing.platoonName')+' (EN)'" sortable />

              <!-- NEW -->
              <Column field="description" :header="t('structure.common.description')" />

              <Column field="isActive" :header="t('structure.militaryHousing.isActive')">
                <template #body="{ data }">
                  <span
                    v-if="data.isActive"
                    class="text-green-600 bg-green-600/10 px-2 py-1 rounded-md"
                  >
                    {{ t("structure.militaryHousing.active") }}
                  </span>
                  <span
                    v-else
                    class="text-surface-500 bg-surface-500/10 px-2 py-1 rounded-md"
                  >
                    {{ t("structure.militaryHousing.inactive") }}
                  </span>
                </template>
              </Column>

              <Column
                field="actions"
                :header="t('structure.common.actions')"
                headerClass="w-24"
                bodyClass="w-24 !p-0 !px-3"
              >
                <template #body="{ data: platoon }">
                  <EditButton @click="editPlatoon(platoon, company)" />
                  <DeleteButtonPrompt
                    :itemType="t('structure.militaryHousing.platoon')"
                    :itemName="platoon.nameAr"
                    :confirm="() => deletePlatoon(platoon.id, company.id)"
                  />
                </template>
              </Column>
            </DataTable>
          </div>
        </template>
      </DataTable>
    </div>
  </template>
</DataTable>


    <Paginator
      class="justify-self-end"
      :currentPage="page"
      :itemsPerPage="pageSize"
      :totalItems="store.battalions.length"
      @page-change="onPageChange"
    />

    <!-- Dialogs -->
    <AddBattalionDialog
      v-model:visible="addBattalionDialogVisible"
      v-model:editData="editedBattalion"
    />

    <AddCompanyDialog
      v-if="selectedBattalionId != null"
      v-model:visible="addCompanyDialogVisible"
      v-model:editData="editedCompany"
      :battalionId="selectedBattalionId"
      @saved="onCompanySaved"
    />

    <AddPlatoonDialog
      v-model:visible="addPlatoonDialogVisible"
      v-model:editData="editedPlatoon"
      :companyId="selectedCompanyId"
      @saved="onPlatoonSaved"
    />
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { useMilitaryHousingStore } from "@/projects/structure/stores/militaryHousing";
import { nextTick } from "vue";
import { ref, computed, watch, onMounted, onUnmounted } from "vue";

import AddBattalionDialog from "./addBattalionsPage.vue";
import AddCompanyDialog from "./addCompaniesPage.vue";
import AddPlatoonDialog from "./addPlatoonsPage.vue";

const { t } = useI18n();
const store = useMilitaryHousingStore();

const addBattalionDialogVisible = ref(false);
const addCompanyDialogVisible = ref(false);
const addPlatoonDialogVisible = ref(false);

const editedBattalion = ref(null);
const editedCompany = ref(null);
const editedPlatoon = ref(null);

const selectedBattalionId = ref(null);
const selectedCompanyId = ref(null);

const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const expandedBattalions = ref({});
const expandedCompanies = ref({});

const battalionsFiltered = computed(() => {
  const s = search.value.toLowerCase();
  return (store.battalions || [])
    .filter((b) => {
      return (
        b.nameAr?.toLowerCase().includes(s) ||
        b.nameEn?.toLowerCase().includes(s) ||
        b.code?.toLowerCase().includes(s)
      );
    })
    .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
  page.value = event;
};

const companiesOf = (battalionId) => store.companiesByBattalion?.[battalionId] || [];
const platoonsOf = (companyId) => store.platoonsByCompany?.[companyId] || [];

const onBattalionExpand = async ({ data }) => {
  await store.getCompaniesByBattalion(data.id);
};

const onCompanyExpand = async ({ data }) => {
  await store.getPlatoonsByCompany(data.id);
};

const editBattalion = (battalion) => {
  editedBattalion.value = battalion;
  addBattalionDialogVisible.value = true;
};

const openAddCompanyDialog = (battalion) => {
  selectedBattalionId.value = battalion.id;
  editedCompany.value = null;
  addCompanyDialogVisible.value = true;
};

const editCompany = (company, battalion) => {
  selectedBattalionId.value = battalion.id;
  editedCompany.value = company;
  addCompanyDialogVisible.value = true;
};

const deleteCompany = async (companyId, battalionId) => {
  await store.deleteCompany(companyId, battalionId);
  await store.getCompaniesByBattalion(battalionId, true);
};

const onCompanySaved = async (battalionId) => {
  await store.getCompaniesByBattalion(battalionId, true);
};

const openAddPlatoonDialog = (company) => {
  selectedCompanyId.value = company.id;
  editedPlatoon.value = null;
  addPlatoonDialogVisible.value = true;
};

const editPlatoon = (platoon, company) => {
  selectedCompanyId.value = company.id;
  editedPlatoon.value = platoon;
  addPlatoonDialogVisible.value = true;
};

const deletePlatoon = async (platoonId, companyId) => {
  await store.deletePlatoon(platoonId, companyId);
  await store.getPlatoonsByCompany(companyId, true);
};

const onPlatoonSaved = async (companyId) => {
  await store.getPlatoonsByCompany(companyId, true);
};

onMounted(async () => {
  await store.getBattalions();
});

onUnmounted(() => {
  store.$dispose();
});
</script>
