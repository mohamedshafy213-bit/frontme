<template>
  <Dialog v-model:visible="visible" :style="{ width: '55rem' }">
    <template #header>
      <span v-if="props.editData===null" class="text-2xl font-semibold">اضافة متطلب</span>
      <div v-else>
        <span class="text-2xl font-semibold">تعديل متطلب </span>
        <span class="text-2xl font-bold text-yellow-300">{{ props.editData.requirmentName }}</span>
      </div>
    </template>
    <div class="flex flex-col gap-4 w-full p-3">
      <div class="flex flex-col gap-3">
        <div class="flex flex-col gap-1 w-full">
          <label for="requirmentName">اسم المتطلب</label>
          <InputTextValid name="requirmentName" />
        </div>
        <div class="flex flex-col gap-1 w-full">
          <label for="coloumnName">اسم العمود</label>
          <InputTextValid name="coloumnName" />
        </div>
        <div class="flex flex-row gap-2 w-full">
          <label for="requireDropdown">يتطلب قائمة</label>
          <CheckboxValid name="requireDropdown" />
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
import CheckboxValid from "@/components/validationFields/CheckboxValid.vue";
import InputTextValid from "@/components/validationFields/InputTextValid.vue";
import { validateName, validateBoolean } from "@/utilities/validations";
import { UseRequirementsStore } from "@/projects/hr_cycles/stores/requirementsStore.js";

const visible = defineModel(false);
const requirementsStore = UseRequirementsStore();

const props = defineProps({
  editData: Object,
});

const schema = yup.object().shape({
  requirmentName: validateName(),
  coloumnName: validateName(),
  requireDropdown: validateBoolean(),
});

const { handleSubmit, setValues } = useForm({
  validationSchema: schema,
});

const onSubmit = handleSubmit(
  (values) => {
    if (props.editData != null) {
      values.id = props.editData.id;
      requirementsStore.editRequirement(values);
    } else {
      requirementsStore.addRequirement(values);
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
      requirmentName: props.editData.requirmentName,
      coloumnName: props.editData.coloumnName,
      requireDropdown: props.editData.requireDropdown,
    });
  }
});
</script> 
