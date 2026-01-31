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
          <label for="name">اسم الوظيفة</label>
          <InputTextValid name="name" />
        </div>
        <div class="flex flex-row gap-3 items-center w-full">
          <div class="flex flex-col gap-1 w-full">
            <label for="jobType">نوع الوظيفة</label>
            <Dropdown
              :options="jobsStore.jobTypes"
              optionLabel="name"
              optionValue="id"
              v-model="jobType"
              placeholder="نوع الوظيفة"
            />
          </div>
          <div class="flex flex-row gap-2 w-full">
            <label for="isManager">مدير</label>
            <CheckboxValid name="isManager" />
          </div>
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
import CheckboxValid from "@/components/validationFields/CheckboxValid.vue";
import TextareaValid from "@/components/validationFields/TextareaValid.vue";
import InputTextValid from "@/components/validationFields/InputTextValid.vue";
import Dialog from "primevue/dialog";
import Dropdown from "primevue/dropdown";
import Button from "primevue/button";
import { validateName, validateNumber, validateBoolean } from "@/utils/validations";
import { UseJobsStore } from "@/projects/hr_cycles/stores/jobsStore.js";

const visible = defineModel(false);
const jobsStore = UseJobsStore();

const props = defineProps({
  editData: Object,
});

const schema = yup.object().shape({
  name: validateName(),
  jobTypeId: validateNumber(),
  isManager: validateBoolean(),
});
const { handleSubmit, defineField, setValues } = useForm({
  validationSchema: schema,
});
const [jobType, job] = defineField("jobTypeId");

const onSubmit = handleSubmit(
  (values) => {
    if (props.editData != null) {
      values.id = props.editData.id;
      jobsStore.editJob(values);
    } else {
      jobsStore.addJob(values);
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
      name: props.editData.name,
      jobTypeId: props.editData.jobTypeId,
      isManager: props.editData.isManager,
    });
  }
});
</script>
