<template>
  <div class="w-full h-[75vh] flex flex-col items-center justify-between my-2">
    <DataTable :value="props.isEmployee ? selectedEmployees : selectedJobs" class="w-full" scrollable
      scrollHeight="100%">
      <template #empty>
        <div class="w-full flex flex-col items-center justify-center">
          <!-- <img src="../../../assets/emptyBox.png" alt="Empty" class="w-1/2 h-1/2 mb-4" /> -->
          <p v-if="props.isEmployee" class="text-lg">{{ $t('sec.employees.noEmployeesInGroup') }}</p>
          <p v-else class="text-lg">{{ $t('sec.employees.noJobsInGroup') }}</p>
        </div>
      </template>
      <Column field="id" header="#" style="width: 5%"></Column>
      <Column v-if="props.isEmployee" field="employeeName" :header="$t('sec.employees.jobName')" style="width: 20%"></Column>
      <Column v-if="!props.isEmployee" field="name" :header="$t('sec.employees.job')" style="width: 20%"></Column>
      <!-- <Column field="department" header="القسم" style="width: 20%"></Column> -->
      <Column field="id" header="" style="width: 20%">
        <template #body="{ data, field }">
          <div class="flex flex-row justify-end gap-3">
            <Button severity="danger" class="w-11 h-11 text-2xl" outlined @click="deleteEmployee(data[field])">
              <Trash class="w-5 h-5" />
            </Button>
          </div>
        </template>
      </Column>
    </DataTable>
    <div class="flex flex-row gap-2 mt-4 w-full items-center justify-around">
      <label v-if="props.isEmployee" class="text-lg">{{ $t('sec.employees.employees') }}</label>
      <label v-else class="text-lg">{{ $t('sec.employees.jobs') }}</label>
      <MultiSelect :selectionLimit="100" v-model="selectedSuggestions" :virtualScrollerOptions="{ itemSize: 65 }"
        :options="props.isEmployee ? employees : jobs" filter filterMatchMode="contains"
        :filterFields="[props.isEmployee ? 'employeeName' : 'name', 'id', 'jobName', 'departmentName']"
        :placeholder="props.isEmployee ? $t('sec.employees.selectEmployees') : $t('sec.employees.selectJobs')" multiple :maxSelectedLabels="3"
        display="chip" class="w-full md:w-20rem border-solid border-1 " style="width: 70%; direction: rtl"
        panelStyle="direction: rtl">
        <template #option="slotProps">
          <div class="grid grid-cols-2  gap-1 w-full items-center">
            <div class="col-span-1"><span class="text-black">{{ $t('sec.common.code') }} : </span>{{ slotProps.option.id }}</div>
            <div v-if="props.isEmployee" class="col-span-1"><span class="text-black">{{ $t('sec.employees.employeeName') }} </span>{{
              slotProps.option.employeeName
            }}</div>
            <div v-else class="col-span-1"><span class="text-black">{{ $t('sec.employees.job') }} : </span>{{ slotProps.option.name
              }}</div>
            <div v-if="props.isEmployee" class="col-span-1"><span class="text-black">{{ $t('sec.employees.job') }} : </span>{{
              slotProps.option.jobName }}</div>
            <div v-if="props.isEmployee" class="col-span-1"><span class="text-black">{{ $t('sec.employees.department') }} </span>{{
              slotProps.option.departmentName }}</div>
          </div>
        </template>
        <template #chip="slotProps">
          <div class="p-chip">
            {{ props.isEmployee ? slotProps.value.employeeName : slotProps.value.name }}
          </div>
        </template>
      </MultiSelect>
      <Button class="p-button-success"
        :disabled="props.isEmployee ? selectedSuggestionEmployees.length === 0 : selectedSuggestionJobs.length === 0"
        @click="addData">
        <Plus class="w-5 h-5 text-white" />
      </Button>
    </div>
  </div>
</template>
<script setup>
import { UseGroupsManageStore } from "@/projects/security/stores/GroupsManageStore";
const groupsManageStore = UseGroupsManageStore();
const selectedSuggestionEmployees = ref([]);
const selectedSuggestionJobs = ref([]);
const selectedJobs = ref([]);
const selectedEmployees = ref([]);
const employees = ref(groupsManageStore.GetterAllEmployees);
const jobs = ref(groupsManageStore.GetterAllJobs);

const selectedSuggestions = computed({
  get() {
    return props.isEmployee ? selectedSuggestionEmployees.value : selectedSuggestionJobs.value;
  },
  set(value) {
    if (props.isEmployee) {
      selectedSuggestionEmployees.value = value;
    } else {
      selectedSuggestionJobs.value = value;
    }
  }
});

const props = defineProps({
  isEmployee: Boolean,
  SelectedGroup: Object,
});

const addData = () => {
  let employeeIds = [];
  let jobIds = [];
  if (props.isEmployee) {
    selectedSuggestionEmployees.value.forEach((employee) => {
      employeeIds.push(employee.id);
    });
    jobIds = []
  } else {
    selectedSuggestionJobs.value.forEach((job) => {
      jobIds.push(job.id);
    });
    employeeIds = []
  }
  groupsManageStore.assignJobsEmployeesToGroup({
    jobsIds: jobIds,
    employeeIds: employeeIds,
    groupId: props.SelectedGroup.id,
    forEmployee: props.isEmployee,
  });
  selectedSuggestionEmployees.value.forEach((employee) => {
    selectedEmployees.value.push(employee);
  });
  selectedSuggestionJobs.value.forEach((job) => {
    selectedJobs.value.push(job);
  });
  selectedSuggestionEmployees.value = [];
  selectedSuggestionJobs.value = [];
  filterSelectedData();
};
const deleteEmployee = (id) => {
  groupsManageStore.deleteEmployeeOrJobFromGroup({
    groupId: props.SelectedGroup.id,
    deletedId: id,
    forEmployee: props.isEmployee,
  }).then(() => {
    removeEmployeeOrJob(id);
  });

};
onMounted(() => {
  let jobsIds = props.SelectedGroup.jobs;
  let employeesIds = props.SelectedGroup.employees;
  selectedJobs.value = jobs.value.filter((job) => jobsIds.includes(job.id));
  selectedEmployees.value = employees.value.filter((employee) => employeesIds.includes(employee.id));
  filterSelectedData();
});

const filterSelectedData = () => {
  if (props.isEmployee) {

    employees.value = employees.value.filter(
      (employee) =>
        !selectedEmployees.value.some(
          (selectedEmployee) => selectedEmployee.id === employee.id
        )
    );
  } else {
    jobs.value = jobs.value.filter(
      (job) =>
        !selectedJobs.value.some(
          (selectedJob) => selectedJob.id === job.id
        )
    );
  }
}
const removeEmployeeOrJob = (id) => {
  if (props.isEmployee) {
    const index = selectedEmployees.value.findIndex((emp) => emp.id === id);
    employees.value.push(
      selectedEmployees.value[index],
    );
    selectedEmployees.value.splice(index, 1);
  } else {
    const index = selectedJobs.value.findIndex((job) => job.id === id);
    jobs.value.push(
      selectedJobs.value[index],
    );
    selectedJobs.value.splice(index, 1);
  }
}
</script>
