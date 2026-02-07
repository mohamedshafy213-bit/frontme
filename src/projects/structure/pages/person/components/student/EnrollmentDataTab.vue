<template>
    <div class="flex flex-col gap-6">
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
            <Button v-if="!readOnly" @click="openAddDialog" class="gap-2" :disabled="!props.student?.id">
                <Plus class="w-4 h-4" />
                {{ $t("structure.student.addEnrollment") }}
            </Button>
        </div>

        <!-- Enrollments Cards List -->
        <div v-else class="flex flex-col gap-4">
            <div v-if="!readOnly" class="flex justify-end">
                <Button @click="openAddDialog" class="gap-2" :disabled="!props.student?.id">
                    <Plus class="w-4 h-4" />
                    {{ $t("structure.student.addEnrollment") }}
                </Button>
            </div>

            <div class="flex flex-col gap-3">
                <div v-for="enrollment in enrollments" :key="enrollment.id" 
                    @click="onRowSelect({ data: enrollment })"
                    class="group relative flex flex-col p-4 rounded-xl border transition-all duration-200 cursor-pointer hover:shadow-md"
                    :class="[
                        selectedEnrollment?.id === enrollment.id 
                            ? 'bg-primary-50 border-primary-500 ring-1 ring-primary-500 dark:bg-primary-900/10 dark:border-primary-400 dark:ring-primary-400' 
                            : 'bg-white dark:bg-surface-900 border-surface-200 dark:border-surface-700 hover:border-primary-200 dark:hover:border-primary-700'
                    ]">
                    
                    <!-- Card Header -->
                    <div class="flex items-start justify-between mb-2">
                        <div class="flex flex-col">
                            <span class="text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-0.5">
                                {{ enrollment.academicLevelIterationName || enrollment.academicLevelIteration?.name || '-' }}
                            </span>
                            <h4 class="text-base font-bold text-surface-900 dark:text-surface-50">
                                {{ enrollment.academicLevelName || enrollment.academicLevel?.title || '-' }}
                            </h4>
                        </div>
                        
                        <!-- Status Badge -->
                        <span v-if="enrollment.isCurrent" 
                            class="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400 border border-green-200 dark:border-green-500/20">
                            {{ $t("structure.student.current") }}
                        </span>
                        <span v-else 
                            class="px-2.5 py-0.5 rounded-full text-xs font-medium bg-surface-100 text-surface-600 dark:bg-surface-800 dark:text-surface-400 border border-surface-200 dark:border-surface-700">
                            {{ $t("structure.student.archived") }}
                        </span>
                    </div>

                    <!-- Card Body -->
                    <div class="flex items-center gap-2 text-sm text-surface-600 dark:text-surface-300">
                        <span class="font-medium">{{ $t("structure.student.section") }}:</span>
                        <span>{{ enrollment.sectionName || enrollment.section?.name || '-' }}</span>
                    </div>

                    <!-- Actions (Absolute positioned) -->
                    <div v-if="!readOnly" class="absolute bottom-3 end-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button severity="secondary" text rounded size="small" @click.stop="openEditDialog(enrollment)">
                            <Pencil class="w-4 h-4" />
                        </Button>
                        <Button severity="danger" text rounded size="small" @click.stop="deleteEnrollment(enrollment.id)">
                            <Trash class="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Add/Edit Dialog -->
        <Dialog v-model:visible="dialogVisible" :header="isEditing ? $t('structure.student.editEnrollment') : $t('structure.student.addEnrollment')"
            :modal="true" class="w-[550px]">
            <div class="flex flex-col gap-4 p-2">
                <!-- Academic Level -->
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

                <!-- Academic Level Iteration -->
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

                <!-- Section -->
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
    readOnly: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(["errors", "enrollment-updated"]); // Add update event
const { t } = useI18n();
const toast = useToast();

const studentEnrollmentStore = useStudentEnrollmentStore();

// State
const dialogVisible = ref(false);
const isEditing = ref(false);
const selectedEnrollment = defineModel('selectedEnrollment', { default: null });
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
});

// Watch for enrollments list update (e.g. after save) to refresh selected item
watch(enrollments, (newEnrollments) => {
    if (selectedEnrollment.value && newEnrollments.length > 0) {
        const fresh = newEnrollments.find(e => e.id === selectedEnrollment.value.id);
        if (fresh) {
            selectedEnrollment.value = fresh;
        }
    }
});

onMounted(async () => {
    if (props.student?.id) {
        await loadEnrollments();
    }
});

// Load enrollments and available levels
const loadEnrollments = async () => {
    if (props.student?.id) {
        try {
            await Promise.all([
                studentEnrollmentStore.getEnrollmentsByPerson(props.student.id),
                studentEnrollmentStore.getAvailableAcademicLevels(props.student.id),
            ]);
            // Select first enrollment by default if available and not already selected
            if (studentEnrollmentStore.enrollments.length > 0 && !selectedEnrollment.value) {
                selectedEnrollment.value = studentEnrollmentStore.enrollments[0];
            } else if (studentEnrollmentStore.enrollments.length === 0) {
                 selectedEnrollment.value = null;
            } else if (selectedEnrollment.value) {
                // Ensure selection is still valid in new list (e.g. after update)
                const exists = studentEnrollmentStore.enrollments.find(e => e.id === selectedEnrollment.value.id);
                 if (exists) selectedEnrollment.value = exists;
                 else selectedEnrollment.value = studentEnrollmentStore.enrollments[0];
            }
        } catch (error) {
            console.error("Failed to load enrollments:", error);
        }
    }
};

// Row Selection
const onRowSelect = (event) => {
    selectedEnrollment.value = event.data;
};

const onRowUnselect = () => {
    selectedEnrollment.value = null;
};

const onEnrollmentUpdated = async () => {
    await loadEnrollments();
    emit('enrollment-updated'); // Notify parent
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
        await loadEnrollments(); // Reload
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
        selectedEnrollment.value = null; // Clear selection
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
    selectedEnrollment.value = null;
};

defineExpose({
    validate,
    getData,
    reset,
});
</script>
