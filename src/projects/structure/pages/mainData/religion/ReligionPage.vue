<template>
  <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
    <!-- Header with Search and Add Button -->
    <div class="flex gap-2 items-center">
      <SearchField v-model="search" />
      <div class="flex gap-2 grow justify-end">
        <Button class="p-2! text-sm gap-2" @click="addDialogVisible = true">
          <Book class="w-4 h-4" />
          <span class="font-semibold">
            {{ $t("structure.religion.addReligion") }}
          </span>
        </Button>
      </div>
    </div>

    <!-- Loading State -->
    <LoadingSection v-if="religionStore.loading" />

    <!-- Empty State -->
    <div
      v-else-if="religionsFiltered.length === 0"
      class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
    >
      <div class="flex flex-col gap-4 items-center">
        <OctagonX class="w-10 h-10 text-surface-500" />
        <h1 class="text-2xl font-bold dark:text-white">
          {{ $t("structure.religion.noReligions") }}
        </h1>
        <p class="text-sm text-surface-500 dark:text-surface-400">
          {{ $t("structure.religion.noReligionsDescription") }}
        </p>
      </div>
    </div>

    <!-- Data Table -->
    <DataTable v-else class="w-full h-full" :value="religionsFiltered">
      <Column field="code" :header="$t('structure.religion.code')"></Column>
      <Column field="nameAr" :header="$t('structure.religion.nameAr')"></Column>
      <Column field="nameEn" :header="$t('structure.religion.nameEn')"></Column>

      <!-- Active Status Column -->
      <Column field="isActive" :header="$t('structure.religion.isActive')">
        <template #body="{ data }">
          <span
            v-if="data.isActive"
            class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md"
          >
            {{ $t("structure.religion.isActive") }}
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
          <EditButton @click="editReligion(data)" />
          <DeleteButtonPrompt
            :itemType="$t('structure.religion.religion')"
            :itemName="data.nameEn || data.code"
            :confirm="() => religionStore.deleteReligion(data.id)"
          />
        </template>
      </Column>
    </DataTable>

    <!-- Pagination -->
    <Paginator
      class="justify-self-end"
      :currentPage="page"
      :itemsPerPage="pageSize"
      :totalItems="religionStore.religions.length"
      @page-change="onPageChange"
    />

    <!-- Add/Edit Dialog -->
    <AddReligionDialog
      v-model:visible="addDialogVisible"
      v-model:editData="editedReligion"
    />
  </div>
</template>

<script setup>
import AddReligionDialog from "./AddReligionDialog.vue";
import { useReligionStore } from "@/projects/structure/stores/useReligionStore";

const religionStore = useReligionStore();
const addDialogVisible = ref(false);
const editedReligion = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const religionsFiltered = computed(() => {
    return religionStore.religions
        .filter((religion) => {
            const searchLower = search.value.toLowerCase();
            return (
                religion.nameAr?.toLowerCase().includes(searchLower) ||
                religion.nameEn?.toLowerCase().includes(searchLower) ||
                religion.code?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editReligion = (data) => {
    editedReligion.value = data;
    addDialogVisible.value = true;
};

onMounted(() => {
    religionStore.getReligions();
});

onUnmounted(() => {
    religionStore.$dispose();
});
</script>
