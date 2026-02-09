<template>
    <div class="flex-1 overflow-y-auto h-full">
        <LoadingSection v-if="academicLevelStore.semestersLoading" />
        <div
            v-else-if="academicLevelStore.semesters.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
        >
            <div class="flex flex-col gap-4 items-center">
                <Calendar class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.academicLevel.noSemesters") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.academicLevel.noSemestersDescription") }}
                </p>
            </div>
        </div>
        <DataTable
            v-else
            class="w-full h-full"
            :value="sortedSemesters"
        >
            <Column field="title" :header="$t('name')"></Column>
            <Column
                field="startDate"
                :header="$t('sis.academicLevel.startDate')"
            >
                <template #body="{ data }">
                    {{ data.startDate ? data.startDate : "-" }}
                </template>
            </Column>
            <Column field="endDate" :header="$t('sis.academicLevel.endDate')">
                <template #body="{ data }">
                    {{ data.endDate ? data.endDate : "-" }}
                </template>
            </Column>
            <Column :header="$t('actions')" headerClass="w-34" bodyClass="w-34 !p-0 !px-3">
                <template #body="{ data }">
                    <Button
                        @click="openCourseSemesterSelection(data.id)"
                        v-tooltip.top="$t('sis.academicLevel.viewSemesterCourses')"
                        class="bg-transparent !rounded-full w-9 h-9 !p-1 border-none hover:!bg-orange-500/10 hover:dark:!bg-orange-500/20"
                    >
                        <Layers2 class="w-4 h-4 !text-orange-500" />
                    </Button>
                    <EditButton @click="openEditDialog(data)" />
                    <DeleteButtonPrompt
                        :itemType="$t('sis.academicLevel.semester')"
                        :itemName="data.title"
                        :confirm="() => academicLevelStore.deleteSemester(data.id, props.iteration.id)"
                    />
                </template>
            </Column>
        </DataTable>

        <!-- Add/Edit Semester Dialog -->
        <Dialog
            v-model:visible="visible"
            :title="isEditMode ? $t('sis.academicLevel.editSemester') : $t('sis.academicLevel.addSemester')"
            :subtitle="isEditMode ? $t('sis.academicLevel.editSemesterSubtitle') : $t('sis.academicLevel.addSemesterSubtitle')"
            icon="CalendarPlus2"
        >
            <div class="flex flex-col gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="title" class="required">{{ $t("name") }}</label>
                    <InputTextValid name="title" />
                </div>
                <div class="grid grid-cols-2 gap-4">
                    <div class="flex flex-col gap-1 w-full">
                        <label for="startDate" class="required">{{ $t("sis.academicLevel.startDate") }}</label>
                        <DatePickerValid 
                            name="startDate" 
                            :minDate="iterationMinDate"
                            :maxDate="iterationMaxDate"
                        />
                    </div>
                    <div class="flex flex-col gap-1 w-full">
                        <label for="endDate" class="required">{{ $t("sis.academicLevel.endDate") }}</label>
                        <DatePickerValid 
                            name="endDate" 
                            :minDate="iterationMinDate"
                            :maxDate="iterationMaxDate"
                        />
                    </div>
                </div>

                <div class="flex flex-row items-center justify-center gap-3 w-full">
                    <Button @click="onSubmit()" class="w-full max-w-40">{{
                        isEditMode ? $t("update") : $t("add")
                    }}</Button>
                    <SecondaryButton
                        @click="closeDialog"
                        class="w-full max-w-40"
                        >{{ $t("cancel") }}</SecondaryButton
                    >
                </div>
            </div>
        </Dialog>
        <CourseSemesterSelection
            v-model:visible="courseSemesterSelectionVisible"
            :iteration-id="props.iteration.id"
            :semester-id="selectedSemesterId"
        />
    </div>
</template>

<script setup>
import { useAcademicLevelStore } from "@/projects/sis/stores/academicLevelStore";
import { useForm } from "vee-validate";
import * as yup from "yup";
import CourseSemesterSelection from "./components/courseSemesterSelection.vue";

const props = defineProps({
    iteration: {
        type: Object,
        required: true,
    },
    visible: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(["update:visible"]);

const academicLevelStore = useAcademicLevelStore();
const { t } = useI18n();
const courseSemesterSelectionVisible = ref(false);
const selectedSemesterId = ref(null);

const visible = computed({
    get: () => props.visible,
    set: (value) => emit("update:visible", value),
});

const isEditMode = ref(false);
const editingSemester = ref(null);

// Computed property to sort semesters by sortOrder
const sortedSemesters = computed(() => {
    return academicLevelStore.semesters.sort((a, b) => {
        const orderA = a.sortOrder ?? 0;
        const orderB = b.sortOrder ?? 0;
        return orderA - orderB;
    });
});

// Helper function to convert DateOnly string to Date object
const fromDateOnly = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString);
};

