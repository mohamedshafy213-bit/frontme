<template>
  <Dialog v-model:visible="visible" :style="{ width: '55rem' }">
    <template #header>
      <span v-if="props.editData===null" class="text-2xl font-semibold">اضافة وظيفه</span>
      <div v-else>
        <span  class="text-2xl font-semibold">تعديل وظيفه </span>
        <span  class="text-2xl font-bold text-yellow-300">{{ props.editData.name }}</span>
      </div>
    </template>
    <div class="flex flex-col gap-4 w-full p-3">
      <div class="flex flex-col gap-3">
        <div class="flex flex-col gap-1 w-full">
          <label for="description">الوصف</label>
          <TextareaValid name="description" />
        </div>
        <div class="flex flex-row gap-3 items-center w-full">
          <div class="flex flex-col gap-1 w-full">
            <label for="jobId">الوظيفة</label>
            <Dropdown
              :options="hiringJobsStore.jobs"
              optionLabel="name"
              optionValue="id"
              v-model="jobId"
              placeholder="اختر الوظيفة"
            />
            <span class="text-red-500">{{ errors.jobId }}</span>
          </div>
          <div class="flex flex-col gap-1 w-full">
            <label for="deptId">القسم</label>
            <Dropdown
              :options="departments"
              optionLabel="name"
              optionValue="id"
              v-model="deptId"
              placeholder="اختر القسم"
            />
            <span class="text-red-500">{{ errors.deptId }}</span>
          </div>
        </div>
        <div class="flex flex-row gap-3 items-center w-full">
          <div class="flex flex-col gap-1 w-full">
            <label for="hiringNo">عدد الوظائف</label>
            <InputTextValid name="hiringNo" :min="1" :max="255" />
          </div>
          <div class="flex flex-col gap-1 w-full">
            <label for="deadlineDate">تاريخ الانتهاء</label>
            <Calendar v-model="deadlineDate" name="deadlineDate" :showTime="false" dateFormat="yy/mm/dd" />
            <span class="text-red-500">{{ errors.deadlineDate }}</span>
          </div>
        </div>
        <div class="flex flex-col gap-1 w-full">
          <label for="priority">الأولوية</label>
          <Dropdown
            :options="priorityOptions"
            optionLabel="label"
            optionValue="value"
            v-model="priority"
            placeholder="اختر الأولوية"
          />
          <span class="text-red-500">{{ errors.priority }}</span>
        </div>
      </div>
      <div class="flex flex-row items-center justify-center gap-10 w-full">
        <Button class="w-40 h-10" @click="onSubmit()">{{
          props.editData != null ? "تعديل" : "اضافة"
        }}</Button>
        <Button
          @click="visible = false"
          class="w-40 h-10 focus:outline-none focus:outline-offset-0 focus:!ring-[#b8b8b826] hover:!bg-[#B8B8B8] !border-[#B8B8B8] !bg-[#B8B8B8] !text-black"
          >إلغاء</Button
        >
      </div>
    </div>
  </Dialog>
</template>
<script setup>
import * as yup from "yup";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import Dropdown from "primevue/dropdown";
import Calendar from "primevue/calendar";
import TextareaValid from "@/components/validationFields/TextareaValid.vue";
import InputTextValid from "@/components/validationFields/InputTextValid.vue";
import { validateName, validateNumber, validateBoolean } from "@/utils/validations";
import { UseHiringJobsStore } from "@/projects/hr_cycles/stores/HiringJobsStore.js";

const visible = defineModel(false);
const hiringJobsStore = UseHiringJobsStore();

const props = defineProps({
  editData: Object,
});

const departments = ref([
  { id: 1, name: "قسم 1" },
  { id: 2, name: "قسم 2" },
  { id: 3, name: "قسم 3" }
]);

const priorityOptions = ref([
  { value: 1, label: "عالية" },
  { value: 2, label: "متوسطة" },
  { value: 3, label: "منخفضة" }
]);

const schema = yup.object().shape({
  description: validateName(),
  jobId: validateNumber(),
  deptId: validateNumber(),
  hiringNo: validateNumber(),
  deadlineDate: yup.date().nullable(),
  priority: validateNumber(),
});

const { handleSubmit, defineField, setValues, errors } = useForm({
  validationSchema: schema,
});

const [deadlineDate,deadlineDatee] = defineField("deadlineDate");
const [jobId,job] = defineField("jobId");
const [deptId,dept] = defineField("deptId");
const [priority,priorityt] = defineField("priority");

const onSubmit = handleSubmit(
  (values) => {
    if (props.editData != null) {
      values.id = props.editData.id;
      hiringJobsStore.editHiringJob(values);
    } else {
      hiringJobsStore.addHiringJob(values);
    }
    visible.value = false;
  },
  (errors) => {
    console.log(errors);
  }
);

onMounted(() => {
  if (props.editData != null) {
    setValues({
      description: props.editData.description,
      jobId: props.editData.jobId,
      deptId: props.editData.deptId,
      hiringNo: props.editData.hiringNo,
      deadlineDate: props.editData.deadlineDate,
      priority: props.editData.priority,
    });
  }
});
</script>
