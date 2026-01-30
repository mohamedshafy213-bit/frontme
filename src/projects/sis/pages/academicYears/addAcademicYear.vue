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
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="title" class="required">{{ t("sis.academicYear.title") }}</label>
                    <InputTextValid name="title" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="shortName" class="required">{{ t("sis.academicYear.shortName") }}</label>
                    <InputTextValid name="shortName" />
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="startDate" class="required">{{ t("sis.academicYear.startDate") }}</label>
                    <DatePickerValid name="startDate" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="endDate" class="required">{{ t("sis.academicYear.endDate") }}</label>
                    <DatePickerValid name="endDate" />
                </div>
            </div>

            <div class="flex flex-row gap-3 w-full items-center p-3 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700">
                <CheckboxValid name="isCurrent" />
                <div class="flex flex-col">
                    <label for="isCurrent" class="font-medium">{{ t("sis.academicYear.isCurrent") }}</label>
                    <span class="text-xs text-surface-500">{{ t("sis.academicYear.isCurrentHint") }}</span>
                </div>
            </div>
            <!-- Warning message when isCurrent is checked -->
            <div
                v-if="isCurrentValue"
                class="flex items-start max-w-md gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg"
            >
                <TriangleAlert class="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <span class="text-sm text-amber-700 dark:text-amber-300">
                    {{ t("sis.academicYear.isCurrentWarning") }}
                </span>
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
import { useForm, useFieldValue } from "vee-validate";
import { useAcademicYearStore } from "../../stores/academicYearStore";
import * as yup from "yup";

const academicYearStore = useAcademicYearStore();
const { t } = useI18n();

const visible = defineModel("addAcademicYearDialogVisible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    title: yup.string().required().min(1).max(100),
    shortName: yup.string().required().min(1).max(20),
    startDate: yup.date().required(),
    endDate: yup.date().required().min(yup.ref('startDate'), t('sis.academicYear.endDateAfterStart')),
    isCurrent: yup.boolean(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        isCurrent: false,
    },
});
const isCurrentValue = useFieldValue("isCurrent");

const onSubmit = handleSubmit(
    (values) => {
        // Helper function to convert Date to DateOnly format (YYYY-MM-DD)
        const toDateOnly = (date) => {
            if (!date) return null;
            const d = new Date(date);
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };

        const payload = {
            title: values.title,
            shortName: values.shortName,
            startDate: toDateOnly(values.startDate),
            endDate: toDateOnly(values.endDate),
            isCurrent: values.isCurrent ?? false,
            universityId: 1,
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

watch(visible, (newValue) => {
    if (newValue && isEdit.value) {
        setValues({
            title: editData.value.title,
            shortName: editData.value.shortName,
            startDate: editData.value.startDate ? new Date(editData.value.startDate) : null,
            endDate: editData.value.endDate ? new Date(editData.value.endDate) : null,
            isCurrent: editData.value.isCurrent,
        });
    } else if (newValue) {
        resetForm({
            values: {
                title: "",
                shortName: "",
                startDate: null,
                endDate: null,
                isCurrent: false,
            },
        });
    } else {
        editData.value = null;
    }
});
</script>
