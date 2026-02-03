<template>
  <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
    <!-- Header with Search and Add Button -->
    <div class="flex gap-2 items-center">
      <SearchField v-model="search" />
      <div class="flex gap-2 grow justify-end">
        <Button class="p-2! text-sm gap-2" @click="addDialogVisible = true">
          <Shield class="w-4 h-4" />
          <span class="font-semibold">
            {{ $t("structure.militaryRank.addMilitaryRank") }}
          </span>
        </Button>
      </div>
    </div>

    <!-- Loading State -->
    <LoadingSection v-if="militaryRankStore.loading" />

    <!-- Empty State -->
    <div
      v-else-if="militaryRanksFiltered.length === 0"
      class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
    >
      <div class="flex flex-col gap-4 items-center">
        <OctagonX class="w-10 h-10 text-surface-500" />
        <h1 class="text-2xl font-bold dark:text-white">
          {{ $t("structure.militaryRank.noMilitaryRanks") }}
        </h1>
        <p class="text-sm text-surface-500 dark:text-surface-400">
          {{ $t("structure.militaryRank.noMilitaryRanksDescription") }}
        </p>
      </div>
    </div>

    <!-- Data Table -->
    <DataTable v-else class="w-full h-full" :value="militaryRanksFiltered">
      <Column field="code" :header="$t('structure.militaryRank.code')"></Column>
      <Column field="nameAr" :header="$t('structure.militaryRank.nameAr')"></Column>
      <Column field="nameEn" :header="$t('structure.militaryRank.nameEn')"></Column>

      <!-- Active Status Column -->
      <Column field="isActive" :header="$t('structure.militaryRank.isActive')">
        <template #body="{ data }">
          <span
            v-if="data.isActive"
            class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md"
          >
            {{ $t("structure.militaryRank.isActive") }}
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
          <EditButton @click="editMilitaryRank(data)" />
          <DeleteButtonPrompt
            :itemType="$t('structure.militaryRank.militaryRank')"
            :itemName="data.nameEn || data.code"
            :confirm="() => militaryRankStore.deleteMilitaryRank(data.id)"
          />
        </template>
      </Column>
    </DataTable>

    <!-- Pagination -->
    <Paginator
      class="justify-self-end"
      :currentPage="page"
      :itemsPerPage="pageSize"
      :totalItems="militaryRankStore.militaryRanks.length"
      @page-change="onPageChange"
    />

    <!-- Add/Edit Dialog -->
    <AddMilitaryRankDialog
      v-model:visible="addDialogVisible"
      v-model:editData="editedMilitaryRank"
    />
  </div>
</template>

<script setup>
import AddMilitaryRankDialog from "./AddMilitaryRankDialog.vue";
import { useMilitaryRankStore } from "@/projects/structure/stores/useMilitaryRankStore";

const militaryRankStore = useMilitaryRankStore();
const addDialogVisible = ref(false);
const editedMilitaryRank = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const militaryRanksFiltered = computed(() => {
    return militaryRankStore.militaryRanks
        .filter((rank) => {
            const searchLower = search.value.toLowerCase();
            return (
                rank.nameAr?.toLowerCase().includes(searchLower) ||
                rank.nameEn?.toLowerCase().includes(searchLower) ||
                rank.code?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editMilitaryRank = (data) => {
    editedMilitaryRank.value = data;
    addDialogVisible.value = true;
};

onMounted(() => {
    militaryRankStore.getMilitaryRanks();
});

onUnmounted(() => {
    militaryRankStore.$dispose();
});
</script>
