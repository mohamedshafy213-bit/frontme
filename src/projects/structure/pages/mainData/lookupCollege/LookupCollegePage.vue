<template>
  <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
    <!-- Header with Search and Add Button -->
    <div class="flex gap-2 items-center">
      <SearchField v-model="search" />
      <div class="flex gap-2 grow justify-end">
        <Button class="p-2! text-sm gap-2" @click="addDialogVisible = true">
          <GraduationCap class="w-4 h-4" />
          <span class="font-semibold">
            {{ $t("structure.lookupCollege.addLookupCollege") }}
          </span>
        </Button>
      </div>
    </div>

    <!-- Loading State -->
    <LoadingSection v-if="lookupCollegeStore.loading" />

    <!-- Empty State -->
    <div
      v-else-if="lookupCollegesFiltered.length === 0"
      class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
    >
      <div class="flex flex-col gap-4 items-center">
        <OctagonX class="w-10 h-10 text-surface-500" />
        <h1 class="text-2xl font-bold dark:text-white">
          {{ $t("structure.lookupCollege.noLookupColleges") }}
        </h1>
        <p class="text-sm text-surface-500 dark:text-surface-400">
          {{ $t("structure.lookupCollege.noLookupCollegesDescription") }}
        </p>
      </div>
    </div>

    <!-- Data Table -->
    <DataTable v-else class="w-full h-full" :value="lookupCollegesFiltered">
      <Column field="code" :header="$t('structure.lookupCollege.code')"></Column>
      <Column field="nameAr" :header="$t('structure.lookupCollege.nameAr')"></Column>
      <Column field="nameEn" :header="$t('structure.lookupCollege.nameEn')"></Column>

      <!-- Active Status Column -->
      <Column field="isActive" :header="$t('structure.lookupCollege.isActive')">
        <template #body="{ data }">
          <span
            v-if="data.isActive"
            class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md"
          >
            {{ $t("structure.lookupCollege.isActive") }}
          </span>
          <span v-else class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md">
            {{ $t("structure.status.inactive") }}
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
          <EditButton @click="editLookupCollege(data)" />
          <DeleteButtonPrompt
            :itemType="$t('structure.lookupCollege.lookupCollege')"
            :itemName="data.nameEn || data.nameAr"
            :confirm="() => lookupCollegeStore.deleteLookupCollege(data.id)"
          />
        </template>
      </Column>
    </DataTable>

    <!-- Pagination -->
    <Paginator
      class="justify-self-end"
      :currentPage="page"
      :itemsPerPage="pageSize"
      :totalItems="lookupCollegeStore.lookupColleges.length"
      @page-change="onPageChange"
    />

    <!-- Add/Edit Dialog -->
    <AddLookupCollegeDialog
      v-model:visible="addDialogVisible"
      v-model:editData="editedLookupCollege"
    />
  </div>
</template>

<script setup>
import AddLookupCollegeDialog from "./AddLookupCollegeDialog.vue";
import { useLookupCollegeStore } from "@/projects/structure/stores/useLookupCollegeStore";

const lookupCollegeStore = useLookupCollegeStore();
const addDialogVisible = ref(false);
const editedLookupCollege = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const lookupCollegesFiltered = computed(() => {
    return lookupCollegeStore.lookupColleges
        .filter((college) => {
            const searchLower = search.value.toLowerCase();
            return (
                college.nameAr?.toLowerCase().includes(searchLower) ||
                college.nameEn?.toLowerCase().includes(searchLower) ||
                college.code?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editLookupCollege = (data) => {
    editedLookupCollege.value = data;
    addDialogVisible.value = true;
};

onMounted(() => {
    lookupCollegeStore.getLookupColleges();
});

onUnmounted(() => {
    lookupCollegeStore.$dispose();
});
</script>
