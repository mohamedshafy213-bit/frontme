<template>
  <DataTable :value="groupsStore.getGroupsData.rows">
    <template #header>
      <div class="flex flex-row justify-between items-center">
        <div class="relative w-3/12">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
            <i class="pi pi-search"></i>
          </span>
          <InputText :placeholder="$t('sec.common.search')" class="h-[58px] w-full rounded-xl" v-model="searchText"></InputText>
        </div>
        <Button severity="info" class="rounded-xl h-[49px]" @click="addGroup()">
          <p class="text-2xl font-[700]">{{ $t('sec.groups.addGroup') }}</p>
          <img class="ms-3 text-2xl font-[700]" src="@/assets/icons/Vector.svg"></img>
        </Button>
      </div>
    </template>
    <Column header="#" style="width: 5%">
      <template #body="{ data, index }">
        <span>{{ index + 1 }}</span>
      </template>
    </Column>
    <Column v-for="col in groupsStore.getGroupsData.headers" sortable :key="col.field" :field="col.field"
      :header="col.header">
      <template #body="{ data }">
        <i v-if="data[col.field] == true || data[col.field] == false" :class="data[col.field]
          ? 'pi pi-check text-[#4CBD55] text-2xl'
          : 'pi pi-times text-[#DB2929] text-2xl'
          "></i>
        <div v-else>{{ data[col.field] }}</div>
      </template>
    </Column>
    <Column field="id" header="" style="width: 20%">
      <template #body="{ data, index }">
        <div class="flex flex-row justify-end gap-3">
          <Button severity="info" class="w-11 h-11 text-2xl" outlined @click="editeGroup(data)"><i
              class="pi pi-pen-to-square"></i></Button>
          <Button severity="danger" class="w-11 h-11 text-2xl" outlined @click="deleteGroup(data)"><i
              class="pi pi-trash"></i></Button>
        </div>
      </template>
    </Column>
  </DataTable>
  <DeleteDialog v-if="displayDeleteDialog" v-model="displayDeleteDialog" :itemType="$t('sec.groups.group')"
    :itemName="selectedGroup.groupName" @confirm="confirmDelete()">
  </DeleteDialog>
  <AddEditDialog v-model="displayAddEditDialog" :selectedGroup="selectedGroup" :editFlag="editFlag"
    v-if="displayAddEditDialog"></AddEditDialog>
</template>

<script setup>
import AddEditDialog from "@/pages/Groups/components/AddEditDialog.vue";
import { UseGroupsStore } from "@/projects/security/stores/GroupsStore";
const groupsStore = UseGroupsStore();
const displayDeleteDialog = ref(false);
const displayAddEditDialog = ref(false);
const selectedGroup = ref(null);
const editFlag = ref(false);
const searchText = ref("");
const groups = ref([
]);


const deleteGroup = (data) => {
  selectedGroup.value = data;
  displayDeleteDialog.value = true;
};
const confirmDelete = () => {
  console.log(selectedGroup.value.groupId);
  groupsStore.deleteGroup(selectedGroup.value.groupId);
  displayDeleteDialog.value = false;
  const groupIndex = groups.value.findIndex((group) => group.id === selectedGroup.value.id);
  groups.value.splice(groupIndex, 1);
};
const editeGroup = (data) => {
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
  groupsStore.getGroups();
  groupsStore.GetModulesForLookups();
});

// create watch for searchText
watch(searchText, (val) => {
  groupsStore.search(val);
});


</script>
