<template>
  <div>
    <DataTable :value="paginatedgroups" scrollable scrollHeight="500px" class="w-full  m-2">
      <template #empty >
        <div class="flex flex-col items-center justify-center w-full h-full">
          <!-- <img src="@/assets/emptyBox.png" alt="empty" class="w-60 h-60" /> -->
          <p class="text-2xl">{{ $t('sec.common.noData') }}</p>
        </div>
      </template>
      <Column field="id" header="#" class="!text-right " style="width: 5%">
      </Column>
      <Column field="groupName" :header="$t('sec.common.name')" sortable class="!text-right" style="width: 20%"></Column>
      <Column field="id" header="" style="width: 20%">
        <template #body="{ data, field }">
          <div class="flex flex-row justify-end gap-3">
            <Button severity="info" class="w-11 h-11 text-2xl" outlined @click="edit(data, 1)">
              <Users class="w-5 h-5" />
            </Button>
            <Button severity="success" class="w-11 h-11 text-2xl" outlined @click="edit(data, 2)">
              <BriefcaseBusiness class="w-5 h-5" />
            </Button>
          </div>
        </template>
      </Column>
    </DataTable>
    <Dialog v-model:visible="visible" modal :header=DialogHeader  :style="{ direction: 'rtl', minWidth: '50vw' }">
      <AddEmployees :isEmployee="isEmployeeDialod" :SelectedGroup="SelectedGroup" />
    </Dialog>
  </div>
</template>
<script setup>
import AddEmployees from "./addEmployees.vue";
import { useI18n } from 'vue-i18n';
const { t } = useI18n();
const visible = ref(false);
const DialogHeader = ref("");
const paginatedgroups = defineModel();
const isEmployeeDialod = ref(true);
const SelectedGroup = ref(null);
const edit = (data, x) => {
  visible.value = true;
  DialogHeader.value = x == 1 ? t('sec.employees.addEmployees') : t('sec.employees.addJobs');
  isEmployeeDialod.value = x == 1 ? true : false;
  SelectedGroup.value = data;
};
</script>
