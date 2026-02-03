<template>
  <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
    <!-- Header with Search and Add Button -->
    <div class="flex gap-2 items-center">
      <SearchField v-model="search" />
      <div class="flex gap-2 grow justify-end">
        <Button class="p-2! text-sm gap-2" @click="addDialogVisible = true">
          <Globe class="w-4 h-4" />
          <span class="font-semibold">
            {{ $t("structure.nationality.addNationality") }}
          </span>
        </Button>
      </div>
    </div>

    <!-- Loading State -->
    <LoadingSection v-if="nationalityStore.loading" />

    <!-- Empty State -->
    <div
      v-else-if="nationalitiesFiltered.length === 0"
      class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
    >
      <div class="flex flex-col gap-4 items-center">
        <OctagonX class="w-10 h-10 text-surface-500" />
        <h1 class="text-2xl font-bold dark:text-white">
          {{ $t("structure.nationality.noNationalities") }}
        </h1>
        <p class="text-sm text-surface-500 dark:text-surface-400">
          {{ $t("structure.nationality.noNationalitiesDescription") }}
        </p>
      </div>
    </div>

    <!-- Data Table -->
    <DataTable v-else class="w-full h-full" :value="nationalitiesFiltered">
      <Column field="code" :header="$t('structure.nationality.code')"></Column>
      <Column field="nameAr" :header="$t('structure.nationality.nameAr')"></Column>
      <Column field="nameEn" :header="$t('structure.nationality.nameEn')"></Column>

      <!-- Active Status Column -->
      <Column field="isActive" :header="$t('structure.nationality.isActive')">
        <template #body="{ data }">
          <span
            v-if="data.isActive"
            class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md"
          >
            {{ $t("structure.nationality.isActive") }}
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
          <EditButton @click="editNationality(data)" />
          <DeleteButtonPrompt
            :itemType="$t('structure.nationality.nationality')"
            :itemName="data.nameEn || data.code"
            :confirm="() => nationalityStore.deleteNationality(data.id)"
          />
        </template>
      </Column>
    </DataTable>

    <!-- Pagination -->
    <Paginator
      class="justify-self-end"
      :currentPage="page"
      :itemsPerPage="pageSize"
      :totalItems="nationalityStore.nationalities.length"
      @page-change="onPageChange"
    />

    <!-- Add/Edit Dialog -->
    <AddNationalityDialog
      v-model:visible="addDialogVisible"
      v-model:editData="editedNationality"
    />
  </div>
</template>

<script setup>
import AddNationalityDialog from "./AddNationalityDialog.vue";
import { useNationalityStore } from "@/projects/structure/stores/useNationalityStore";

const nationalityStore = useNationalityStore();
const addDialogVisible = ref(false);
const editedNationality = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const nationalitiesFiltered = computed(() => {
    return nationalityStore.nationalities
        .filter((nationality) => {
            const searchLower = search.value.toLowerCase();
            return (
                nationality.nameAr?.toLowerCase().includes(searchLower) ||
                nationality.nameEn?.toLowerCase().includes(searchLower) ||
                nationality.code?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editNationality = (data) => {
    editedNationality.value = data;
    addDialogVisible.value = true;
};

onMounted(() => {
    nationalityStore.getNationalities();
});

onUnmounted(() => {
    nationalityStore.$dispose();
});
</script>
