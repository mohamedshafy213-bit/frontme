<template>
  <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
    <div class="flex gap-2 items-center">
      <SearchField v-model="search" />
      <div class="flex gap-2 grow justify-end">
        <Button
          class="p-2! text-sm gap-2"
          @click="addDialogVisible = true"
        >
          <ListPlus class="w-4 h-4" />
          <span class="font-semibold">
            {{ $t("hrCycles.cycleCategory.addCycleCategory") }}
          </span>
        </Button>
      </div>
    </div>
    <div
      v-if="cycleCategoryStore.loading"
      class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
    >
      <div class="flex flex-col gap-4 items-center">
        <div
          class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"
        ></div>
        <span class="ml-2 text-surface-600 dark:text-surface-400">{{
          $t("loading")
        }}</span>
      </div>
    </div>
    <div
      v-else-if="cycleCategoriesFiltered.length === 0"
      class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
    >
      <div class="flex flex-col gap-4 items-center">
        <OctagonX class="w-10 h-10 text-surface-500" />
        <h1 class="text-2xl font-bold dark:text-white">
          {{ $t("hrCycles.cycleCategory.noCycleCategories") }}
        </h1>
        <p class="text-sm text-surface-500 dark:text-surface-400">
          {{ $t("hrCycles.cycleCategory.noCycleCategoriesDescription") }}
        </p>
      </div>
    </div>
    <DataTable v-else class="w-full h-full" :value="cycleCategoriesFiltered">
      <Column field="NAME" :header="$t('hrCycles.cycleCategory.name')"></Column>
      <Column field="DEGREE" :header="$t('hrCycles.cycleCategory.degree')">
        <template #body="{ data }">
          {{ data.DEGREE != null ? data.DEGREE : $t("") }}
        </template>
      </Column>
      <Column field="COURSE_NAME" :header="$t('hrCycles.cycleCategory.course')">
        <template #body="{ data }">
          {{ data.COURSE_NAME || $t("") }}
        </template>
      </Column>
      <Column
        field="actions"
        :header="$t('actions')"
        headerClass="w-24"
        bodyClass="w-24 !p-0 !px-3"
      >
        <template #body="{ data }">
          <EditButton @click="editCycleCategory(data)" />
          <DeleteButtonPrompt
            :itemType="$t('hrCycles.cycleCategory.cycleCategory')"
            :itemName="data.NAME"
            :confirm="() => cycleCategoryStore.deleteCycleCategory(data.ID)"
          />
        </template>
      </Column>
    </DataTable>
    <Paginator
      class="justify-self-end"
      :currentPage="page"
      :itemsPerPage="pageSize"
      :totalItems="cycleCategoryStore.cycleCategories.length"
      @page-change="onPageChange"
    />
    <AddCycleCategoryDialog
      v-model:addDialogVisible="addDialogVisible"
      v-model:editData="editedCycleCategory"
    />
  </div>
</template>

<script setup>
import AddCycleCategoryDialog from "./AddCycleCategoryDialog.vue";
import { useCycleCategoryStore } from "@/projects/hr_cycles/stores/cycleCategoryStore";

const cycleCategoryStore = useCycleCategoryStore();
const addDialogVisible = ref(false);
const editedCycleCategory = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const cycleCategoriesFiltered = computed(() => {
    return cycleCategoryStore.cycleCategories
        .filter((category) => {
            const searchLower = search.value.toLowerCase();
            return (
                category.NAME?.toLowerCase().includes(searchLower) ||
                category.COURSE_NAME?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editCycleCategory = (data) => {
    editedCycleCategory.value = data;
    addDialogVisible.value = true;
};

onMounted(() => {
    cycleCategoryStore.getCycleCategories();
});

onUnmounted(() => {
    cycleCategoryStore.$dispose();
});
</script>

