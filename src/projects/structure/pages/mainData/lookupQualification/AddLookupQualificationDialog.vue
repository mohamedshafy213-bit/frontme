<template>
  <Dialog
    v-model:visible="visible"
    :title="
      isEdit
        ? t('structure.lookupQualification.editLookupQualification')
        : t('structure.lookupQualification.addLookupQualification')
    "
    :subtitle="
      isEdit
        ? t('structure.lookupQualification.editLookupQualificationSubtitle')
        : t('structure.lookupQualification.addLookupQualificationSubtitle')
    "
    icon="Award"
  >
    <div class="flex flex-col gap-4">
      <!-- Form Fields -->
      <div class="grid grid-cols-2 gap-4">
        <div class="flex flex-col gap-1 w-full">
          <label for="code" class="required">{{
            t("structure.lookupQualification.code")
          }}</label>
          <InputTextValid name="code" />
        </div>
        <div class="flex flex-col gap-1 w-full">
          <label for="sortOrder">{{ t("structure.lookupQualification.sortOrder") }}</label>
          <InputTextValid name="sortOrder" type="number" />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div class="flex flex-col gap-1 w-full">
          <label for="nameAr" class="required">{{
            t("structure.lookupQualification.nameAr")
          }}</label>
          <InputTextValid name="nameAr" />
        </div>
        <div class="flex flex-col gap-1 w-full">
          <label for="nameEn" class="required">{{
            t("structure.lookupQualification.nameEn")
          }}</label>
          <InputTextValid name="nameEn" />
        </div>
      </div>

      <!-- isActive checkbox (only in edit mode) -->
      <div v-if="isEdit" class="flex flex-row gap-2 w-full items-center">
        <CheckboxValid name="isActive" />
        <label for="isActive">{{ t("structure.lookupQualification.isActive") }}</label>
      </div>

      <!-- Action Buttons -->
      <div class="flex flex-row items-center justify-center gap-3 w-full">
        <Button @click="onSubmit()" class="w-full max-w-40">
          {{ isEdit ? t("edit") : t("add") }}
        </Button>
        <SecondaryButton @click="visible = false" class="w-full max-w-40">
          {{ t("cancel") }}
        </SecondaryButton>
      </div>
    </div>
  </Dialog>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { useLookupQualificationStore } from "@/projects/structure/stores/useLookupQualificationStore";
import * as yup from "yup";

const lookupQualificationStore = useLookupQualificationStore();
const { t } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

// Define validation schema based on API fields
const schema = yup.object().shape({
    code: yup.string().required().max(30),
    nameAr: yup.string().required().max(100),
    nameEn: yup.string().required().max(100),
    sortOrder: yup.number().nullable().min(0),
    isActive: yup.boolean().nullable(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        code: "",
        nameAr: "",
        nameEn: "",
        sortOrder: 0,
        isActive: true,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            code: values.code,
            nameAr: values.nameAr,
            nameEn: values.nameEn,
            sortOrder: values.sortOrder ? Number(values.sortOrder) : 0,
            isActive: values.isActive ?? true,
        };

        if (editData.value != null) {
            payload.id = editData.value.id;
            lookupQualificationStore.updateLookupQualification(payload);
        } else {
            lookupQualificationStore.createLookupQualification(payload);
        }
        visible.value = false;
    },
    (errors) => {
        console.log(errors);
    }
);

// Watch for dialog visibility changes
watch(visible, (newValue) => {
    if (newValue && isEdit.value) {
        // Populate form with edit data
        setValues({
            code: editData.value.code,
            nameAr: editData.value.nameAr,
            nameEn: editData.value.nameEn,
            sortOrder: editData.value.sortOrder,
            isActive: editData.value.isActive,
        });
    } else if (newValue) {
        // Reset form for new entry
        resetForm();
    } else {
        // Clear edit data when closing
        editData.value = null;
    }
});
</script>
