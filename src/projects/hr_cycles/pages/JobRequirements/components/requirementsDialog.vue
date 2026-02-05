<template>
  <Dialog v-model:visible="visible" :style="{ width: '55rem' }">
    <template #header>
      <div>
        <span class="text-2xl font-semibold">شروط الوظيفة </span>
        <span class="text-2xl font-bold text-yellow-300">{{ props.job.name }}</span>
      </div>
    </template>
    <div class="flex flex-col gap-4 w-full p-3">
      <div class="flex flex-col gap-3">
        <div class="flex justify-between items-center">
          <span class="text-xl font-bold">الشروط المضافة</span>
          <Button 
            label="اضافة شرط" 
            @click="showAddRequirement = true"
          >
            <template #icon>
              <Plus class="w-4 h-4" />
            </template>
          </Button>
        </div>
        <DataTable :value="jobRequirementsStore.jobRequirements" responsiveLayout="scroll">
          <Column
            field="requirmentName"
            header="اسم الشرط"
            class="text-right font-bold"
          >
            <template #body="{ data }">
              <span>{{
                jobRequirementsStore.requirements.find((x) => x.id == data.requirmentId)?.requirmentName
              }}</span>
            </template>
          </Column>
          <Column
            field="operator"
            header="المعامل"
            class="text-right font-bold"
          >
            <template #body="{ data }">
              <span>{{ getOperatorText(data.operator) }}</span>
            </template>
          </Column>
          <Column
            field="value"
            header="القيمة"
            class="text-right font-bold"
          />
          <Column
            field="weight"
            header="الوزن"
            class="text-right font-bold"
          />
          <Column
            field="isMandatory"
            header="اجباري"
            class="text-right font-bold"
          >
            <template #body="{ data }">
              <CheckCircle v-if="data.isMandatory" class="w-5 h-5 text-green-600" />
            </template>
          </Column>
          <Column
            style="width: 15%"
            class="text-right w-full"
            header=""
          >
            <template #body="{ data }">
              <button
                @click="deleteRequirement(data)"
                class="border border-red-500 w-10 h-10 flex justify-center items-center rounded-lg hover:bg-red-200 duration-300 bg-white"
              >
                <Trash class="w-5 h-5 text-red-500" />
              </button>
            </template>
          </Column>
        </DataTable>
      </div>
    </div>
    <Dialog v-model:visible="showAddRequirement" :style="{ width: '35rem' }">
      <template #header>
        <span class="text-2xl font-semibold">اضافة شرط جديد</span>
      </template>
      <div class="flex flex-col gap-4 w-full p-3">
        <div class="flex flex-col gap-3">
          <div class="flex flex-col gap-1 w-full">
            <label for="requirmentId">الشرط</label>
            <Select
              :options="jobRequirementsStore.requirements"
              optionLabel="requirmentName"
              optionValue="id"
              v-model="newRequirement.requirmentId"
              placeholder="اختر الشرط"
            />
          </div>
          <div class="flex flex-col gap-1 w-full">
            <label for="operator">المعامل</label>
            <Select
              :options="operators"
              optionLabel="label"
              optionValue="value"
              v-model="newRequirement.operator"
              placeholder="اختر المعامل"
            />
          </div>
          <div class="flex flex-col gap-1 w-full">
            <label for="value">القيمة</label>
            <InputNumber v-model="newRequirement.value" />
          </div>
          <div class="flex flex-col gap-1 w-full">
            <label for="weight">الوزن</label>
            <InputNumber v-model="newRequirement.weight" />
          </div>
          <div class="flex flex-row gap-2 w-full">
            <label for="isMandatory">اجباري</label>
            <Checkbox v-model="newRequirement.isMandatory" />
          </div>
        </div>
        <div class="flex flex-row items-center justify-center gap-10 w-full">
          <Button class="w-40 h-10" @click="addNewRequirement">اضافة</Button>
          <Button
            @click="showAddRequirement = false"
            class="w-40 h-10 focus:outline-none focus:outline-offset-0 focus:!ring-[#b8b8b826] hover:!bg-[#B8B8B8] !border-[#B8B8B8] !bg-[#B8B8B8] !text-black"
            >إلغاء</Button
          >
        </div>
      </div>
    </Dialog>
  </Dialog>
</template>

<script setup>
import { UseJobRequirementsStore } from "@/projects/hr_cycles/stores/jobRequirementsStore.js";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import Column from "primevue/column";
import InputNumber from "primevue/inputnumber";
import Checkbox from "primevue/checkbox";

const visible = defineModel(false);
const jobRequirementsStore = UseJobRequirementsStore();
const showAddRequirement = ref(false);

const props = defineProps({
  job: Object,
});

const operators = [
  { label: "يساوي", value: 1 },
  { label: "أكبر من", value: 2 },
  { label: "أصغر من", value: 3 },
  { label: "بين", value: 4 },
];

const newRequirement = ref({
  jobId: props.job.id,
  requirmentId: null,
  operator: null,
  value: null,
  weight: null,
  isMandatory: false,
});

const getOperatorText = (operator) => {
  return operators.find(op => op.value === operator)?.label || '';
};

const addNewRequirement = () => {
  jobRequirementsStore.addJobRequirement(newRequirement.value);
  showAddRequirement.value = false;
  newRequirement.value = {
    jobId: props.job.id,
    requirmentId: null,
    operator: null,
    value: null,
    weight: null,
    isMandatory: false,
  };
};

const deleteRequirement = (requirement) => {
  jobRequirementsStore.deleteJobRequirement(requirement.id);
};

onMounted(() => {
  jobRequirementsStore.getAllRequirements();
});
</script> 
