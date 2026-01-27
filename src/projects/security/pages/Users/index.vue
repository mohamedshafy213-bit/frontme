<template>
  <div>
    <DataTable
      :value="filteredUsers"
      :filters="filters"
      :rows="5"
      filterDisplay="row"
      class="p-datatable-gridlines"
    >
      <template #header>
        <div class="flex flex-row justify-between items-center">
          <div class="relative w-3/12">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
              <i class="pi pi-search"></i>
            </span>
            <InputText
              :placeholder="$t('sec.common.search')"
              class="h-[58px] w-full rounded-xl"
              v-model="searchText"
            />
          </div>
          <!-- <pre>{{ userStore.users }}</pre> -->
          <Button
            severity="info"
            class="rounded-xl h-[49px]"
            @click="addGroup()"
          >
            <p class="text-2xl font-[700]">{{ $t('sec.users.addUser') }}</p>
            
          </Button>
        </div>
      </template>
      <Column
        :header="$t('sec.users.employeeName')"
        field="empName"
        style="width: 15%"
      >
        <template #body="{ data, index }">
          <span>{{ data.empName }}</span>
        </template>
      </Column>
      <Column
        :header="$t('sec.users.usernameHeader')"
        field="userName"
        style="width: 15%"
        filter
        :filterPlaceholder="$t('sec.common.search')"
        :showFilterMenu="false"
        :filterMatchMode="'contains'"
      >
        <template #body="{ data, index }">
          <span>{{ data.userName }}</span>
        </template>
      </Column>
      <Column :header="$t('sec.users.signatureHeader')" style="width: 15%"
      >
        <template #body="{ data, index }">
          <span>{{ data.sign }}</span>
        </template>
      </Column>
      <Column :header="$t('sec.common.activation')"  style="width: 15%">
        <template #body="{ data, index }">
          <!-- <span>{{ data.userActivation }}</span> -->
          <div v-if="!data.userActivation" class="flex justify-center items-center text-white rounded-md w-20 h-8 bg-red-500">{{ $t('sec.common.inactive') }}</div>
          <div v-if="data.userActivation" class="flex justify-center items-center text-white rounded-md w-20 h-8 bg-green-500"> {{ $t('sec.common.active') }}</div>
        </template>
      </Column>
      <Column field="id" header="" style="width: 20%">
        <template #body="{ data, index }">
          <div class="flex flex-row justify-end gap-3">
            <Button
              severity="info"
              class="w-11 h-11 text-2xl"
              outlined
              @click="editeUser(data)"
            >
              <i class="pi pi-pen-to-square"></i>
            </Button>
            <Button
              severity="danger"
              class="w-11 h-11 text-2xl"
              outlined
              @click="deleteUser(data)"
            >
              <i class="pi pi-trash"></i>
            </Button>
          </div>
        </template>
      </Column>
    </DataTable>
    <div dir="rtl" class="mt-3 flex justify-center flex-row-reverse">
            <Paginator
                :totalItems="userStore.users.length"
                :itemsPerPage="itemsPerPage"
                :currentPage="currentPage"
                @page-change="handlePageChange"
            />
        </div>    <DeleteDialog
      v-if="displayDeleteDialog"
      v-model="displayDeleteDialog"
      :itemType="$t('sec.users.user')"
      :itemName="selectedGroup.userName"
      @confirm="confirmDelete()"
    >
    </DeleteDialog>
    <AddEditDialog
      v-model="displayAddEditDialog"
      :selectedGroup="selectedGroup"
      :editFlag="editFlag"
      v-if="displayAddEditDialog"
    ></AddEditDialog>
  </div>
</template>

<script setup>
import AddEditDialog from "./addEditUser.vue";
import { UseUsersStore } from "@/projects/security/stores/UsersStore";
import { UseGroupsManageStore } from "@/projects/security/stores/GroupsManageStore";
const itemsPerPage = ref(7);
const currentPage = ref(1)


const userStore = UseUsersStore();
const groupManageStore = UseGroupsManageStore();
const displayDeleteDialog = ref(false);
const displayAddEditDialog = ref(false);
const selectedGroup = ref(null);
const editFlag = ref(false);
const searchText = ref("");
const filters = ref({
  userName: { value: null, matchMode: "contains" },
});

const filteredUsers = computed(() => {
  let filteredData = userStore.users.filter((user) =>
  user.empName.toLowerCase().includes(searchText.value.toLowerCase()));
      // Apply Pagination
    const start = (currentPage.value - 1) * itemsPerPage.value;
    const end = start + itemsPerPage.value;
    return filteredData.slice(start, end);
  });

  // Handle page change
const handlePageChange = (newPage) => {
    currentPage.value = newPage;
};

const deleteUser = (data) => {
  selectedGroup.value = data;
  displayDeleteDialog.value = true;
};
const confirmDelete = () => {
  userStore.deleteUser(selectedGroup.value.id);
  displayDeleteDialog.value = false;
};
const editeUser = (data) => {
  displayAddEditDialog.value = true;
  selectedGroup.value = data;
  editFlag.value = true;
};
const addGroup = () => {
  displayAddEditDialog.value = true;
  selectedGroup.value = null;
  editFlag.value = false;
};
onMounted(() => {
  userStore.getUsers();
  groupManageStore.getJobsAndEmployees();
});
</script>
