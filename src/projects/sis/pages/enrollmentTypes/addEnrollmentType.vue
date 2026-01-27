<template>
    <Dialog
        v-model:visible="visible"
        :title="
            isEdit
                ? t('sis.enrollmentType.editEnrollmentType')
                : t('sis.enrollmentType.addEnrollmentType')
        "
        :subtitle="
            isEdit
                ? t('sis.enrollmentType.editEnrollmentTypeSubtitle')
                : t('sis.enrollmentType.addEnrollmentTypeSubtitle')
        "
        icon="ClipboardList"
    >
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="nameAr">{{ t("nameAr") }}</label>
                <InputTextValid name="nameAr" dir="rtl" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="nameEn">{{ t("nameEn") }}</label>
                <InputTextValid name="nameEn" />
            </div>
            <div v-if="isEdit" class="flex flex-row gap-2 w-full items-center">
                <CheckboxValid name="isActive" />
                <label for="isActive">{{ t("isActive") }}</label>
            </div>
            <div class="flex flex-row items-center justify-center gap-3 w-full">
                <Button @click="onSubmit()" class="w-full max-w-40">{{
                    isEdit ? t("edit") : t("add")
                }}</Button>
                <SecondaryButton
                    @click="visible = false"
                    class="w-full max-w-40"
                    >{{ t("cancel") }}</SecondaryButton
                >
            </div>
        </div>
    </Dialog>
</template>
<script setup>
import { useI18n } from "vue-i18n";
import { useEnrollmentTypeStore } from "../../stores/enrollmentTypeStore";
import * as yup from "yup";

const enrollmentTypeStore = useEnrollmentTypeStore();
const { t } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    nameAr: yup.string().required().max(100),
    nameEn: yup.string().required().max(100),
    isActive: yup.boolean().nullable(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        nameAr: "",
        nameEn: "",
        isActive: true,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            nameAr: values.nameAr,
            nameEn: values.nameEn,
        };

        if (editData.value != null) {
            payload.id = editData.value.id;
            payload.isActive = values.isActive;
            enrollmentTypeStore.updateEnrollmentType(payload);
        } else {
            enrollmentTypeStore.createEnrollmentType(payload);
        }
        visible.value = false;
    },
    (errors) => {
        console.log(errors);
    }
);

watch(visible, (newValue) => {
    if (newValue && isEdit.value) {
        setValues({
            nameAr: editData.value.nameAr,
            nameEn: editData.value.nameEn,
            isActive: editData.value.isActive,
        });
    } else if (newValue) {
        resetForm();
    } else {
        editData.value = null;
    }
});
</script>

