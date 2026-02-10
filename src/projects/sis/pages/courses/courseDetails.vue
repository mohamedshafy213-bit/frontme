<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <LoadingSection class="min-w-80 h-full" v-if="loading" />

        <div v-else-if="course" class="flex gap-4 h-full">
            <!-- Left Sidebar -->
            <div class="flex flex-col gap-4 min-w-80 h-full">
                <!-- Course Name Header -->
                <div
                    class="flex flex-row gap-2 rounded-2xl bg-surface-0 dark:bg-surface-900 py-4 px-4"
                >
                <Button
                class="size-12 h-full! shrink-0 text-surface-900! dark:text-surface-0! bg-surface-0! dark:bg-surface-900! rounded-xl! shadow-sm border border-surface-200 dark:border-surface-700!"
                @click="router.push('/sis/current-courses')" v-tooltip.top="$t('sis.course.back')">
                <ArrowLeft class="rtl:rotate-180 w-5 h-5" />
            </Button>
            <div class="flex flex-col gap-2">
                <div class="flex gap-2 items-center">
                        <Book class="w-6 h-6 text-black dark:text-white" />
                        <span class="text-2xl font-bold dark:text-white">
                            {{ course.title || course.name || "-" }}
                        </span>
                    </div>
                    <span
                        v-if="course.code"
                        class="text-sm text-surface-400 dark:text-surface-400"
                    >
                        {{ course.code }}
                    </span>
            </div>

                </div>

                <!-- Semester Selector -->
                <div
                    v-if="courseSemesters.length > 0"
                    class="flex flex-col gap-2 rounded-2xl bg-surface-0 dark:bg-surface-900 py-4 px-4"
                >
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("sis.course.semester") }}
                    </label>
                    <div
                        v-for="option in semesterOptions"
                        :key="option.id"
                        @click="selectedSemesterId = option.id"
                        class="flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors hover:bg-primary-600 dark:hover:bg-primary-600"
                        :class="
                            selectedSemesterId === option.id
                                ? 'bg-primary-600 dark:bg-primary-600 text-white dark:text-white'
                                : 'hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-700 dark:text-surface-300'
                        "
                    >
                            <div class="flex flex-col items-center gap-1 px-2">
                                <span >{{ option.academicLevelIterationName }} - {{ option.academicYearTitle }}</span>
                                <span class="font-semibold ">{{ option.label }}</span>
                                
                            </div>
                    </div>
                </div>

                <!-- Navigation Sections -->
                <div class="flex flex-col gap-2 rounded-2xl bg-surface-0 dark:bg-surface-900 p-2">
                    <div
                        v-for="section in navigationSections"
                        :key="section.value"
                        @click="activeSection = section.value"
                        class="flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors"
                        :class="
                            activeSection === section.value
                                ? 'bg-primary-500/10 dark:bg-primary-500/20 text-primary-600 dark:text-primary-400'
                                : 'hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-700 dark:text-surface-300'
                        "
                    >
                        <component
                            :is="section.icon"
                            class="w-5 h-5"
                        />
                        <span class="font-semibold">{{ section.label }}</span>
                    </div>
                </div>
            </div>


                <!-- Section Content -->
                <div
                    class="flex flex-col gap-2 w-full h-full rounded-2xl bg-surface-0 dark:bg-surface-900 p-2"
                >
                    <!-- Top Section: Academic Year and Course Semester Section Selector -->
                    <div class="flex justify-between gap-4 p-4 bg-surface-50 dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700">
                                                <!-- Course Semester Section Selector -->
                                                <div
                            class="flex items-center gap-2"
                        >
                            <label class="text-sm font-medium text-surface-700 dark:text-surface-300 shrink-0">
                                {{ $t("sis.course.courseSemesterSection") }}:
                            </label>
                            <div class="flex items-center gap-2 flex-wrap">
                                <button
                                    v-for="section in courseSemesterSections"
                                    :key="section.id"
                                    @click="courseStore.setSelectedCourseSemesterSection(section)"
                                    class="px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                                    :class="
                                        selectedCourseSemesterSection?.id === section.id
                                            ? 'bg-primary-500/10 dark:bg-primary-500/20 text-primary-600 dark:text-primary-400'
                                            : 'hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-700 dark:text-surface-300'
                                    "
                                >
                                    {{ section.sectionName }}
                                </button>
                            </div>
                        </div>
                        <!-- Academic Year Indicator -->
                        <div v-if="currentAcademicYear" class="flex items-center gap-2">
                            <Calendar class="w-4 h-4 text-surface-600 dark:text-surface-400" />
                            <span class="text-surface-600 dark:text-surface-400">
                                {{ $t("sis.academicYear.academicYear") }}:
                            </span>
                            <span class="font-semibold text-surface-800 dark:text-surface-200">
                                {{ currentAcademicYear.title || "-" }}
                            </span>
                            <span class="text-surface-600 dark:text-surface-400">
                                {{ $t("from") }}
                            </span>
                            <span class="font-semibold text-surface-800 dark:text-surface-200">
                                {{ formatDate(currentAcademicYear.startDate) || "-" }}
                            </span>
                            <span class="text-surface-600 dark:text-surface-400">
                                {{ $t("to") }}
                            </span>
                            <span class="font-semibold text-surface-800 dark:text-surface-200">
                                {{ formatDate(currentAcademicYear.endDate) || "-" }}
                            </span>
                        </div>
                    </div>

                    <!-- Schedule Section -->
                    <Schedule :key="courseId" v-if="activeSection === 'schedule'" class="h-full">
                        <!-- Content will be added here -->
                    </Schedule>
                    <!-- Sections Section -->
                    <Sections v-if="activeSection === 'sections'" class="h-full">
                        <!-- Content will be added here -->
                    </Sections>
                    <!-- Materials Section -->
                    <Materials v-if="activeSection === 'materials'" class="h-full">
                        <!-- Content will be added here -->
                    </Materials>
                </div>
        </div>

        <!-- No Course State -->
        <div
            v-else
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
        >
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.course.courseNotFound") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.course.courseNotFoundDescription") }}
                </p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useCourseStore } from "@/projects/sis/stores/courseStore";
