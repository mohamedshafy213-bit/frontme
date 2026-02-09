<template>
  <Dialog
    v-model:visible="visible"
    :title="isEdit ? t('structure.militaryHousing.editBattalion') : t('structure.militaryHousing.addBattalion')"
    :subtitle="isEdit ? t('structure.militaryHousing.editBattalionSubtitle') : t('structure.militaryHousing.addBattalionSubtitle')"
    icon="Shield"
  >
    <div class="flex flex-col gap-4">
      <div class="flex flex-col gap-1 w-full">
        <label>{{ t("structure.militaryHousing.battalionCode") }}</label>
        <InputTextValid name="code" :disabled="isEdit" />
      </div>
      <div class="flex flex-col gap-1 w-full">
        <label class="required">{{ t("structure.militaryHousing.battalionName") }} (AR)</label>
        <InputTextValid name="nameAr" />
      </div>

      <div class="flex flex-col gap-1 w-full">
        <label>{{ t("structure.militaryHousing.battalionName") }} (EN)</label>
        <InputTextValid name="nameEn" />
      </div>


      <div class="flex flex-col gap-1 w-full">
        <label>{{ t("structure.militaryHousing.battalionDescription") }}</label>
        <TextareaValid name="description" />
      </div>

      <div class="flex flex-row gap-2 w-full items-center">
        <CheckboxValid name="isActive" />
        <label>{{ t("structure.militaryHousing.isActive") }}</label>
      </div>

      <div class="flex flex-row items-center justify-center gap-3 w-full">
        <Button @click="onSubmit()" class="w-full max-w-40">
          {{ isEdit ? t("structure.militaryHousing.edit") : t("structure.militaryHousing.add") }}
        </Button>
        <SecondaryButton @click="visible = false" class="w-full max-w-40">
          {{ t("structure.militaryHousing.cancel") }}
        </SecondaryButton>
      </div>
    </div>
  </Dialog>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import { useI18n } from "vue-i18n";
import * as yup from "yup";
import TextareaValid from "@/components/validationFields/TextareaValid.vue";
import { useMilitaryHousingStore } from "@/projects/structure/stores/militaryHousing";

const { t } = useI18n();
const store = useMilitaryHousingStore();

const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
  nameAr: yup.string().required().min(1).max(150),
  nameEn: yup.string().nullable().max(150),
  code: yup.string().nullable().max(50),
  description: yup.string().nullable().max(500),
  isActive: yup.boolean(),
});

const { handleSubmit, setValues, resetForm } = useForm({
  validationSchema: schema,
  initialValues: {
    isActive: true,
  },
});

const onSubmit = handleSubmit(
  async (values) => {
    const payload = {
      code: values.code || null,
      nameAr: values.nameAr,
      nameEn: values.nameEn || null,
      description: values.description || null,
      isActive: values.isActive,
      ...(isEdit.value ? { id: editData.value.id } : { universityId: 2 }),
    };

    if (isEdit.value) {
      payload.id = editData.value.id;
      await store.updateBattalion(payload);
    } else {
      await store.createBattalion(payload);
    }

    visible.value = false;
  },
  (errors) => console.log(errors)
);

watch(visible, (newVisible) => {
  if (newVisible && isEdit.value) {
    setValues({
      nameAr: editData.value.nameAr,
      nameEn: editData.value.nameEn,
      code: editData.value.code,
      description: editData.value.description,
      isActive: editData.value.isActive,
    });
  } else if (newVisible) {
    resetForm();
  } else {
    editData.value = null;
  }
});
</script>
