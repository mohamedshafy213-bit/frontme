<template>
  <div class="groups-manage-container w-full h-full flex flex-col py-6 px-8">
    <div class="flex flex-row w-full gap-3 align-middle">
      <p class="text-[20px] leading-[50px] font-[700] align-middle items-center">
        {{ $t('sec.modules.module') }}
      </p>
      <modulesDropdown v-model:selectedUnit="selectedUnit" v-model:optionsData="modulesStore.getModulesData">
      </modulesDropdown>
    </div>
    <div class="flex flex-col w-full h-full justify-between mt-6">
      <groupsTable v-model="paginatedgroups"></groupsTable>
      <paginator :totalItems="groups.length" :itemsPerPage="itemsPerPage" :currentPage="currentPage" :siblingCount="1"
        @page-change="handlePageChange"></paginator>

    </div>
  </div>
</template>
<script setup>
import modulesDropdown from "./components/modulesDropdown.vue";
import groupsTable from "./components/groupsTable.vue";
import { UseGroupsManageStore } from "../../stores/GroupsManageStore";
import { UseModulesStore } from "../../stores/ModulesStore";
const groupsManageStore = UseGroupsManageStore();
const modulesStore = UseModulesStore();
const selectedUnit = ref(null);
const itemsPerPage = ref(10);
const currentPage = ref(1);

const groups = ref([
  { id: "1", name: "Group 1" },
  { id: "2", name: "Group 2" },
  { id: "3", name: "Group 3" },
  { id: "4", name: "Group 4" },
]);
const paginatedgroups = computed(() => {
  const startIndex = (currentPage.value - 1) * itemsPerPage.value;
  const endIndex = startIndex + itemsPerPage.value;
  return groupsManageStore.GetterGroupsByModule.slice(startIndex, endIndex);
});

const handlePageChange = (page) => {
  currentPage.value = page;
};
onMounted(() => {
  modulesStore.getModules();
});
watch(selectedUnit, (newValue) => {
  if (newValue != null) {
    groupsManageStore.currentModuleId = newValue.id;
    groupsManageStore.getGroupsByModule(newValue.id);
    groupsManageStore.getJobsAndEmployees();
  }
});
</script>
