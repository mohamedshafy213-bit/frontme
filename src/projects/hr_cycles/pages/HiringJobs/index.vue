<template>
  <div class="flex flex-col gap-2 w-full">
    <div class="flex w-full justify-between items-center p-4">
      <IconField iconPosition="left">
        <InputIcon class="pi pi-search"> </InputIcon>
        <InputText v-model="searchQuery" placeholder="بحث" class="text-xl" />
      </IconField>
      <Button @click="addJob()" label="اضافة وظيفة" icon="pi pi-plus">
      </Button>
    </div>
    <div class="text-center px-4 font-bold text-xl ease-in-out">
      <!-- <DataTable :value="filteredProps" responsiveLayout="scroll">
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
          field="jobTypeId"
          header="نوع الوظيفة"
          class="text-right font-bold"
        >
          <template #body="{ data }">
            <span>{{
              hiringJobsStore.jobTypes.find((x) => x.id == data.jobTypeId)?.name
            }}</span>
          </template>
        </Column>
        <Column
          field="isManager"
          header="مدير"
          class="text-right font-bold"
          style="width: 15%"
        >
          <template #body="{ data }">
            <i v-if="data.isManager" class="pi pi-check-circle text-green-600" />
          </template>
        </Column>
        <Column
          field=""
          header="شروط الوظيفة"
          class="text-right font-bold"
          style="width: 15%"
        >
          <template #body="{ data }">
            <Button label="الشروط" severity="warning" class="!p-2 text-sm" />
          </template>
        </Column>
        <Column
          style="width: 15%"
          class="text-right w-full"
          header=""
          field="actions"
        >
          <template #body="{ data }">
            <div class="action-buttons flex gap-2 w-auto h-auto justify-end">
              <button
                class="border border-blue-500 w-10 h-10 flex justify-center items-center rounded-lg hover:bg-blue-200 duration-300 bg-white"
                @click="editJobDialog(data)"
              >
                <editIcon />
              </button>
              <button
                @click="deleteJob(data)"
                class="border border-red-500 w-10 h-10 flex justify-center items-center rounded-lg hover:bg-red-200 duration-300 bg-white"
              >
                <deleteIcon />
              </button>
            </div>
          </template>
        </Column>
      </DataTable> -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
      <div v-for="job in filteredProps" :key="job.id" class="bg-white rounded-lg shadow-md p-4">
        <div class="flex flex-col gap-3">
          <div class="flex justify-between items-center">
            <h3 class="text-xl font-bold">{{ job.name }}</h3>
            <div class="flex gap-2">
              <button
                class="border border-blue-500 w-8 h-8 flex justify-center items-center rounded-lg hover:bg-blue-200 duration-300"
                @click="editJobDialog(job)"
              >
                <editIcon class="w-4 h-4" />
              </button>
              <button
                @click="deleteJob(job)" 
                class="border border-red-500 w-8 h-8 flex justify-center items-center rounded-lg hover:bg-red-200 duration-300"
              >
                <deleteIcon class="w-4 h-4" />
              </button>
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <div class="flex items-center gap-2">
              <span class="font-semibold">نوع الوظيفة:</span>
              <span>{{ hiringJobsStore.jobTypes.find((x) => x.id == job.jobTypeId)?.name }}</span>
            </div>

            <div class="flex items-center gap-2">
              <span class="font-semibold">مدير:</span>
              <i v-if="job.isManager" class="pi pi-check-circle text-green-600" />
              <i v-else class="pi pi-times-circle text-red-600" />
            </div>

            <Button 
              label="الشروط" 
              severity="warning" 
              class="!p-2 text-sm mt-2"
            />
          </div>
        </div>
      </div>
    </div>
    </div>
    <Paginator
      class="pb-10"
      :totalItems="hiringJobsStore.hiringJobs.length"
      :itemsPerPage="itemsPerPage"
      :currentPage="currentPage"
      @page-change="handlePageChange"
    />
  </div>
  <addDialog v-if="addVisible" v-model="addVisible" :editData="editJob" />
  <DeleteDialog
    v-if="deleteVisible"
    v-model="deleteVisible"
    itemType="وظيفة"
    :itemName="editJob.name"
    @confirm="confirmDelete()"
  >
  </DeleteDialog>
</template>

<script setup>
import addDialog from "./components/addDialog.vue";
import deleteIcon from "@/components/icons/deleteIcon.vue";
import editIcon from "@/components/icons/editIcon.vue";
import IconField from "primevue/iconfield";
import InputIcon from "primevue/inputicon";
import InputText from "primevue/inputtext";
import Button from "primevue/button";
import Paginator from "@/components/paginator.vue";
import { UseHiringJobsStore } from "@/projects/hr_cycles/stores/HiringJobsStore.js";

const currentPage = ref(1);
const itemsPerPage = ref(5);
const searchQuery = ref("");
const hiringJobsStore = UseHiringJobsStore();
const addVisible = ref(false);
const deleteVisible = ref(false);
const editJob = ref(null);
const filteredProps = computed(() => {
  let filteredData = hiringJobsStore.jobs.filter((prop) =>
    prop.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
  const start = (currentPage.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return filteredData.slice(start, end);
});
const handlePageChange = (newPage) => {
  currentPage.value = newPage;
};
const addJob = ()=>{
    editJob.value = null;
    addVisible.value = true
}
const editJobDialog = (data) => {
  editJob.value = data;
  addVisible.value = true;
};
const deleteJob = (data) => {
  editJob.value = data;
  deleteVisible.value = true;
};
const confirmDelete = () => {
  hiringJobsStore.deleteHiringJob(editJob.value.id);
  deleteVisible.value = false
};
onMounted(() => {
  hiringJobsStore.getHiringJobs();
  //hiringJobsStore.getJobTypes();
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

.chec {
  appearance: none;
  width: 20px;
  height: 20px;
  background-color: white;
  border: 2px solid #078dfd;
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.3s, border 0.3s;
}

.chec:checked {
  background-color: #078dfd;
  border-color: #078dfd;
  position: relative;
}

.chec:checked::after {
  content: "✔";
  color: white;
  font-size: 14px;
  font-weight: bold;
  display: block;
}

.save-button {
  background: none;
  border: none;
  cursor: pointer;
}
</style>
