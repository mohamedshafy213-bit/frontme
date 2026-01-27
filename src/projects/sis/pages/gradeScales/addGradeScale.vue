<template>
    <Dialog
        v-model:visible="visible"
        :title="
            isEdit
                ? t('sis.gradeScale.editGradeScale')
                : t('sis.gradeScale.addGradeScale')
        "
        :subtitle="
            isEdit
                ? t('sis.gradeScale.editGradeScaleSubtitle')
                : t('sis.gradeScale.addGradeScaleSubtitle')
        "
        icon="Scale"
    >
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="title">{{ t("sis.gradeScale.title") }}</label>
                <InputTextValid name="title" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="universityId">{{ t("sis.gradeScale.university") }}</label>
                <SelectValid
                    name="universityId"
                    :options="gradeScaleStore.universities"
                    optionLabel="name"
                    optionValue="id"
                    :placeholder="t('sis.gradeScale.selectUniversity')"
                />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="academicYearId">{{ t("sis.gradeScale.academicYear") }}</label>
                <SelectValid
                    name="academicYearId"
                    :options="gradeScaleStore.academicYears"
                    optionLabel="name"
                    optionValue="id"
                    :placeholder="t('sis.gradeScale.selectAcademicYear')"
                />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="gpScale">{{ t("sis.gradeScale.gpScale") }}</label>
                <InputTextValid name="gpScale" type="number" step="0.1" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="description">{{ t("description") }}</label>
                <TextareaValid name="description" />
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-row gap-2 w-full items-center">
                    <CheckboxValid name="isDefault" />
                    <label for="isDefault">{{ t("sis.gradeScale.isDefault") }}</label>
                </div>
                <div class="flex flex-row gap-2 w-full items-center">
                    <CheckboxValid name="isActive" />
                    <label for="isActive">{{ t("sis.gradeScale.isActive") }}</label>
                </div>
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
import { useGradeScaleStore } from "../../stores/gradeScaleStore";
import * as yup from "yup";
import TextareaValid from "@/components/validationFields/TextareaValid.vue";

const gradeScaleStore = useGradeScaleStore();
const { t } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    title: yup.string().required().min(1).max(100),
    universityId: yup.number().required(),
    academicYearId: yup.number().required(),
    gpScale: yup.number().required().min(0),
    description: yup.string().nullable(),
    isDefault: yup.boolean(),
    isActive: yup.boolean(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        isDefault: false,
        isActive: true,
        gpScale: 4.0,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            title: values.title,
            universityId: values.universityId,
            academicYearId: values.academicYearId,
            gpScale: Number(values.gpScale),
            description: values.description || null,
            isDefault: values.isDefault,
            isActive: values.isActive,
        };

        if (editData.value != null) {
            payload.id = editData.value.id;
            gradeScaleStore.updateGradeScale(payload);
        } else {
            gradeScaleStore.createGradeScale(payload);
        }
        visible.value = false;
    },
    (errors) => {
        console.log(errors);
    }
);

watch([visible, editData], ([newVisible, newEditData], [oldVisible, oldEditData]) => {
    console.log('visible:', newVisible);
    console.log('editData:', newEditData);
    
    if (newVisible && newEditData != null) {
        setValues({
            title: newEditData.title,
            universityId: newEditData.universityId,
            academicYearId: newEditData.academicYearId,
            gpScale: newEditData.gpScale,
            description: newEditData.description,
            isDefault: newEditData.isDefault,
            isActive: newEditData.isActive,
        });
    } else if (newVisible && newEditData == null) {
        resetForm();
    } else if (!newVisible) {
        editData.value = null;
    }
});
</script>
