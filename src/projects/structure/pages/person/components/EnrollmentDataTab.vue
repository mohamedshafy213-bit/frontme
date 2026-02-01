<template>
    <div class="bg-surface-0 dark:bg-surface-900 rounded-xl p-6">
        <!-- Empty State -->
        <div v-if="enrollments.length === 0 && !studentEnrollmentStore.loading"
            class="flex flex-col items-center justify-center py-12 text-center">
            <div class="w-16 h-16 bg-surface-100 dark:bg-surface-800 rounded-full flex items-center justify-center mb-4">
                <GraduationCap class="w-8 h-8 text-surface-400 dark:text-surface-500" />
            </div>
            <h3 class="text-lg font-bold text-surface-900 dark:text-surface-100 mb-2">
                {{ $t("structure.student.noEnrollments") }}
            </h3>
            <p class="text-surface-500 dark:text-surface-400 max-w-sm mx-auto mb-6">
                {{ $t("structure.student.noEnrollmentsDescription") }}
            </p>
            <Button @click="openAddDialog" class="gap-2" :disabled="!props.student?.id">
                <Plus class="w-4 h-4" />
                {{ $t("structure.student.addEnrollment") }}
            </Button>
        </div>

        <!-- Enrollments Table -->
        <div v-else>
            <div class="flex items-center justify-between mb-4">
                <h3 class="text-lg font-bold text-surface-900 dark:text-surface-100">
                    {{ $t("structure.student.enrollments") }}
                </h3>
                <Button @click="openAddDialog" class="gap-2" :disabled="!props.student?.id">
                    <Plus class="w-4 h-4" />
                    {{ $t("structure.student.addEnrollment") }}
                </Button>
            </div>

            <DataTable :value="enrollments" class="w-full" :loading="studentEnrollmentStore.loading">
                <Column field="academicLevelName" :header="$t('structure.student.academicLevel')">
                    <template #body="{ data }">
                        {{ data.academicLevelName || data.academicLevel?.title || '-' }}
                    </template>
                </Column>
                <Column field="academicLevelIterationName" :header="$t('structure.student.academicLevelIteration')">
                    <template #body="{ data }">
                        {{ data.academicLevelIterationName || data.academicLevelIteration?.name || '-' }}
                    </template>
                </Column>
                <Column field="sectionName" :header="$t('structure.student.section')">
                    <template #body="{ data }">
                        {{ data.sectionName || data.section?.name || '-' }}
                    </template>
                </Column>
                <Column field="isCurrent" :header="$t('structure.student.isCurrent')" headerClass="w-32"
                    bodyClass="w-32">
                    <template #body="{ data }">
                        <span v-if="data.isCurrent"
                            class="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full text-xs font-medium">
                            {{ $t("yes") }}
                        </span>
                        <span v-else
                            class="px-2 py-1 bg-surface-100 text-surface-600 dark:bg-surface-800 dark:text-surface-400 rounded-full text-xs font-medium">
                            {{ $t("no") }}
                        </span>
                    </template>
                </Column>
                <Column :header="$t('actions')" headerClass="w-32" bodyClass="w-32 !p-0 !px-3">
                    <template #body="{ data }">
                        <EditButton @click="openEditDialog(data)" />
                        <DeleteButtonPrompt :itemType="$t('structure.student.enrollment')"
                            :itemName="data.academicLevelName || data.academicLevel?.title"
                            :confirm="() => deleteEnrollment(data.id)" />
                    </template>
                </Column>
            </DataTable>
        </div>

        <!-- Add/Edit Dialog -->
        <Dialog v-model:visible="dialogVisible" :header="isEditing ? $t('structure.student.editEnrollment') : $t('structure.student.addEnrollment')"
            :modal="true" class="w-[550px]">
            <div class="flex flex-col gap-4 p-2">
                <!-- Academic Level (1st dropdown - mandatory) -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t("structure.student.academicLevel") }}
                    </label>
                    <Select v-model="formData.academicLevelId" :options="availableAcademicLevels" optionLabel="title"
                        optionValue="id" :placeholder="$t('structure.student.academicLevel')"
                        :invalid="!!formErrors.academicLevelId" :loading="studentEnrollmentStore.levelsLoading"
                        filter @change="onAcademicLevelChange" :disabled="isEditing" />
                    <small v-if="formErrors.academicLevelId" class="text-red-500">
                        {{ formErrors.academicLevelId }}
                    </small>
                </div>

                <!-- Academic Level Iteration (2nd dropdown - mandatory) -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t("structure.student.academicLevelIteration") }}
                    </label>
                    <Select v-model="formData.academicLevelIterationId" :options="iterations" optionLabel="name"
                        optionValue="id" :placeholder="$t('structure.student.academicLevelIteration')"
                        :invalid="!!formErrors.academicLevelIterationId" :loading="studentEnrollmentStore.iterationsLoading"
                        :disabled="!formData.academicLevelId" filter @change="onIterationChange" />
                    <small v-if="formErrors.academicLevelIterationId" class="text-red-500">
                        {{ formErrors.academicLevelIterationId }}
                    </small>
                </div>

                <!-- Section (3rd dropdown - optional) -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("structure.student.section") }}
                    </label>
                    <Select v-model="formData.sectionId" :options="sections" optionLabel="name" optionValue="id"
                        :placeholder="$t('structure.student.section')" :loading="studentEnrollmentStore.sectionsLoading"
                        :disabled="!formData.academicLevelIterationId" filter showClear />
                </div>

                <!-- Is Current -->
                <div class="flex items-center gap-2">
                    <Checkbox v-model="formData.isCurrent" :binary="true" inputId="isCurrent" />
                    <label for="isCurrent" class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("structure.student.isCurrent") }}
                    </label>
                </div>
            </div>

            <template #footer>
                <Button variant="text" @click="closeDialog">
                    {{ $t("cancel") }}
                </Button>
                <Button @click="saveEnrollment">
                    {{ $t("save") }}
                </Button>
            </template>
        </Dialog>
    </div>
