<template>
  <div class="flex flex-col gap-2 w-full">
    <div class="flex w-full justify-between items-center p-4">
      <IconField iconPosition="left">
        <InputIcon class="pi pi-search"> </InputIcon>
        <InputText v-model="searchQuery" placeholder="بحث" class="text-xl" />
      </IconField>
      <Button @click="addRequirement()" label="اضافة متطلب" icon="pi pi-plus">
      </Button>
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
          field="requirmentName"
          header="اسم المتطلب"
          sortable
          class="text-right font-bold"
          style="width: 20%"
        ></Column>
        <Column
          field="coloumnName"
          header="اسم العمود"
          class="text-right font-bold"
          style="width: 20%"
        ></Column>
        <Column
          field="requireDropdown"
          header="يتطلب قائمة منسدلة"
          class="text-right font-bold"
          style="width: 15%"
        >
          <template #body="{ data }">
            <i v-if="data.requireDropdown" class="pi pi-check-circle text-green-600" />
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
                @click="editRequirementDialog(data)"
              >
                <editIcon />
              </button>
              <button
                @click="deleteRequirement(data)"
                class="border border-red-500 w-10 h-10 flex justify-center items-center rounded-lg hover:bg-red-200 duration-300 bg-white"
              >
                <deleteIcon />
              </button>
            </div>
          </template>
        </Column>
      </DataTable>
    </div>
    <Paginator
      class="pb-10"
      :totalItems="requirementsStore.requirements.length"
      :itemsPerPage="itemsPerPage"
      :currentPage="currentPage"
      @page-change="handlePageChange"
    />
    <addDialog v-if="addVisible" v-model="addVisible" :editData="editRequirementData" />
    <DeleteDialog
      v-if="deleteVisible"
      v-model="deleteVisible"
      itemType="متطلب"
      :itemName="editRequirementData.requirmentName"
      @confirm="confirmDelete()"
    />
  </div>
</template>

<script setup>
import addDialog from "./components/addDialog.vue";
import deleteIcon from "@/components/icons/deleteIcon.vue";
import editIcon from "@/components/icons/editIcon.vue";
import IconField from "primevue/iconfield";
import InputIcon from "primevue/inputicon";
import InputText from "primevue/inputtext";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import Paginator from "@/components/paginator.vue";
import { UseRequirementsStore } from "@/projects/hr_cycles/stores/requirementsStore.js";
 
const currentPage = ref(1);
const itemsPerPage = ref(5);
const searchQuery = ref("");
const requirementsStore = UseRequirementsStore();
const addVisible = ref(false);
const deleteVisible = ref(false);
const editRequirementData = ref(null);

const filteredProps = computed(() => {
  let filteredData = requirementsStore.requirements.filter((prop) =>
    prop.requirmentName.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
  const start = (currentPage.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return filteredData.slice(start, end);
});

const handlePageChange = (newPage) => {
  currentPage.value = newPage;
};

const addRequirement = () => {
  editRequirementData.value = null;
  addVisible.value = true;
};

const editRequirementDialog = (data) => {
  editRequirementData.value = data;
  addVisible.value = true;
};

const deleteRequirement = (data) => {
  editRequirementData.value = data;
  deleteVisible.value = true;
};

const confirmDelete = () => {
  requirementsStore.deleteRequirement(editRequirementData.value.id);
  deleteVisible.value = false;
};

onMounted(() => {
  requirementsStore.getRequirements();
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
