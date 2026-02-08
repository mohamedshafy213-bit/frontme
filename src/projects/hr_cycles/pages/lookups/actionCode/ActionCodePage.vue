<template>
  <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
    <div class="flex gap-2 items-center">
      <SearchField v-model="search" />
      <div class="flex gap-2 grow justify-end">
        <Button
          class="p-2! text-sm gap-2"
          @click="addDialogVisible = true"
        >
          <ScrollText class="w-4 h-4" />
          <span class="font-semibold">
            {{ $t("hrCycles.actionCode.addActionCode") }}
          </span>
        </Button>
      </div>
    </div>
    <div
      v-if="actionCodeStore.loading"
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
      v-else-if="actionCodesFiltered.length === 0"
      class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
    >
      <div class="flex flex-col gap-4 items-center">
        <OctagonX class="w-10 h-10 text-surface-500" />
        <h1 class="text-2xl font-bold dark:text-white">
          {{ $t("hrCycles.actionCode.noActionCodes") }}
        </h1>
        <p class="text-sm text-surface-500 dark:text-surface-400">
          {{ $t("hrCycles.actionCode.noActionCodesDescription") }}
        </p>
      </div>
    </div>
    <DataTable v-else class="w-full h-full" :value="actionCodesFiltered">
      <Column field="ACTION_NAME" :header="$t('hrCycles.actionCode.name')"></Column>
      <Column field="DEGREE" :header="$t('hrCycles.actionCode.degree')">
        <template #body="{ data }">
          {{ data.DEGREE != null ? data.DEGREE : "" }}
        </template>
      </Column>
      <Column field="COURSE_NAME" :header="$t('hrCycles.actionCode.course')">
        <template #body="{ data }">
          {{ data.COURSE_NAME || "" }}
        </template>
      </Column>
      <Column
        field="actions"
        :header="$t('actions')"
        headerClass="w-24"
        bodyClass="w-24 !p-0 !px-3"
      >
        <template #body="{ data }">
          <EditButton @click="editActionCode(data)" />
          <DeleteButtonPrompt
            :itemType="$t('hrCycles.actionCode.actionCode')"
            :itemName="data.ACTION_NAME"
            :confirm="() => actionCodeStore.deleteActionCode(data.ID)"
          />
        </template>
      </Column>
    </DataTable>
    <Paginator
      class="justify-self-end"
      :currentPage="page"
      :itemsPerPage="pageSize"
      :totalItems="actionCodeStore.actionCodes.length"
      @page-change="onPageChange"
    />
    <AddActionCodeDialog
      v-model:addDialogVisible="addDialogVisible"
      v-model:editData="editedActionCode"
    />
  </div>
</template>

<script setup>
import AddActionCodeDialog from "./AddActionCodeDialog.vue";
import { useActionCodeStore } from "@/projects/hr_cycles/stores/actionCodeStore";

const actionCodeStore = useActionCodeStore();
const addDialogVisible = ref(false);
const editedActionCode = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const actionCodesFiltered = computed(() => {
    return actionCodeStore.actionCodes
        .filter((actionCode) => {
            const searchLower = search.value.toLowerCase();
            return (
                actionCode.ACTION_NAME?.toLowerCase().includes(searchLower) ||
                actionCode.COURSE_NAME?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editActionCode = (data) => {
    editedActionCode.value = data;
    addDialogVisible.value = true;
};

onMounted(() => {
    actionCodeStore.getActionCodes();
});

onUnmounted(() => {
    actionCodeStore.$dispose();
});
</script>

