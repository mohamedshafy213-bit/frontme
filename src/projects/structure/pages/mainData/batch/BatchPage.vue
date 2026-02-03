<template>
  <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
    <!-- Header with Search and Add Button -->
    <div class="flex gap-2 items-center">
      <SearchField v-model="search" />
      <div class="flex gap-2 grow justify-end">
        <Button class="p-2! text-sm gap-2" @click="addDialogVisible = true">
          <Layers class="w-4 h-4" />
          <span class="font-semibold">
            {{ $t("structure.batch.addBatch") }}
          </span>
        </Button>
      </div>
    </div>

    <!-- Loading State -->
    <LoadingSection v-if="batchStore.loading" />

    <!-- Empty State -->
    <div
      v-else-if="batchesFiltered.length === 0"
      class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
    >
      <div class="flex flex-col gap-4 items-center">
        <OctagonX class="w-10 h-10 text-surface-500" />
        <h1 class="text-2xl font-bold dark:text-white">
          {{ $t("structure.batch.noBatches") }}
        </h1>
        <p class="text-sm text-surface-500 dark:text-surface-400">
          {{ $t("structure.batch.noBatchesDescription") }}
        </p>
      </div>
    </div>

    <!-- Data Table -->
    <DataTable v-else class="w-full h-full" :value="batchesFiltered">
      <Column field="code" :header="$t('structure.batch.code')"></Column>
      <Column field="nameAr" :header="$t('structure.batch.nameAr')"></Column>
      <Column field="nameEn" :header="$t('structure.batch.nameEn')"></Column>

      <!-- Active Status Column -->
      <Column field="isActive" :header="$t('structure.batch.isActive')">
        <template #body="{ data }">
          <span
            v-if="data.isActive"
            class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md"
          >
            {{ $t("structure.batch.isActive") }}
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
          <EditButton @click="editBatch(data)" />
          <DeleteButtonPrompt
            :itemType="$t('structure.batch.batch')"
            :itemName="data.nameEn || data.code"
            :confirm="() => batchStore.deleteBatch(data.id)"
          />
        </template>
      </Column>
    </DataTable>

    <!-- Pagination -->
    <Paginator
      class="justify-self-end"
      :currentPage="page"
      :itemsPerPage="pageSize"
      :totalItems="batchStore.batches.length"
      @page-change="onPageChange"
    />

    <!-- Add/Edit Dialog -->
    <AddBatchDialog
      v-model:visible="addDialogVisible"
      v-model:editData="editedBatch"
    />
  </div>
</template>

<script setup>
import AddBatchDialog from "./AddBatchDialog.vue";
import { useBatchStore } from "@/projects/structure/stores/useBatchStore";

const batchStore = useBatchStore();
const addDialogVisible = ref(false);
const editedBatch = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const batchesFiltered = computed(() => {
    return batchStore.batches
        .filter((batch) => {
            const searchLower = search.value.toLowerCase();
            return (
                batch.nameAr?.toLowerCase().includes(searchLower) ||
                batch.nameEn?.toLowerCase().includes(searchLower) ||
                batch.code?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editBatch = (data) => {
    editedBatch.value = data;
    addDialogVisible.value = true;
};

onMounted(() => {
    batchStore.getBatches();
});

onUnmounted(() => {
    batchStore.$dispose();
});
</script>
