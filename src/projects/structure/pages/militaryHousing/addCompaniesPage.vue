<template>
  <Dialog
    v-model:visible="visible"
    :title="isEdit ? t('militaryHousing.editCompany') : t('militaryHousing.addCompany')"
    :subtitle="isEdit ? t('militaryHousing.editCompanySubtitle') : t('militaryHousing.addCompanySubtitle')"
    icon="Building2"
    >
    <div class="flex flex-col gap-4">
      <div class="flex flex-col gap-1 w-full">
        <label>{{ t("militaryHousing.companyCode") }}</label>
        <InputTextValid name="code" :disabled="isEdit"/>
      </div>
      <div class="flex flex-col gap-1 w-full">
        <label class="required">{{ t("militaryHousing.companyName") }} (AR)</label>
        <InputTextValid name="nameAr" />
      </div>

      <div class="flex flex-col gap-1 w-full">
        <label>{{ t("militaryHousing.companyName") }} (EN)</label>
        <InputTextValid name="nameEn" />
      </div>


      <div class="flex flex-col gap-1 w-full">
        <label>{{ t("militaryHousing.companyDescription") }}</label>
        <TextareaValid name="description" />
      </div>

      <div class="flex flex-row gap-2 w-full items-center">
        <CheckboxValid name="isActive" />
        <label>{{ t("militaryHousing.isActive") }}</label>
      </div>

      <div class="flex flex-row items-center justify-center gap-3 w-full">
        <Button @click="onSubmit()" class="w-full max-w-40">
          {{ isEdit ? t("militaryHousing.edit") : t("militaryHousing.add") }}
        </Button>
        <SecondaryButton @click="visible = false" class="w-full max-w-40">
          {{ t("militaryHousing.cancel") }}
        </SecondaryButton>
      </div>
    </div>
  </Dialog>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import * as yup from "yup";
import TextareaValid from "@/components/validationFields/TextareaValid.vue";
import { useMilitaryHousingStore } from "@/projects/structure/stores/militaryHousing";
import { ref, computed, watch, onMounted, onUnmounted } from "vue";

const { t } = useI18n();
const store = useMilitaryHousingStore();

const props = defineProps({
  battalionId: { type: Number, required: true },
});

const emit = defineEmits(["saved"]);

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
const battalionIdNum = computed(() => {
  const v = props.battalionId;
  return v == null ? null : Number(v);
});

const onSubmit = handleSubmit(
  async (values) => {
    if (!battalionIdNum.value) {
    console.error("Missing battalionId - cannot create/update company");
    return;
  }

    const payload = {
      id: isEdit.value ? editData.value.id : undefined,
      isActive: values.isActive,
      code: values.code || null,
      nameAr: values.nameAr,
      nameEn: values.nameEn || null,
      description: values.description || null,
      battalionId: battalionIdNum.value,
      ...(isEdit.value ? { id: editData.value.id } : { universityId: 2 }),
    };

    if (isEdit.value) {
      payload.id = editData.value.id;
      await store.updateCompany(payload);
    } else {
      await store.createCompany(payload);
    }

    emit("saved", props.battalionId);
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
