<template>
  <div class="flex flex-col gap-2 w-full">
    <div class="flex w-full justify-between items-center p-4">
      <IconField iconPosition="left">
        <InputIcon class="pi pi-search"> </InputIcon>
        <InputText v-model="searchQuery" placeholder="بحث" class="text-xl" />
      </IconField>
    </div>
    <div class="text-center px-4 font-bold text-xl ease-in-out">
      <DataTable :value="filteredProps" responsiveLayout="scroll">
        <Column
          field="id"
          header="#"
          class="text-right font-bold"
          style="width: 5%"
        ></Column>
        <Column
          field="name"
          header="اسم الوظيفة"
          sortable
          class="text-right font-bold"
          style="width: 20%"
        ></Column>
        <Column
          style="width: 15%"
          class="text-right w-full"
          header=""
          field="actions"
        >
          <template #body="{ data }">
            <div class="action-buttons flex gap-2 w-auto h-auto justify-end">
              <button
                class="border border-blue-500 gap-2 px-2 h-10 flex justify-center items-center rounded-lg hover:bg-blue-200 duration-300 bg-white"
                @click="manageRequirements(data)"
              >
                <i class="pi pi-list"></i>
                <span>الشروط</span>
              </button>
            </div>
          </template>
        </Column>
      </DataTable>
    </div>
    <Paginator
      class="pb-10"
      :totalItems="jobRequirementsStore.jobs.length"
      :itemsPerPage="itemsPerPage"
      :currentPage="currentPage"
      @page-change="handlePageChange"
    />
    <requirementsDialog 
      v-if="dialogVisible" 
      v-model="dialogVisible" 
      :job="selectedJob"
      @requirements-updated="handleRequirementsUpdated"
    />
  </div>
</template>

<script setup>
import requirementsDialog from "./components/requirementsDialog.vue";
import IconField from "primevue/iconfield";
import InputIcon from "primevue/inputicon";
import InputText from "primevue/inputtext";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Paginator from "@/components/paginator.vue";
import { UseJobRequirementsStore } from "@/projects/hr_cycles/stores/jobRequirementsStore.js";

const currentPage = ref(1);
const itemsPerPage = ref(5);
const searchQuery = ref("");
const jobRequirementsStore = UseJobRequirementsStore();
const dialogVisible = ref(false);
const selectedJob = ref(null);

const filteredProps = computed(() => {
  let filteredData = jobRequirementsStore.jobs.filter((prop) =>
    prop.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
  const start = (currentPage.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return filteredData.slice(start, end);
});

const handlePageChange = (newPage) => {
  currentPage.value = newPage;
};

const manageRequirements = (job) => {
  selectedJob.value = job;
  jobRequirementsStore.getJobRequirements(job.id);
  dialogVisible.value = true;
};

const handleRequirementsUpdated = () => {
  dialogVisible.value = false;
};

onMounted(() => {
  jobRequirementsStore.getJobs();
});
</script>

<style scoped>
.p-datatable {
  direction: rtl;
  text-align: right;
}

.p-datatable thead th,
.p-datatable tbody td {
  text-align: right !important;
}
</style> 
