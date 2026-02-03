<template>
    <div class="flex flex-col gap-6 py-4 px-1 w-full h-full">
        <!-- Info Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <!-- Enrolled Students Card -->
            <div
                class="bg-surface-0 dark:bg-surface-900 rounded-xl p-5 shadow-sm border border-surface-200 dark:border-surface-700 flex items-center gap-4 hover:shadow-md transition-all"
            >
                <div
                    class="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0"
                >
                    <Users class="w-6 h-6" />
                </div>
                <div>
                    <span class="block text-2xl font-bold text-surface-900 dark:text-surface-0">
                        {{ enrolledStudentsCount }}
                    </span>
                    <span class="text-sm text-surface-500 dark:text-surface-400 font-medium">
                        {{ $t("sis.course.enrolledStudents") }}
                    </span>
                </div>
            </div>

            <!-- Course Hours Card -->
            <div
                class="bg-surface-0 dark:bg-surface-900 rounded-xl p-5 shadow-sm border border-surface-200 dark:border-surface-700 flex items-center gap-4 hover:shadow-md transition-all"
            >
                <div
                    class="w-12 h-12 rounded-full bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 flex items-center justify-center shrink-0"
                >
                    <Clock class="w-6 h-6" />
                </div>
                <div>
                    <span class="block text-2xl font-bold text-surface-900 dark:text-surface-0">
                        {{ courseHours }}
                    </span>
                    <span class="text-sm text-surface-500 dark:text-surface-400 font-medium">
                        {{ $t("sis.course.courseHours") }}
                    </span>
                </div>
            </div>

            <!-- Instructors Count Card -->
            <div
                class="bg-surface-0 dark:bg-surface-900 rounded-xl p-5 shadow-sm border border-surface-200 dark:border-surface-700 flex items-center gap-4 hover:shadow-md transition-all"
            >
                <div
                    class="w-12 h-12 rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0"
                >
                    <GraduationCap class="w-6 h-6" />
                </div>
                <div>
                    <span class="block text-2xl font-bold text-surface-900 dark:text-surface-0">
                        {{ courseStore.instructors.length }}
                    </span>
                    <span class="text-sm text-surface-500 dark:text-surface-400 font-medium">
                        {{ $t("sis.course.instructors") }}
                    </span>
                </div>
            </div>

            <!-- Academic Levels Count Card -->
            <div
                class="bg-surface-0 dark:bg-surface-900 rounded-xl p-5 shadow-sm border border-surface-200 dark:border-surface-700 flex items-center gap-4 hover:shadow-md transition-all"
            >
                <div
                    class="w-12 h-12 rounded-full bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0"
                >
                    <BookOpen class="w-6 h-6" />
                </div>
                <div>
                    <span class="block text-2xl font-bold text-surface-900 dark:text-surface-0">
                        {{ courseStore.academicLevels.length }}
                    </span>
                    <span class="text-sm text-surface-500 dark:text-surface-400 font-medium">
                        {{ $t("sis.course.academicLevels") }}
                    </span>
                </div>
            </div>
        </div>

        <!-- Lists Section -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- Instructors List -->
            <div class="flex flex-col gap-4 bg-surface-0 dark:bg-surface-900 rounded-xl p-4 shadow-sm border border-surface-200 dark:border-surface-700">
                <div class="flex items-center justify-between">
                    <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0">
                        {{ $t("sis.course.instructors") }}
                    </h3>
                    <Button
                        @click="addInstructorDialogVisible = true"
                        class="p-2 text-sm gap-2"
                        aria-label="Add Instructor"
                    >
                        <Plus class="w-4 h-4" />
                        <span class="font-semibold">{{ $t("sis.course.addInstructor") }}</span>
                    </Button>
                </div>

                <LoadingSection v-if="courseStore.instructorsLoading" class="min-h-40" />
                <div
                    v-else-if="courseStore.instructors.length === 0"
                    class="flex flex-col items-center justify-center py-8 min-h-40"
                >
                    <UserX class="w-10 h-10 text-surface-400" />
                    <p class="text-sm text-surface-500 dark:text-surface-400 mt-2">
                        {{ $t("sis.course.noInstructors") }}
                    </p>
                </div>
                <div v-else class="flex flex-col gap-3">
                    <div
                        v-for="instructor in courseStore.instructors"
                        :key="instructor.id"
                        class="flex items-center gap-3 p-3 rounded-lg bg-surface-50 dark:bg-surface-800 hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors"
                    >
                        <div
                            class="w-12 h-12 rounded-full overflow-hidden bg-surface-200 dark:bg-surface-700 flex items-center justify-center shrink-0"
                        >
                            <img
                                v-if="instructor.imageUrl || instructor.person?.imageUrl"
                                :src="instructor.imageUrl || instructor.person?.imageUrl"
                                :alt="instructor.personFullName"
                                class="w-full h-full object-cover"
                            />
                            <User v-else class="w-6 h-6 text-surface-400 dark:text-surface-500" />
                        </div>
                        <div class="flex-1 min-w-0">
                            <p class="font-semibold text-surface-900 dark:text-surface-0 truncate">
                                {{ instructor.personFullName }}
                            </p>
                            <p
                                v-if="instructor.code || instructor.person?.code"
                                class="text-sm text-surface-500 dark:text-surface-400 truncate"
                            >
                                {{ instructor.code || instructor.person?.code }}
                            </p>
                        </div>
                        <DeleteButtonPrompt
                            :itemType="$t('sis.course.instructor')"
                            :itemName="instructor.personFullName"
                            :confirm="() => courseStore.deleteCourseInstructor(instructor.id, courseId)"
                        />
                    </div>
                </div>
            </div>

            <!-- Academic Levels List -->
            <div class="flex flex-col gap-4 bg-surface-0 dark:bg-surface-900 rounded-xl p-4 shadow-sm border border-surface-200 dark:border-surface-700">
                <div class="flex items-center justify-between">
                    <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0">
                        {{ $t("sis.course.academicLevels") }}
                    </h3>
                    <Button
                        @click="addAcademicLevelDialogVisible = true"
                        class="p-2 text-sm gap-2"
                        aria-label="Add Academic Level"
                    >
                        <Plus class="w-4 h-4" />
                        <span class="font-semibold">{{ $t("sis.course.addAcademicLevel") }}</span>
                    </Button>
                </div>

                <LoadingSection v-if="courseStore.academicLevelsLoading" class="min-h-40" />
                <div
                    v-else-if="courseStore.academicLevels.length === 0"
                    class="flex flex-col items-center justify-center py-8 min-h-40"
                >
                    <BookOpen class="w-10 h-10 text-surface-400" />
                    <p class="text-sm text-surface-500 dark:text-surface-400 mt-2">
                        {{ $t("sis.course.noAcademicLevels") }}
                    </p>
                </div>
                <div v-else class="flex flex-col gap-3">
                    <div
                        v-for="academicLevel in courseStore.academicLevels"
                        :key="academicLevel.id"
                        class="flex items-center gap-3 p-3 rounded-lg bg-surface-50 dark:bg-surface-800 hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors"
                    >
                        <div
                            class="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center shrink-0"
                        >
                            <BookOpen class="w-5 h-5 text-primary-600 dark:text-primary-400" />
                        </div>
                        <div class="flex-1 min-w-0">
                            <p class="font-semibold text-surface-900 dark:text-surface-0 truncate">
                                {{ academicLevel.academicLevelName }}
                            </p>
                        </div>
                        <DeleteButtonPrompt
                            :itemType="$t('sis.course.academicLevel')"
                            :itemName="academicLevel.academicLevelName"
                            :confirm="() => courseStore.deleteAcademicLevelCourse(academicLevel.id, courseId)"
                        />
                    </div>
                </div>
            </div>
        </div>

        <!-- Add Instructor Dialog -->
        <AddInstructorDialog
            v-model:visible="addInstructorDialogVisible"
            :courseId="courseId"
        />

        <!-- Add Academic Level Dialog -->
        <AddAcademicLevelDialog
            v-model:visible="addAcademicLevelDialogVisible"
            :courseId="courseId"
        />
    </div>
</template>

<script setup>
import { useCourseStore } from "@/projects/sis/stores/courseStore";
import AddInstructorDialog from "./AddInstructorDialog.vue";
import AddAcademicLevelDialog from "./AddAcademicLevelDialog.vue";
const courseStore = useCourseStore();
const route = useRoute();

const courseId = computed(() => route.params.courseId);
const addInstructorDialogVisible = ref(false);
const addAcademicLevelDialogVisible = ref(false);

// Computed values for info cards
const enrolledStudentsCount = computed(() => {
    // This would come from an API call - placeholder for now
    return 0;
});

const courseHours = computed(() => {
    // This would come from course data - placeholder for now
    return courseStore.selectedCourse?.hours || 0;
});

// Fetch data when component mounts or courseId changes
watch(
    () => courseId.value,
    (newId) => {
        if (newId) {
            courseStore.getInstructorsByCourseId(newId);
            courseStore.getAcademicLevelsByCourseId(newId);
        }
    },
    { immediate: true }
);

onMounted(() => {
    if (courseId.value) {
        courseStore.getInstructorsByCourseId(courseId.value);
        courseStore.getAcademicLevelsByCourseId(courseId.value);
    }
});
</script>

<style scoped>
</style>
