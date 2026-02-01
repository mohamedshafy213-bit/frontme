<template>
    <Dialog
        v-model:visible="visible"
        :title="$t('sis.academicLevel.selectStudents')"
        :subtitle="$t('sis.academicLevel.selectStudentsSubtitle')"
        icon="Users"
        class="max-w-4xl min-w-[1000px] h-[800px]"
        contentClass="grow flex flex-col h-full"
    >
        <!-- Two Column Layout -->
        <div class="flex gap-6 grow h-full">
            <!-- Left Panel: Available Students -->
            <div class="flex flex-col gap-2 w-full">
                <h3
                    class="text-lg font-semibold text-surface-700 dark:text-surface-300"
                >
                    {{ $t("sis.academicLevel.availableStudents") }}
                </h3>

                <InputText
                    v-model="search"
                    :placeholder="$t('search')"
                    class="w-full border border-surface-200 dark:border-surface-700 rounded-lg"
                />
                <div
                    class="border border-surface-300 dark:border-surface-700 rounded-2xl h-full overflow-hidden"
                >
                    <LoadingSection v-if="loading" />
                    <div v-else class="h-full overflow-y-auto">
                        <div
                            v-for="student in availableStudents"
                            :key="student.studentEnrollmentId"
                            class="flex items-center gap-3 p-3 hover:bg-surface-50 dark:hover:bg-surface-800 cursor-pointer border-b border-surface-100 dark:border-surface-700 last:border-b-0"
                            @click="selectStudent(student)"
                        >
                            <Checkbox
                                :modelValue="isStudentSelected(student)"
                                :binary="true"
                                class="rounded border-surface-300 dark:border-surface-600"
                                @update:modelValue="() => selectStudent(student)"
                                @click.stop
                            />
                            <User class="w-4 h-4 text-surface-500" />
                            <div class="flex flex-col flex-1">
                                <div class="flex items-center gap-2">
                                    <span
                                        class="text-sm font-medium text-surface-700 dark:text-surface-300"
                                    >
                                        {{ getStudentName(student.student) }}
                                    </span>
                                    <span
                                        v-if="student.sectionId && student.sectionId !== parseInt(props.sectionId, 10)"
                                        class="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300"
                                    >
                                        {{ $t("sis.academicLevel.inSection") }}: {{ student.sectionName || student.sectionId }}
                                    </span>
                                </div>
                                <span
                                    class="text-xs text-surface-500 dark:text-surface-400"
                                >
                                    {{ student.student.nationalId + " - " + student.student.mobile }}
                                </span>
                            </div>
                        </div>
                        <div
                            v-if="availableStudents.length === 0 && !loading"
                            class="p-6 text-center text-surface-500 dark:text-surface-400"
                        >
                            {{
                                $t(
                                    "sis.academicLevel.noStudentsAvailable"
                                )
                            }}
                        </div>
                    </div>
                </div>
            </div>

            <!-- Transfer Controls -->
            <div class="flex flex-col justify-center items-center gap-4">
                <Button
                    @click="transferSelected"
                    :disabled="selectedStudentsToTransfer.length === 0"
                    class="p-2!"
                >
                    <ChevronRight class="w-4 h-4 rtl:rotate-180" />
                </Button>
                <Button
                    @click="transferAll"
                    :disabled="availableStudents.length === 0"
                    variant="outline"
                    class="p-2!"
                >
                    <ChevronsRight class="w-4 h-4 rtl:rotate-180" />
                </Button>
            </div>

            <!-- Right Panel: Selected Students -->
            <div class="flex flex-col gap-3 w-full">
                <div class="flex items-center justify-between gap-2">
                    <h3
                        class="text-lg font-semibold text-surface-700 dark:text-surface-300"
                    >
                        {{ $t("sis.academicLevel.selectedStudents") }}
                    </h3>
                    <Button
                        v-if="selectedStudents.length > 0"
                        variant="text"
                        size="small"
                        @click="selectedStudents = []"
                        class="text-red-500! hover:text-red-700! hover:bg-red-50! dark:hover:bg-red-950! p-1!"
                    >
                        <X class="w-4 h-4" />
                        <span class="text-sm font-medium">
                            {{ $t("clearAll") }}
                        </span>
                    </Button>
                </div>

                <div
                    class="border border-surface-300 dark:border-surface-700 rounded-2xl h-full overflow-hidden"
                >
                    <div class="h-full overflow-y-auto">
                        <draggable
                            v-model="selectedStudents"
                            tag="div"
                            :item-key="(item) => item.studentEnrollmentId || item.id"
                            :animation="200"
                            handle=".drag-handle"
                        >
                            <template #item="{ element: student, index }">
                                <div
                                    class="flex items-center gap-3 p-3 hover:bg-surface-50 dark:hover:bg-surface-800 border-b border-surface-100 dark:border-surface-700 last:border-b-0"
                                >
                                    <div
                                        v-if="selectedStudents.length > 1"
                                        class="drag-handle cursor-move p-1 hover:bg-surface-100 dark:hover:bg-surface-700 rounded transition-colors"
                                    >
                                        <GripVertical
                                            class="w-5 h-5 text-surface-400 dark:text-surface-500"
                                        />
                                    </div>

                                    <div
                                        class="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900"
                                    >
                                        <User
                                            class="w-4 h-4 text-blue-600 dark:text-blue-400"
                                        />
                                    </div>

                                    <div class="flex flex-col flex-1">
                                        <div class="flex items-center gap-2">
                                            <span
                                                class="text-sm font-medium text-surface-700 dark:text-surface-300"
                                            >
                                                {{ index + 1 }}.
                                            </span>
                                            <span
                                                class="text-sm font-medium text-surface-700 dark:text-surface-300"
                                            >
                                                {{ getStudentName(student) }}
                                            </span>
                                        </div>
                                        <span
                                            class="text-xs text-surface-500 dark:text-surface-400"
                                        >
                                            {{ student.nationalId + " - " + student.mobile }}
                                        </span>
                                    </div>

                                    <Button
                                        type="button"
                                        variant="text"
                                        size="small"
                                        @click.stop="removeStudent(student)"
                                        class="text-red-500! hover:text-red-700! hover:bg-red-50! dark:hover:bg-red-950! p-1!"
                                    >
                                        <X class="w-4 h-4" />
                                    </Button>
                                </div>
                            </template>
                        </draggable>
                        <div
                            v-if="selectedStudents.length === 0"
                            class="p-6 text-center text-surface-500 dark:text-surface-400"
                        >
                            {{
                                $t(
                                    "sis.academicLevel.noStudentsSelected"
                                )
                            }}
                        </div>
                    </div>
                </div>

                <!-- Summary -->
                <div
                    class="flex gap-4 text-sm text-surface-600 dark:text-surface-400 px-2"
                >
                    <div class="flex items-center gap-1">
                        <div class="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span
                            >{{ selectedStudents.length }}
                            {{ $t("sis.academicLevel.students") }}</span
                        >
                    </div>
                </div>
            </div>
        </div>

        <template #footer>
            <div class="flex justify-end gap-2">
                <Button variant="outline" @click="visible = false">
                    {{ $t("cancel") }}
                </Button>
                <Button @click="confirmSelection" :loading="saving">
                    {{ $t("confirm") }}
                </Button>
            </div>
        </template>
    </Dialog>
