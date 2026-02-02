<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <LoadingSection class="min-w-80 h-full" v-if="loading" />

        <div v-else-if="course" class="flex gap-4 h-full">
            <!-- Left Sidebar -->
            <div class="flex flex-col gap-4 min-w-80 h-full">
                <!-- Course Name Header -->
                <div
                    class="flex flex-col gap-2 rounded-2xl bg-surface-0 dark:bg-surface-900 py-4 px-4"
                >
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

            <!-- Content Area -->
            <div class="flex flex-col gap-4 h-full w-full">
                <!-- Section Content -->
                <div
                    class="flex flex-col gap-4 h-full rounded-2xl bg-surface-0 dark:bg-surface-900 p-4"
                >
                    <!-- Course Details Section -->
                    <GeneralDetails v-if="activeSection === 'details'" class="h-full">
                        <!-- Content will be added here -->
                    </GeneralDetails>

                    <!-- Schedule Section -->
                    <Schedule v-if="activeSection === 'schedule'" class="h-full">
                        <!-- Content will be added here -->
                    </Schedule>

                    <!-- Materials Section -->
                    <Materials v-if="activeSection === 'materials'" class="h-full">
                        <!-- Content will be added here -->
                    </Materials>
                </div>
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
import GeneralDetails from "./courseDetails/generalDetails.vue";
import Schedule from "./courseDetails/schedule.vue";
import Materials from "./courseDetails/materials.vue";

const route = useRoute();
const courseStore = useCourseStore();
const { t } = useI18n();

const course = computed(() => courseStore.selectedCourse);
const loading = ref(false);
const activeSection = ref("details");

// Get courseId from route params
const courseId = computed(() => route.params.courseId);

// Navigation sections
const navigationSections = computed(() => [
    {
        label: t("sis.course.courseDetails"),
        value: "details",
        icon: "FileText",
    },
    {
        label: t("sis.course.schedule"),
        value: "schedule",
        icon: "Calendar",
    },
    {
        label: t("sis.course.materials"),
        value: "materials",
        icon: "Book",
    },
]);

// Fetch course data
const fetchCourse = async () => {
    if (!courseId.value) return;
    
    loading.value = true;
    try {
        //const courseData = await courseStore.getCourseDetails(courseId.value);
       // course.value = courseData;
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
