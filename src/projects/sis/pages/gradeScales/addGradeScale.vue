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
                <label for="academicYearId">{{ t("sis.gradeScale.academicYear") }}</label>
                <SelectValid
                    name="academicYearId"
                    :options="gradeScaleStore.academicYears"
                    optionLabel="title"
                    optionValue="id"
                    :placeholder="t('sis.gradeScale.selectAcademicYear')"
                />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="title">{{ t("name") }}</label>
                <InputTextValid name="title" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="description">{{ t("description") }}</label>
                <TextareaValid name="description" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="type">{{ t("sis.gradeScale.type") }}</label>
                <SelectButtonValid
                    name="type"
                    :options="gradingTypeOptions"
                    :allowEmpty="false"
                    class="border border-surface-300 dark:border-surface-700 rounded-xl"
                />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="maxValue">{{ t("sis.gradeScale.maxValue") }}</label>
                <InputTextValid name="maxValue" type="number" />
            </div>

            <div class="flex flex-row gap-2 w-full items-center">
                <CheckboxValid name="isDefault" />
                <label for="isDefault">{{ t("sis.gradeScale.isDefault") }}</label>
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
import { getGradingTypeOptions, GradingType } from "../../enums";
import * as yup from "yup";
import TextareaValid from "@/components/validationFields/TextareaValid.vue";

const gradeScaleStore = useGradeScaleStore();
const { t } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const gradingTypeOptions = getGradingTypeOptions();

const schema = yup.object().shape({
    title: yup.string().required().min(1).max(100),
    description: yup.string().nullable(),
    type: yup.number().required(),
    maxValue: yup.number().required().min(0),
    isDefault: yup.boolean(),
    academicYearId: yup.number().required(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        isDefault: false,
        type: GradingType.GPA,
        maxValue: 0,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            title: values.title,
            description: values.description || null,
            type: values.type,
            maxValue: Number(values.maxValue),
            isDefault: values.isDefault,
            universityId: 2,
            academicYearId: values.academicYearId,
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

watch(visible, (newVisible) => {
    if (newVisible && isEdit.value) {
        setValues({
            title: editData.value.title,
            description: editData.value.description,
            type: editData.value.type,
            maxValue: editData.value.maxValue,
            isDefault: editData.value.isDefault,
            academicYearId: editData.value.academicYearId,
        });
    } else if (newVisible) {
        resetForm();
    } else if (!newVisible) {
            editData.value = null;
        }
    },
);
</script>