</template>

<script setup>
import draggable from "vuedraggable";
import { useAcademicLevelStore } from "@/projects/sis/stores/academicLevelStore";
const props = defineProps({
    visible: {
        type: Boolean,
        default: false,
    },
    iterationId: {
        type: [String, Number],
        required: true,
    },
    sectionId: {
        type: [String, Number],
        required: true,
    },
});

const emit = defineEmits(["update:visible"]);

const visible = computed({
    get: () => props.visible,
    set: (value) => emit("update:visible", value),
});

const { t } = useI18n();
const toast = useToast();
const academicLevelStore = useAcademicLevelStore();

const selectedStudents = ref([]);
const selectedStudentsToTransfer = ref([]);
const search = ref("");
const saving = ref(false);

const students = computed(() => academicLevelStore.students);
const loading = computed(() => academicLevelStore.studentsLoading);

const availableStudents = computed(() => {
    const currentSectionId = parseInt(props.sectionId, 10);
    return students.value.filter(
        (student) => {
            // Exclude students already assigned to the current section
            // They should only appear in the selected list, not in available list
            const isInCurrentSection = student.sectionId === currentSectionId;
            if (isInCurrentSection) {
                return false;
            }
            
            // Exclude students already in the selectedStudents list (for transfer)
            const isAlreadySelected = selectedStudents.value.some(
                (selected) => selected.studentEnrollmentId === student.studentEnrollmentId
            );
            if (isAlreadySelected) {
                return false;
            }
            
            // Search filter
            const searchTerm = search.value.toLowerCase();
            const fullName = getStudentName(student.student).toLowerCase();
            const nationalId = (student.student.nationalId || "").toLowerCase();
            const mobile = (student.student.mobile || "").toLowerCase();
            
            return (
                fullName.includes(searchTerm) ||
                nationalId.includes(searchTerm) ||
                mobile.includes(searchTerm)
            );
        }
    );
});

