<template>
    <Dialog
        v-model:visible="visible"
        :title="$t('sis.academicLevel.selectCourses')"
        :subtitle="$t('sis.academicLevel.selectCoursesSubtitle')"
        icon="BookOpen"
        class="max-w-4xl min-w-[1000px] h-[800px]"
        contentClass="grow flex flex-col h-full"
    >
        <!-- Two Column Layout -->
        <div class="flex gap-6 grow h-full">
            <!-- Left Panel: Available Courses -->
            <div class="flex flex-col gap-2 w-full">
                <h3
                    class="text-lg font-semibold text-surface-700 dark:text-surface-300"
                >
                    {{ $t("sis.academicLevel.availableCourses") }}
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
                            v-for="course in availableCourses"
                            :key="course.courseId"
                            class="flex items-center gap-3 p-3 hover:bg-surface-50 dark:hover:bg-surface-800 cursor-pointer border-b border-surface-100 dark:border-surface-700 last:border-b-0"
                            @click="selectCourse(course)"
                        >
                            <Checkbox
                                :modelValue="isCourseSelected(course)"
                                :binary="true"
                                class="rounded border-surface-300 dark:border-surface-600"
                                @update:modelValue="() => selectCourse(course)"
                                @click.stop
                            />
                            <BookOpen class="w-4 h-4 text-surface-500" />
                            <div class="flex flex-col flex-1">
                                <div class="flex items-center gap-2">
                                    <span
                                        class="text-sm font-medium text-surface-700 dark:text-surface-300"
                                    >
                                        {{ course.courseName }}
                                    </span>
                                    <span
                                        v-if="course.semesterId && course.semesterId !== parseInt(props.semesterId, 10)"
                                        class="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300"
                                    >
                                        {{ $t("sis.academicLevel.inSemester") }}: {{ course.semesterName || course.semesterId }}
                                    </span>
                                </div>
                                <span
                                    class="text-xs text-surface-500 dark:text-surface-400"
                                >
                                    {{ $t("sis.academicLevel.courseCode") }}: {{ course.courseCode }}
                                </span>
                            </div>
                        </div>
                        <div
                            v-if="availableCourses.length === 0 && !loading"
                            class="p-6 text-center text-surface-500 dark:text-surface-400"
                        >
                            {{
                                $t(
                                    "sis.academicLevel.noCoursesAvailable"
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
                    :disabled="selectedCoursesToTransfer.length === 0"
                    class="p-2!"
                >
                    <ChevronRight class="w-4 h-4 rtl:rotate-180" />
                </Button>
                <Button
                    @click="transferAll"
                    :disabled="availableCourses.length === 0"
                    variant="outline"
                    class="p-2!"
                >
                    <ChevronsRight class="w-4 h-4 rtl:rotate-180" />
                </Button>
            </div>

            <!-- Right Panel: Selected Courses -->
            <div class="flex flex-col gap-3 w-full">
                <div class="flex items-center justify-between gap-2">
                    <h3
                        class="text-lg font-semibold text-surface-700 dark:text-surface-300"
                    >
                        {{ $t("sis.academicLevel.selectedCourses") }}
                    </h3>
                    <Button
                        v-if="selectedCourses.length > 0"
                        variant="text"
                        size="small"
                        @click="selectedCourses = []"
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
                            v-model="selectedCourses"
                            tag="div"
                            :item-key="(item) => item.courseId"
                            :animation="200"
                            handle=".drag-handle"
                        >
                            <template #item="{ element: course, index }">
                                <div
                                    class="flex items-center gap-3 p-3 hover:bg-surface-50 dark:hover:bg-surface-800 border-b border-surface-100 dark:border-surface-700 last:border-b-0"
                                >
                                    <div
                                        v-if="selectedCourses.length > 1"
                                        class="drag-handle cursor-move p-1 hover:bg-surface-100 dark:hover:bg-surface-700 rounded transition-colors"
                                    >
                                        <GripVertical
                                            class="w-5 h-5 text-surface-400 dark:text-surface-500"
                                        />
                                    </div>

                                    <div
                                        class="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900"
                                    >
                                        <BookOpen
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
                                                {{ course.courseName }}
                                            </span>
                                        </div>
                                        <span
                                            class="text-xs text-surface-500 dark:text-surface-400"
                                        >
                                            {{ $t("sis.academicLevel.courseCode") }}: {{ course.courseCode }}
                                        </span>
                                    </div>

                                    <Button
                                        type="button"
                                        variant="text"
                                        size="small"
                                        @click.stop="removeCourse(course)"
                                        class="text-red-500! hover:text-red-700! hover:bg-red-50! dark:hover:bg-red-950! p-1!"
                                    >
                                        <X class="w-4 h-4" />
                                    </Button>
                                </div>
                            </template>
                        </draggable>
                        <div
                            v-if="selectedCourses.length === 0"
                            class="p-6 text-center text-surface-500 dark:text-surface-400"
                        >
                            {{
                                $t(
                                    "sis.academicLevel.noCoursesSelected"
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
                            >{{ selectedCourses.length }}
                            {{ $t("sis.academicLevel.courses") }}</span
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
    semesterId: {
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

const selectedCourses = ref([]);
const selectedCoursesToTransfer = ref([]);
const search = ref("");
const saving = ref(false);

const courses = computed(() => academicLevelStore.courses);
const loading = computed(() => academicLevelStore.coursesLoading);

const availableCourses = computed(() => {
    const currentSemesterId = parseInt(props.semesterId, 10);
    return courses.value.filter(
        (course) => {
            // Exclude courses already assigned to the current semester
            // They should only appear in the selected list, not in available list
            const isInCurrentSemester = course.semesterId === currentSemesterId;
            if (isInCurrentSemester) {
                return false;
            }
            
            // Exclude courses already in the selectedCourses list (for transfer)
            const isAlreadySelected = selectedCourses.value.some(
                (selected) => selected.courseId === course.courseId
            );
            if (isAlreadySelected) {
                return false;
            }
            
            // Search filter
            const searchTerm = search.value.toLowerCase();
            const courseName = (course.courseName || "").toLowerCase();
            const courseCode = (course.courseCode || "").toLowerCase();
            
            return (
                courseName.includes(searchTerm) ||
                courseCode.includes(searchTerm)
            );
        }
    );
});

watch(visible, (newValue) => {
    if (newValue) {
        // Courses are already loaded in AcademicLevelPage when iteration is selected
        // Just load the selected courses for this semester
        loadSelectedCourses();
    } else {
        // Reset when dialog closes
        selectedCourses.value = [];
        selectedCoursesToTransfer.value = [];
        search.value = "";
    }
});

// Watch for courses changes in store to reload selected courses
watch(
    () => academicLevelStore.courses,
    () => {
        if (visible.value) {
            loadSelectedCourses();
        }
    },
    { deep: true }
);

const loadSelectedCourses = () => {
    if (!props.semesterId) {
        selectedCourses.value = [];
        return;
    }

    // Filter courses that already have a semesterId matching our semester
    const currentSemesterId = parseInt(props.semesterId, 10);
    const semesterCourses = courses.value.filter(
        (course) => course.semesterId === currentSemesterId
    );
    
    selectedCourses.value = semesterCourses.map((course) => ({
        courseId: course.courseId,
        courseName: course.courseName,
        courseCode: course.courseCode,
    }));
};

const isCourseSelected = (course) => {
    return selectedCoursesToTransfer.value.some(
        (selected) => selected.courseId === course.courseId
    );
};

const selectCourse = (course) => {
    const index = selectedCoursesToTransfer.value.findIndex(
        (c) => c.courseId === course.courseId
    );
    if (index > -1) {
        // Remove from selection
        selectedCoursesToTransfer.value = selectedCoursesToTransfer.value.filter(
            (c) => c.courseId !== course.courseId
        );
    } else {
        // Add to selection
        selectedCoursesToTransfer.value = [...selectedCoursesToTransfer.value, course];
    }
};

const transferSelected = () => {
    const newCourses = selectedCoursesToTransfer.value.map((course) => ({
        courseId: course.courseId,
        courseName: course.courseName,
        courseCode: course.courseCode,
    }));
    selectedCourses.value = [...selectedCourses.value, ...newCourses];
    selectedCoursesToTransfer.value = [];
};

const transferAll = () => {
    const newCourses = availableCourses.value.map((course) => ({
        courseId: course.courseId,
        courseName: course.courseName,
        courseCode: course.courseCode,
    }));
    selectedCourses.value = [...selectedCourses.value, ...newCourses];
    selectedCoursesToTransfer.value = [];
};

const removeCourse = (course) => {
    selectedCourses.value = selectedCourses.value.filter(
        (c) => c.courseId !== course.courseId
    );
};

const confirmSelection = async () => {
    if (!props.semesterId) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("sis.academicLevel.semesterIdRequired"),
            life: 3000,
        });
        return;
    }

    saving.value = true;
    try {
        // Extract courseIds from selected courses
        const courseIds = selectedCourses.value
            .map((c) => c.courseId)
            .filter(Boolean);
        
        if (courseIds.length === 0) {
            toast.add({
                severity: "warn",
                summary: t("warning"),
                detail: t("sis.academicLevel.noCoursesSelected"),
                life: 3000,
            });
            saving.value = false;
            return;
        }

        await academicLevelStore.bulkAddCoursesToSemester(
            props.semesterId,
            courseIds,
            props.iterationId
        );

        toast.add({
            severity: "success",
            summary: t("success"),
            detail: t("sis.academicLevel.coursesAssignedSuccessfully"),
            life: 3000,
        });

        visible.value = false;
    } catch (error) {
        console.error("Error saving courses:", error);
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("sis.academicLevel.errorSavingCourses"),
            life: 3000,
        });
    } finally {
        saving.value = false;
    }
};
</script>