import { useAcademicYearStore } from "@/projects/sis/stores/academicYearStore";
import { formatDate } from "@/utilities/functions";
import Schedule from "./courseDetails/schedule.vue";
import Materials from "./courseDetails/materials.vue";
import Sections from "./courseDetails/sections.vue";

const router = useRouter();
const route = useRoute();
const courseStore = useCourseStore();
const academicYearStore = useAcademicYearStore();
const { t } = useI18n();

const course = computed(() => courseStore.selectedCourse);
const loading = ref(false);
const activeSection = ref("schedule");

// Get courseId from route params
const courseId = computed(() => route.params.courseId);

// Course semesters
const courseSemesters = computed(() => courseStore.courseSemesters);
const selectedCourseSemester = computed(() => courseStore.selectedCourseSemester);
const courseSemesterSections = computed(() => courseStore.courseSemesterSections);
const selectedCourseSemesterSection = computed(() => courseStore.selectedCourseSemesterSection);

// Academic Year
const currentAcademicYear = computed(() => academicYearStore.currentAcademicYear);

// Semester options for SelectButton
const semesterOptions = computed(() => {
    return courseSemesters.value.map((semester) => ({
        id: semester.id,
        label: semester.semesterTitle || semester.courseTitle,
        academicYearTitle: semester.academicYearTitle,
        ...semester,
    }));
});

// Selected semester ID (for v-model)
const selectedSemesterId = ref(null);

// Watch for semester selection changes
watch(selectedSemesterId, async (newValue) => {
    if (newValue) {
        const semester = courseSemesters.value.find((s) => s.id === newValue);
        if (semester) {
            await courseStore.setSelectedCourseSemester(semester);
        }
    }
});

// Sync selectedSemesterId with store
watch(selectedCourseSemester, (newSemester) => {
    if (newSemester) {
        selectedSemesterId.value = newSemester.id;
    }
}, { immediate: true });

// Navigation sections
const navigationSections = computed(() => [
    {
        label: t("sis.course.schedule"),
        value: "schedule",
        icon: "Calendar",
    },
    {
        label: t("sis.course.sections"),
        value: "sections",
        icon: "Users",
    },
    // {
    //     label: t("sis.course.materials"),
    //     value: "materials",
    //     icon: "Book",
    // },
]);


// Fetch course semesters
const fetchCourseSemesters = async () => {
    if (!courseId.value) return;
    
    try {
        const universityId =2;
        await courseStore.getCourseSemesters(parseInt(courseId.value), universityId);
        
        // Auto-select first semester if available
        if (courseSemesters.value.length > 0 ) {
            courseStore.setSelectedCourseSemester(courseSemesters.value[0]);
        }
    } catch (error) {
        console.error("Error fetching course semesters:", error);
    }
};

// Load academic year
const loadAcademicYear = async () => {
    try {
        await academicYearStore.getCurrentAcademicYear(2);
    } catch (error) {
        console.error("Error loading academic year:", error);
    }
};

// Fetch course data
const fetchCourse = async () => {
    if (!courseId.value) return;
    
    loading.value = true;
    try {
        //const courseData = await courseStore.getCourseDetails(courseId.value);
       // course.value = courseData;
        // Load academic year and fetch semesters when course is loaded
        await Promise.all([
            loadAcademicYear(),
            fetchCourseSemesters()
        ]);
    } catch (error) {
        console.error("Error fetching course:", error);
        course.value = null;
    } finally {
        loading.value = false;
    }
};

// Watch for route changes
watch(() => route.params.courseId, (newId) => {
    if (newId) {
        fetchCourse();
    }
}, { immediate: true });

onMounted(() => {
    if (courseId.value) {
        fetchCourse();
    }
});

onUnmounted(() => {
    courseStore.$dispose();
});
</script>
