<template>
    <Dialog
        v-model:visible="visible"
        :title="$t('sis.academicLevel.addIteration')"
        :subtitle="$t('sis.academicLevel.addIterationSubtitle')"
        icon="GraduationCap"
    >
        <div class="flex flex-col gap-4">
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
                    $t("add")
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

const academicLevelStore = useAcademicLevelStore();
const academicYearStore = useAcademicYearStore();
const { t } = useI18n();

const visible = defineModel("visible");

const schema = yup.object().shape({
    startDate: yup.date().required(),
    endDate: yup.date().required().min(yup.ref('startDate'), t('sis.academicLevel.endDateAfterStart')),
    sortOrder: yup.number().nullable().transform((value, originalValue) => 
        originalValue === '' ? null : value
    ),
});

const currentAcademicYearId = ref(null);

const { handleSubmit, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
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
            startDate: toDateOnly(values.startDate),
            endDate: toDateOnly(values.endDate),
            sortOrder: values.sortOrder ?? 0,
            academicLevelId: parseInt(academicLevelStore.selectedLevel.key, 10),
            academicYearId: currentAcademicYearId.value,
        };

        try {
            await academicLevelStore.createIteration(payload);
            visible.value = false;
            resetForm({
                values: {
                    startDate: null,
                    endDate: null,
                    sortOrder: 0,
                },
            });
        } catch (error) {
            console.error("Error creating iteration:", error);
        }
    },
    (errors) => {
        console.log(errors);
    }
);

watch(visible, async (newValue) => {
    if (newValue) {
        // Fetch current academic year from store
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
                startDate: null,
                endDate: null,
                sortOrder: 0,
            },
        });
    }
});
</script>

