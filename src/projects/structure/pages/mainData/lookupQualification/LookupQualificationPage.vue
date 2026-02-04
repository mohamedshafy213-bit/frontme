<template>
  <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
    <!-- Header with Search and Add Button -->
    <div class="flex gap-2 items-center">
      <SearchField v-model="search" />
      <div class="flex gap-2 grow justify-end">
        <Button class="p-2! text-sm gap-2" @click="addDialogVisible = true">
          <Award class="w-4 h-4" />
          <span class="font-semibold">
            {{ $t("structure.lookupQualification.addLookupQualification") }}
          </span>
        </Button>
      </div>
    </div>

    <!-- Loading State -->
    <LoadingSection v-if="lookupQualificationStore.loading" />

    <!-- Empty State -->
    <div
      v-else-if="lookupQualificationsFiltered.length === 0"
      class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
    >
      <div class="flex flex-col gap-4 items-center">
        <OctagonX class="w-10 h-10 text-surface-500" />
        <h1 class="text-2xl font-bold dark:text-white">
          {{ $t("structure.lookupQualification.noLookupQualifications") }}
        </h1>
        <p class="text-sm text-surface-500 dark:text-surface-400">
          {{ $t("structure.lookupQualification.noLookupQualificationsDescription") }}
        </p>
      </div>
    </div>

    <!-- Data Table -->
    <DataTable v-else class="w-full h-full" :value="lookupQualificationsFiltered">
      <Column field="code" :header="$t('structure.lookupQualification.code')"></Column>
      <Column field="nameAr" :header="$t('structure.lookupQualification.nameAr')"></Column>
      <Column field="nameEn" :header="$t('structure.lookupQualification.nameEn')"></Column>
      <Column field="sortOrder" :header="$t('structure.lookupQualification.sortOrder')"></Column>

      <!-- Active Status Column -->
      <Column field="isActive" :header="$t('structure.lookupQualification.isActive')">
        <template #body="{ data }">
          <span
            v-if="data.isActive"
            class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md"
          >
            {{ $t("active") }}
          </span>
          <span v-else class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md">
            {{ $t("inactive") }}
          </span>
        </template>
      </Column>

      <!-- Actions Column -->
      <Column
        field="actions"
        :header="$t('actions')"
        headerClass="w-24"
        bodyClass="w-24 !p-0 !px-3"
      >
        <template #body="{ data }">
          <EditButton @click="editLookupQualification(data)" />
          <DeleteButtonPrompt
            :itemType="$t('structure.lookupQualification.lookupQualification')"
            :itemName="data.nameEn || data.code"
            :confirm="() => lookupQualificationStore.deleteLookupQualification(data.id)"
          />
        </template>
      </Column>
    </DataTable>

    <!-- Pagination -->
    <Paginator
      class="justify-self-end"
      :currentPage="page"
      :itemsPerPage="pageSize"
      :totalItems="lookupQualificationStore.lookupQualifications.length"
      @page-change="onPageChange"
    />

    <!-- Add/Edit Dialog -->
    <AddLookupQualificationDialog
      v-model:visible="addDialogVisible"
      v-model:editData="editedLookupQualification"
    />
  </div>
</template>

<script setup>
import AddLookupQualificationDialog from "./AddLookupQualificationDialog.vue";
import { useLookupQualificationStore } from "@/projects/structure/stores/useLookupQualificationStore";

const lookupQualificationStore = useLookupQualificationStore();
const addDialogVisible = ref(false);
const editedLookupQualification = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const lookupQualificationsFiltered = computed(() => {
    return lookupQualificationStore.lookupQualifications
        .filter((item) => {
            const searchLower = search.value.toLowerCase();
            return (
                item.nameAr?.toLowerCase().includes(searchLower) ||
                item.nameEn?.toLowerCase().includes(searchLower) ||
                item.code?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editLookupQualification = (data) => {
    editedLookupQualification.value = data;
    addDialogVisible.value = true;
};

onMounted(() => {
    lookupQualificationStore.getLookupQualifications();
});

onUnmounted(() => {
    lookupQualificationStore.$dispose();
});
</script>
