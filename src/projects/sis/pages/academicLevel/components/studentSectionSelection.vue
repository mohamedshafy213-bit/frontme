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
                            :key="student.id"
                            class="flex items-center gap-3 p-3 hover:bg-surface-50 dark:hover:bg-surface-800 cursor-pointer border-b border-surface-100 dark:border-surface-700 last:border-b-0"
                            @click="selectStudent(student)"
                        >
                            <Checkbox
                                :checked="isStudentSelected(student)"
                                :binary="true"
                                class="rounded border-surface-300 dark:border-surface-600"
                            />
                            <User class="w-4 h-4 text-surface-500" />
                            <div class="flex flex-col flex-1">
                                <span
                                    class="text-sm font-medium text-surface-700 dark:text-surface-300"
                                >
                                    {{ getStudentName(student) }}
                                </span>
                                <span
                                    class="text-xs text-surface-500 dark:text-surface-400"
                                >
                                    {{ getStudentDetails(student) }}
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
                                            {{ getStudentDetails(student) }}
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
    return students.value.filter(
        (student) =>
            !selectedStudents.value.some(
                (selected) => selected.studentEnrollmentId === student.studentEnrollmentId || selected.id === student.id
            ) &&
            (getStudentName(student)
                .toLowerCase()
                .includes(search.value.toLowerCase()) ||
                (student.studentCode || "")
                    .toLowerCase()
                    .includes(search.value.toLowerCase()) ||
                (student.nationalId || "")
                    .toLowerCase()
                    .includes(search.value.toLowerCase()) ||
                (student.mobile || "")
                    .toLowerCase()
                    .includes(search.value.toLowerCase()))
    );
});

watch(visible, (newValue) => {
    if (newValue) {
        loadStudents();
        loadSelectedStudents();
    } else {
        // Reset when dialog closes
        selectedStudents.value = [];
        selectedStudentsToTransfer.value = [];
        search.value = "";
    }
});

const loadStudents = async () => {
    if (!props.iterationId) return;

    try {
        await academicLevelStore.getStudentsByIteration(props.iterationId, 1);
        // After loading all students, filter to get selected ones
        loadSelectedStudents();
    } catch (error) {
        console.error("Error loading students:", error);
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("sis.academicLevel.errorLoadingStudents"),
            life: 3000,
        });
    }
};

const loadSelectedStudents = () => {
    if (!props.sectionId) {
        selectedStudents.value = [];
        return;
    }

    // Filter students that already have a sectionId matching our section
    const sectionStudents = students.value.filter(
        (student) => student.sectionId === parseInt(props.sectionId, 10)
    );
    
    selectedStudents.value = sectionStudents.map((student) => ({
        id: student.id || student.studentId,
        studentEnrollmentId: student.studentEnrollmentId || student.id,
        firstName: student.firstName,
        lastName: student.lastName,
        middleName: student.middleName,
        studentCode: student.studentCode,
        nationalId: student.nationalId,
        mobile: student.mobile,
    }));
};

const isStudentSelected = (student) => {
    return selectedStudentsToTransfer.value.some(
        (selected) => selected.studentEnrollmentId === student.studentEnrollmentId || selected.id === student.id
    );
};

const selectStudent = (student) => {
    const index = selectedStudentsToTransfer.value.findIndex(
        (s) => s.id === student.id
    );
    if (index > -1) {
        selectedStudentsToTransfer.value.splice(index, 1);
    } else {
        selectedStudentsToTransfer.value.push(student);
    }
};

const transferSelected = () => {
    const newStudents = selectedStudentsToTransfer.value.map((student) => ({
        id: student.id || student.studentId,
        studentEnrollmentId: student.studentEnrollmentId || student.id,
        firstName: student.firstName,
        lastName: student.lastName,
        middleName: student.middleName,
        studentCode: student.studentCode,
        nationalId: student.nationalId,
        mobile: student.mobile,
    }));
    selectedStudents.value = [...selectedStudents.value, ...newStudents];
    selectedStudentsToTransfer.value = [];
};

const transferAll = () => {
    const newStudents = availableStudents.value.map((student) => ({
        id: student.id || student.studentId,
        studentEnrollmentId: student.studentEnrollmentId || student.id,
        firstName: student.firstName,
        lastName: student.lastName,
        middleName: student.middleName,
        studentCode: student.studentCode,
        nationalId: student.nationalId,
        mobile: student.mobile,
    }));
    selectedStudents.value = [...selectedStudents.value, ...newStudents];
    selectedStudentsToTransfer.value = [];
};

const removeStudent = (student) => {
    selectedStudents.value = selectedStudents.value.filter(
        (s) => s.studentEnrollmentId !== student.studentEnrollmentId && s.id !== student.id
    );
};

const getStudentName = (student) => {
    const parts = [
        student.firstName,
        student.middleName,
        student.lastName,
    ].filter(Boolean);
    return parts.join(" ") || student.nameAr || student.nameEn || "N/A";
};

const getStudentDetails = (student) => {
    const details = [];
    if (student.studentCode) details.push(`ID: ${student.studentCode}`);
    if (student.nationalId) details.push(`NID: ${student.nationalId}`);
    if (student.mobile) details.push(`Phone: ${student.mobile}`);
    return details.join(" | ") || "N/A";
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
            studentEnrollmentIds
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

