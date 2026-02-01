<template>
    <Dialog
        v-model:visible="visible"
        :title="isEdit ? $t('sis.academicLevel.editIteration') : $t('sis.academicLevel.addIteration')"
        :subtitle="isEdit ? $t('sis.academicLevel.editIterationSubtitle') : $t('sis.academicLevel.addIterationSubtitle')"
        icon="GraduationCap"
    >
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="name" class="required">{{ $t("sis.academicLevel.iterationName") }}</label>
                <InputTextValid name="name" />
            </div>

            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="startDate" class="required">{{ $t("sis.academicLevel.startDate") }}</label>
                    <DatePickerValid name="startDate" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="endDate" class="required">{{ $t("sis.academicLevel.endDate") }}</label>
                    <DatePickerValid name="endDate" />
                </div>
            </div>

            <div class="flex flex-col gap-1 w-full">
                <label for="sortOrder">{{ $t("sis.academicLevel.sortOrder") }}</label>
                <InputTextValid name="sortOrder" type="number" />
            </div>

            <div class="flex flex-row items-center justify-center gap-3 w-full">
                <Button @click="onSubmit()" class="w-full max-w-40">{{
                    isEdit ? $t("edit") : $t("add")
                }}</Button>
                <SecondaryButton
                    @click="visible = false"
                    class="w-full max-w-40"
                    >{{ $t("cancel") }}</SecondaryButton
                >
            </div>
        </div>
    </Dialog>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { useForm } from "vee-validate";
import { useAcademicLevelStore } from "../../stores/academicLevelStore";
import { useAcademicYearStore } from "../../stores/academicYearStore";
import * as yup from "yup";
import { validateName } from "@/utilities/validations";

const academicLevelStore = useAcademicLevelStore();
const academicYearStore = useAcademicYearStore();
const { t } = useI18n();

const visible = defineModel("visible");
const editData = defineModel("editData", { default: null });
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    name: validateName(),
    startDate: yup.date().required(),
    endDate: yup.date().required().min(yup.ref('startDate'), t('sis.academicLevel.endDateAfterStart')),
    sortOrder: yup.number().nullable().transform((value, originalValue) => 
        originalValue === '' ? null : value
    ),
});

const currentAcademicYearId = ref(null);

const { handleSubmit, resetForm, setValues } = useForm({
    validationSchema: schema,
    initialValues: {
        name: "",
        startDate: null,
        endDate: null,
        sortOrder: 0,
    },
});

const onSubmit = handleSubmit(
    async (values) => {
        if (!academicLevelStore.selectedLevel) {
            console.error("No level selected");
            return;
        }

        // Helper function to convert Date to DateOnly format (YYYY-MM-DD)
        const toDateOnly = (date) => {
            if (!date) return null;
            const d = new Date(date);
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };

        if (!currentAcademicYearId.value) {
            console.error("No current academic year found");
            return;
        }

        const payload = {
            name: values.name,
            startDate: toDateOnly(values.startDate),
            endDate: toDateOnly(values.endDate),
            sortOrder: values.sortOrder ?? 0,
            academicLevelId: parseInt(academicLevelStore.selectedLevel.key, 10),
            academicYearId: currentAcademicYearId.value,
        };

        try {
            if (isEdit.value && editData.value) {
                payload.id = editData.value.id;
                await academicLevelStore.updateIteration(payload);
            } else {
                await academicLevelStore.createIteration(payload);
            }
            visible.value = false;
            editData.value = null;
            resetForm({
                values: {
                    name: "",
                    startDate: null,
                    endDate: null,
                    sortOrder: 0,
                },
            });
        } catch (error) {
            console.error("Error saving iteration:", error);
        }
    },
    (errors) => {
        console.log(errors);
    }
);

// Helper function to convert DateOnly string to Date object
const fromDateOnly = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString);
};

watch(visible, async (newValue) => {
    if (newValue) {
        if (isEdit.value && editData.value) {
            // Edit mode - populate form with existing data
            try {
                const currentAcademicYear = await academicYearStore.getCurrentAcademicYear(1);
                if (currentAcademicYear && currentAcademicYear.id) {
                    currentAcademicYearId.value = currentAcademicYear.id;
                }
            } catch (error) {
                console.error("Error fetching current academic year:", error);
            }
            
            setValues({
                name: editData.value.name || "",
                startDate: fromDateOnly(editData.value.startDate),
                endDate: fromDateOnly(editData.value.endDate),
                sortOrder: editData.value.sortOrder ?? 0,
            });
        } else {
            // Create mode - fetch current academic year and reset form
            try {
                const currentAcademicYear = await academicYearStore.getCurrentAcademicYear(1);
                if (currentAcademicYear && currentAcademicYear.id) {
                    currentAcademicYearId.value = currentAcademicYear.id;
                } else {
                    console.error("No current academic year found");
                    currentAcademicYearId.value = null;
                }
            } catch (error) {
                console.error("Error fetching current academic year:", error);
                currentAcademicYearId.value = null;
            }
            
            // Reset form when dialog opens
            resetForm({
                values: {
                    name: "",
                    startDate: null,
                    endDate: null,
                    sortOrder: 0,
                },
            });
        }
    } else {
        // Dialog closed - clear edit data
        editData.value = null;
    }
});
</script>

