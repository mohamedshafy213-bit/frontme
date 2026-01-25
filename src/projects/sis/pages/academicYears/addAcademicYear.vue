<template>
    <Dialog
        v-model:visible="visible"
        :title="
            isEdit
                ? t('sis.academicYear.editAcademicYear')
                : t('sis.academicYear.addAcademicYear')
        "
        :subtitle="
            isEdit
                ? t('sis.academicYear.editAcademicYearSubtitle')
                : t('sis.academicYear.addAcademicYearSubtitle')
        "
        icon="CalendarCog"
    >
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="universityId">{{ t("sis.academicYear.university") }}</label>
                <SelectValid
                    name="universityId"
                    :options="academicYearStore.universities"
                    optionLabel="name"
                    optionValue="id"
                    :placeholder="t('sis.academicYear.selectUniversity')"
                />
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="title">{{ t("sis.academicYear.title") }}</label>
                    <InputTextValid name="title" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="shortName">{{ t("sis.academicYear.shortName") }}</label>
                    <InputTextValid name="shortName" />
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="yearNumber">{{ t("sis.academicYear.yearNumber") }}</label>
                    <InputTextValid name="yearNumber" type="number" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="sortOrder">{{ t("sis.academicYear.sortOrder") }}</label>
                    <InputTextValid name="sortOrder" type="number" />
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="startDate">{{ t("sis.academicYear.startDate") }}</label>
                    <DatePickerValid name="startDate" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="endDate">{{ t("sis.academicYear.endDate") }}</label>
                    <DatePickerValid name="endDate" />
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="postStartDate">{{ t("sis.academicYear.postStartDate") }}</label>
                    <DatePickerValid name="postStartDate" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="postEndDate">{{ t("sis.academicYear.postEndDate") }}</label>
                    <DatePickerValid name="postEndDate" />
                </div>
            </div>
            <div class="flex flex-row gap-2 w-full items-center">
                <CheckboxValid name="isCurrent" />
                <label for="isCurrent">{{ t("sis.academicYear.isCurrent") }}</label>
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
import { useAcademicYearStore } from "../../stores/academicYearStore";
import * as yup from "yup";

const academicYearStore = useAcademicYearStore();
const { t } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    universityId: yup.number().required(),
    title: yup.string().required().min(1).max(100),
    shortName: yup.string().required().min(1).max(20),
    yearNumber: yup.number().required().min(0),
    startDate: yup.date().required(),
    endDate: yup.date().required().min(yup.ref('startDate'), t('sis.academicYear.endDateAfterStart')),
    postStartDate: yup.date().nullable(),
    postEndDate: yup.date().nullable(),
    isCurrent: yup.boolean(),
    sortOrder: yup.number().required().min(0),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        isCurrent: false,
        sortOrder: 0,
        yearNumber: new Date().getFullYear(),
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            universityId: values.universityId,
            title: values.title,
            shortName: values.shortName,
            yearNumber: Number(values.yearNumber),
            startDate: values.startDate,
            endDate: values.endDate,
            postStartDate: values.postStartDate || null,
            postEndDate: values.postEndDate || null,
            isCurrent: values.isCurrent,
            sortOrder: Number(values.sortOrder),
        };

        if (editData.value != null) {
            payload.id = editData.value.id;
            academicYearStore.updateAcademicYear(payload);
        } else {
            academicYearStore.createAcademicYear(payload);
        }
        visible.value = false;
    },
    (errors) => {
        console.log(errors);
    }
);

watchEffect(() => {
    if (visible.value && editData.value != null) {
        setValues({
            universityId: editData.value.universityId,
            title: editData.value.title,
            shortName: editData.value.shortName,
            yearNumber: editData.value.yearNumber,
            startDate: editData.value.startDate ? new Date(editData.value.startDate) : null,
            endDate: editData.value.endDate ? new Date(editData.value.endDate) : null,
            postStartDate: editData.value.postStartDate ? new Date(editData.value.postStartDate) : null,
            postEndDate: editData.value.postEndDate ? new Date(editData.value.postEndDate) : null,
            isCurrent: editData.value.isCurrent,
            sortOrder: editData.value.sortOrder,
        });
    } else if (visible.value) {
        resetForm();
    } else {
        editData.value = null;
    }
});
</script>