</template>

<script setup>
import { useStudentEnrollmentStore } from "@/projects/structure/stores/studentEnrollmentStore";

const props = defineProps({
    student: {
        type: Object,
        default: () => ({}),
    },
});

const emit = defineEmits(["errors"]);
const { t } = useI18n();
const toast = useToast();

const studentEnrollmentStore = useStudentEnrollmentStore();

// State
const dialogVisible = ref(false);
const isEditing = ref(false);
const formData = ref({
    id: null,
    academicLevelId: null,
    academicLevelIterationId: null,
    sectionId: null,
    isCurrent: true,
});
const formErrors = ref({});

// Computed
const enrollments = computed(() => studentEnrollmentStore.enrollments);
const availableAcademicLevels = computed(() => studentEnrollmentStore.availableAcademicLevels);
const iterations = computed(() => studentEnrollmentStore.iterations);
const sections = computed(() => studentEnrollmentStore.sections);

// Watch for student changes to load enrollments
watch(() => props.student?.id, async (newId, oldId) => {
    if (newId && newId !== oldId) {
        await loadEnrollments();
    }
}, { immediate: true });

// Load enrollments and available levels
const loadEnrollments = async () => {
    if (props.student?.id) {
        try {
            await Promise.all([
                studentEnrollmentStore.getEnrollmentsByPerson(props.student.id),
                studentEnrollmentStore.getAvailableAcademicLevels(props.student.id),
            ]);
        } catch (error) {
            console.error("Failed to load enrollments:", error);
        }
    }
};