// Helper function to convert Date to DateOnly format (YYYY-MM-DD)
const toDateOnly = (date) => {
    if (!date) return null;
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Computed properties for iteration date range
const iterationMinDate = computed(() => {
    if (!props.iteration?.startDate) return null;
    return fromDateOnly(props.iteration.startDate);
});

const iterationMaxDate = computed(() => {
    if (!props.iteration?.endDate) return null;
    return fromDateOnly(props.iteration.endDate);
});

// Dynamic schema that validates against iteration date range
const schema = computed(() => {
    let startDateSchema = yup.date().required();
    let endDateSchema = yup.date().required();
    
    // Add min/max validation only if iteration dates are available
    if (iterationMinDate.value) {
        startDateSchema = startDateSchema.min(iterationMinDate.value, t('sis.academicLevel.startDateMustBeWithinIteration'));
        endDateSchema = endDateSchema.min(iterationMinDate.value, t('sis.academicLevel.endDateMustBeWithinIteration'));
    }
    
    if (iterationMaxDate.value) {
        startDateSchema = startDateSchema.max(iterationMaxDate.value, t('sis.academicLevel.startDateMustBeWithinIteration'));
        endDateSchema = endDateSchema.max(iterationMaxDate.value, t('sis.academicLevel.endDateMustBeWithinIteration'));
    }
    
    // End date must be after start date
    endDateSchema = endDateSchema.min(yup.ref('startDate'), t('sis.academicLevel.endDateAfterStart'));
    
    return yup.object().shape({
        title: yup.string().required(),
        startDate: startDateSchema,
        endDate: endDateSchema,
    });
});

const { handleSubmit, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        title: "",
        startDate: null,
        endDate: null,
    },
});

const onSubmit = handleSubmit(
    async (values) => {
        // Get academicYearId and academicLevelId from store
        const academicYearId = academicLevelStore.currentAcademicYear?.id;
        if (!academicYearId) {
            console.error("No current academic year found in store");
            return;
        }

        const academicLevelId = academicLevelStore.selectedLevel?.key;
        if (!academicLevelId) {
            console.error("No academic level selected");
            return;
        }

        // Calculate sortOrder automatically
        let sortOrder = 0;
        if (isEditMode.value && editingSemester.value) {
            // Keep existing sortOrder when editing
            sortOrder = editingSemester.value.sortOrder || 0;
        } else {
            // For new semesters, calculate as max + 1
            const semesters = academicLevelStore.semesters || [];
            if (semesters.length > 0) {
                const maxSortOrder = Math.max(...semesters.map(s => s.sortOrder || 0));
                sortOrder = maxSortOrder + 1;
            } else {
                sortOrder = 0;
            }
        }

        const payload = {
            title: values.title,
            startDate: toDateOnly(values.startDate),
            endDate: toDateOnly(values.endDate),
            sortOrder: sortOrder,
            academicYearId: parseInt(academicYearId, 10),
            academicLevelId: parseInt(academicLevelId, 10),
            academicLevelIterationId: parseInt(props.iteration.id, 10),
        };

        // Add id if editing
        if (isEditMode.value && editingSemester.value) {
            payload.id = editingSemester.value.id;
        }

        try {
            if (isEditMode.value) {
                await academicLevelStore.updateSemester(payload);
            } else {
                await academicLevelStore.createSemester(payload);
            }
            closeDialog();
        } catch (error) {
            console.error(`Error ${isEditMode.value ? 'updating' : 'creating'} semester:`, error);
        }
    },
    (errors) => {
        console.log(errors);
    }
);

const openCourseSemesterSelection = (semesterId) => {
    courseSemesterSelectionVisible.value = true;
    selectedSemesterId.value = semesterId;
};

const openEditDialog = (semester) => {
    isEditMode.value = true;
    editingSemester.value = semester;

    resetForm({
        values: {
            title: semester.title || "",
            startDate: fromDateOnly(semester.startDate),
            endDate: fromDateOnly(semester.endDate),
        },
    });
    
    visible.value = true;
};

const closeDialog = () => {
    visible.value = false;
    isEditMode.value = false;
    editingSemester.value = null;
    resetForm({
        values: {
            title: "",
            startDate: null,
            endDate: null,
        },
    });
};

watch(visible, (newValue) => {
    if (!newValue) {
        // Reset edit mode when dialog closes
        isEditMode.value = false;
        editingSemester.value = null;
    } else if (!isEditMode.value) {
        // Only reset form if not in edit mode (edit mode sets form values in openEditDialog)
        resetForm({
            values: {
                title: "",
                startDate: null,
                endDate: null,
            },
        });
    }
});

// Watch for iteration changes and fetch semesters
watch(
    () => props.iteration?.id,
    (newId) => {
        if (newId) {
            academicLevelStore.getSemesters(newId);
        } else {
            academicLevelStore.semesters = [];
        }
    },
    { immediate: true }
);
</script>