watch(visible, (newValue) => {
    if (newValue) {
        // Students are already loaded in AcademicLevelPage when iteration is selected
        // Just load the selected students for this section
        loadSelectedStudents();
    } else {
        // Reset when dialog closes
        selectedStudents.value = [];
        selectedStudentsToTransfer.value = [];
        search.value = "";
    }
});

// Watch for students changes in store to reload selected students
watch(
    () => academicLevelStore.students,
    () => {
        if (visible.value) {
            loadSelectedStudents();
        }
    },
    { deep: true }
);

const loadSelectedStudents = () => {
    if (!props.sectionId) {
        selectedStudents.value = [];
        return;
    }

    // Filter students that already have a sectionId matching our section
    const currentSectionId = parseInt(props.sectionId, 10);
    const sectionStudents = students.value.filter(
        (student) => student.sectionId === currentSectionId
    );
    
    selectedStudents.value = sectionStudents.map((student) => ({
        studentEnrollmentId: student.studentEnrollmentId,
        firstName: student.student.firstName,
        lastName: student.student.lastName,
        middleName: student.student.middleName,
        nationalId: student.student.nationalId,
        mobile: student.student.mobile,
    }));
};

const isStudentSelected = (student) => {
    return selectedStudentsToTransfer.value.some(
        (selected) => selected.studentEnrollmentId === student.studentEnrollmentId
    );
};

const selectStudent = (student) => {
    const index = selectedStudentsToTransfer.value.findIndex(
        (s) => s.studentEnrollmentId === student.studentEnrollmentId
    );
    if (index > -1) {
        // Remove from selection
        selectedStudentsToTransfer.value = selectedStudentsToTransfer.value.filter(
            (s) => s.studentEnrollmentId !== student.studentEnrollmentId
        );
    } else {
        // Add to selection
        selectedStudentsToTransfer.value = [...selectedStudentsToTransfer.value, student];
    }
};

const transferSelected = () => {
    const newStudents = selectedStudentsToTransfer.value.map((student) => ({
        studentEnrollmentId: student.studentEnrollmentId,
        firstName: student.student.firstName,
        lastName: student.student.lastName,
        middleName: student.student.middleName,
        nationalId: student.student.nationalId,
        mobile: student.student.mobile,
    }));
    selectedStudents.value = [...selectedStudents.value, ...newStudents];
    selectedStudentsToTransfer.value = [];
};

const transferAll = () => {
    const newStudents = availableStudents.value.map((student) => ({
        studentEnrollmentId: student.studentEnrollmentId,
        firstName: student.student.firstName,
        lastName: student.student.lastName,
        middleName: student.student.middleName,
        nationalId: student.student.nationalId,
        mobile: student.student.mobile,
    }));
    selectedStudents.value = [...selectedStudents.value, ...newStudents];
    selectedStudentsToTransfer.value = [];
};

const removeStudent = (student) => {
    selectedStudents.value = selectedStudents.value.filter(
        (s) => s.studentEnrollmentId !== student.studentEnrollmentId
    );
};

const getStudentName = (student) => {
    // Handle both nested student object and flat object
    const studentObj = student.student || student;
    const parts = [
        studentObj.firstName,
        studentObj.middleName,
        studentObj.lastName,
    ].filter(Boolean);
    return parts.join(" ") || "N/A";
};

const confirmSelection = async () => {
    if (!props.sectionId) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("sis.academicLevel.sectionIdRequired"),
            life: 3000,
        });
        return;
    }

    saving.value = true;
    try {
        // Extract studentEnrollmentIds from selected students
        const studentEnrollmentIds = selectedStudents.value
            .map((s) => s.studentEnrollmentId)
            .filter(Boolean);
        
        if (studentEnrollmentIds.length === 0) {
            toast.add({
                severity: "warn",
                summary: t("warning"),
                detail: t("sis.academicLevel.noStudentsSelected"),
                life: 3000,
            });
            saving.value = false;
            return;
        }

        await academicLevelStore.bulkUpdateSectionStudents(
            props.sectionId,
            studentEnrollmentIds,
            props.iterationId
        );

        toast.add({
            severity: "success",
            summary: t("success"),
            detail: t("sis.academicLevel.studentsAssignedSuccessfully"),
            life: 3000,
        });

        visible.value = false;
    } catch (error) {
        console.error("Error saving students:", error);
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("sis.academicLevel.errorSavingStudents"),
            life: 3000,
        });
    } finally {
        saving.value = false;
    }
};
</script>