// Dialog handlers
const openAddDialog = async () => {
    isEditing.value = false;
    formData.value = {
        id: null,
        academicLevelId: null,
        academicLevelIterationId: null,
        sectionId: null,
        isCurrent: true,
    };
    formErrors.value = {};
    studentEnrollmentStore.clearDropdowns();
    
    // Refresh available academic levels
    if (props.student?.id) {
        await studentEnrollmentStore.getAvailableAcademicLevels(props.student.id);
    }
    
    dialogVisible.value = true;
};

const openEditDialog = async (enrollment) => {
    isEditing.value = true;
    formData.value = {
        id: enrollment.id,
        academicLevelId: enrollment.academicLevelId,
        academicLevelIterationId: enrollment.academicLevelIterationId,
        sectionId: enrollment.sectionId,
        isCurrent: enrollment.isCurrent ?? true,
    };
    formErrors.value = {};
    
    // Load iterations and sections for the existing enrollment
    if (enrollment.academicLevelId) {
        await studentEnrollmentStore.getIterations(enrollment.academicLevelId);
    }
    if (enrollment.academicLevelIterationId) {
        await studentEnrollmentStore.getSections(enrollment.academicLevelIterationId);
    }
    
    dialogVisible.value = true;
};

const closeDialog = () => {
    dialogVisible.value = false;
    formErrors.value = {};
    studentEnrollmentStore.clearDropdowns();
};

// Academic level change handler (1st dropdown)
const onAcademicLevelChange = async () => {
    formData.value.academicLevelIterationId = null;
    formData.value.sectionId = null;
    studentEnrollmentStore.clearDropdowns();
    
    if (formData.value.academicLevelId) {
        await studentEnrollmentStore.getIterations(formData.value.academicLevelId);
    }
};

// Iteration change handler (2nd dropdown)
const onIterationChange = async () => {
    formData.value.sectionId = null;
    studentEnrollmentStore.sections = [];
    
    if (formData.value.academicLevelIterationId) {
        await studentEnrollmentStore.getSections(formData.value.academicLevelIterationId);
    }
};

// Form validation
const validateForm = () => {
    formErrors.value = {};
    
    if (!formData.value.academicLevelId) {
        formErrors.value.academicLevelId = t("structure.student.academicLevelRequired");
    }
    
    if (!formData.value.academicLevelIterationId) {
        formErrors.value.academicLevelIterationId = t("structure.student.academicLevelIterationRequired");
    }
    
    return Object.keys(formErrors.value).length === 0;
};

// Save enrollment
const saveEnrollment = async () => {
    if (!validateForm()) {
        return;
    }
    
    try {
        const payload = {
            ...formData.value,
            personId: props.student.id,
            universityId: 2,
            personType: 2, // Student
        };
        
        if (isEditing.value) {
            await studentEnrollmentStore.updateEnrollment(payload);
            toast.add({
                severity: "success",
                summary: t("success"),
                detail: t("structure.student.enrollmentUpdated"),
                life: 3000,
            });
        } else {
            await studentEnrollmentStore.createEnrollment(payload);
            toast.add({
                severity: "success",
                summary: t("success"),
                detail: t("structure.student.enrollmentCreated"),
                life: 3000,
            });
        }
        
        closeDialog();
    } catch (error) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("structure.student.enrollmentError"),
            life: 3000,
        });
    }
};

// Delete enrollment
const deleteEnrollment = async (id) => {
    try {
        await studentEnrollmentStore.deleteEnrollment(id, props.student.id);
        toast.add({
            severity: "success",
            summary: t("success"),
            detail: t("structure.student.enrollmentDeleted"),
            life: 3000,
        });
    } catch (error) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("structure.student.enrollmentDeleteError"),
            life: 3000,
        });
    }
};

// Expose methods for parent component
const validate = async () => {
    // Enrollments are optional, so no validation errors
    return 0;
};

const getData = () => {
    return {
        enrollments: enrollments.value,
    };
};

const reset = () => {
    studentEnrollmentStore.clearEnrollments();
};

defineExpose({
    validate,
    getData,
    reset,
});
</script>
