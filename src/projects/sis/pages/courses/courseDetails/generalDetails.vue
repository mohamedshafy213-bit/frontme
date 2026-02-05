<template>
    <div class="flex flex-col gap-6 py-4 px-1 w-full h-full">
        <!-- Course Hero Section -->
        <div class="relative bg-surface-0 dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 overflow-hidden">
            <Button 
                    class="absolute! z-10 top-2 start-2 size-12 shrink-0 text-surface-900! dark:text-surface-0! bg-surface-0! dark:bg-surface-900! rounded-full! shadow-sm border border-surface-200 dark:border-surface-700!" 
                    @click="router.push('/sis/courses')"
                    rounded
                    v-tooltip.top="$t('sis.course.back')"
                >
                    <ArrowRight v-if="locale === 'ar'" class="w-5 h-5" />
                    <ArrowLeft v-else class="w-5 h-5" />
                </Button>
            <div class="flex flex-col lg:flex-row gap-6 p-6">
                <!-- Course Visual/Thumbnail -->
                <div class="w-full lg:w-80 xl:w-96 h-64 lg:h-auto shrink-0 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 dark:from-primary-600 dark:to-primary-800 flex items-center justify-center relative overflow-hidden">
                    <div class="absolute inset-0 opacity-10">
                        <div class="absolute inset-0" style="background-image: repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.1) 10px, rgba(255,255,255,0.1) 20px);"></div>
                    </div>
                    <div class="relative z-10 flex flex-col items-center justify-center gap-3">
                        <div class="w-24 h-24 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
                            <BookOpen class="w-12 h-12 text-white" />
                        </div>

                    </div>
                </div>

                <!-- Course Information -->
                <div class="flex-1 flex flex-col gap-4">
                    <!-- Course Title -->
                    <div>
                        <h2 class="text-3xl font-bold text-surface-900 dark:text-surface-0 mb-2">
                            {{ courseCode }} - {{ courseName }}
                        </h2>
                        <p
                            v-if="courseStore.selectedCourse?.description"
                            class="text-base text-surface-600 dark:text-surface-400 leading-relaxed"
                        >
                            {{ courseStore.selectedCourse.description }}
                        </p>
                        <p
                            v-else
                            class="text-base text-surface-500 dark:text-surface-500 italic"
                        >
                            {{ $t("sis.course.noDescription") }}
                        </p>
                    </div>

                    <!-- Course Statistics -->
                    <div class="flex flex-wrap items-center gap-4 pt-2 border-t border-surface-200 dark:border-surface-700">
                        <!-- Credit Hours -->
                        <div class="flex items-center gap-2 text-surface-700 dark:text-surface-300">
                            <Clock class="w-4 h-4 text-surface-500 dark:text-surface-400" />
                            <span class="text-sm font-medium">
                                {{ courseHours }} {{ $t("sis.course.courseHours") }}
                            </span>
                        </div>

                        <!-- Instructors Count -->
                        <div class="flex items-center gap-2 text-surface-700 dark:text-surface-300">
                            <span class="text-surface-500 dark:text-surface-400">|</span>
                            <GraduationCap class="w-4 h-4 text-surface-500 dark:text-surface-400" />
                            <span class="text-sm font-medium">
                                {{ courseStore.instructors.length }} {{ $t("sis.course.instructors") }}
                            </span>
                        </div>

                        <!-- Academic Levels Count -->
                        <div class="flex items-center gap-2 text-surface-700 dark:text-surface-300">
                            <span class="text-surface-500 dark:text-surface-400">|</span>
                            <BookOpen class="w-4 h-4 text-surface-500 dark:text-surface-400" />
                            <span class="text-sm font-medium">
                                {{ courseStore.academicLevels.length }} {{ $t("sis.course.academicLevels") }}
                            </span>
                        </div>

                        <!-- Grade Scale -->
                        <div
                            v-if="courseStore.selectedCourse?.gradeScaleTitle"
                            class="flex items-center gap-2 text-surface-700 dark:text-surface-300"
                        >
                            <span class="text-surface-500 dark:text-surface-400">|</span>
                            <span class="text-sm font-medium">
                                {{ $t("sis.course.gradeScale") }}: {{ courseStore.selectedCourse.gradeScaleTitle }}
                            </span>
                        </div>

                        <!-- Maximum Degree -->
                        <div
                            v-if="courseStore.selectedCourse?.maximumDegree"
                            class="flex items-center gap-2 text-surface-700 dark:text-surface-300"
                        >
                            <span class="text-surface-500 dark:text-surface-400">|</span>
                            <span class="text-sm font-medium">
                                {{ $t("sis.course.maximumDegree") }}: {{ courseStore.selectedCourse.maximumDegree }}
                            </span>
                        </div>
                    </div>

                    <!-- Course Status Badges -->
                    <div class="flex flex-wrap gap-2 pt-2">
                        <span
                            v-if="courseStore.selectedCourse?.isActive"
                            class="text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-3 py-1.5 rounded-md text-sm font-semibold"
                        >
                            {{ $t("active") }}
                        </span>
                        <span
                            v-else
                            class="text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 px-3 py-1.5 rounded-md text-sm font-semibold"
                        >
                            {{ $t("inactive") }}
                        </span>
                        <span
                            :class="courseStore.selectedCourse?.isYearFail 
                                ? 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30' 
                                : 'text-surface-600 dark:text-surface-400 bg-surface-100 dark:bg-surface-800'"
                            class="px-3 py-1.5 rounded-md text-sm font-semibold"
                        >
                            {{ $t("sis.course.isYearFail") }}: {{ courseStore.selectedCourse?.isYearFail ? $t("yes") : $t("no") }}
                        </span>
                        <span
                            :class="courseStore.selectedCourse?.isGraduationRequired 
                                ? 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30' 
                                : 'text-surface-600 dark:text-surface-400 bg-surface-100 dark:bg-surface-800'"
                            class="px-3 py-1.5 rounded-md text-sm font-semibold"
                        >
                            {{ $t("sis.course.isGraduationRequired") }}: {{ courseStore.selectedCourse?.isGraduationRequired ? $t("yes") : $t("no") }}
                        </span>
                        <span
                            :class="courseStore.selectedCourse?.includeInGpa 
                                ? 'text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30' 
                                : 'text-surface-600 dark:text-surface-400 bg-surface-100 dark:bg-surface-800'"
                            class="px-3 py-1.5 rounded-md text-sm font-semibold"
                        >
                            {{ $t("sis.course.includeInGpa") }}: {{ courseStore.selectedCourse?.includeInGpa ? $t("yes") : $t("no") }}
                        </span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Lists Section -->
        <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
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

            <!-- Degree Divisions List -->
            <div class="flex flex-col gap-4 bg-surface-0 dark:bg-surface-900 rounded-xl p-4 shadow-sm border border-surface-200 dark:border-surface-700">
                <div class="flex items-center justify-between">
                    <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0">
                        {{ $t("sis.course.degreeDivisions") }}
                    </h3>
                    <Button
                        @click="addDegreeDivisionDialogVisible = true"
                        class="p-2 text-sm gap-2"
                        aria-label="Add Degree Division"
                    >
                        <Plus class="w-4 h-4" />
                        <span class="font-semibold">{{ $t("sis.course.addDegreeDivision") }}</span>
                    </Button>
                </div>

                <!-- Percentage Total Indicator -->
                <div
                    class="flex items-center justify-between p-3 rounded-lg"
                    :class="
                        totalPercentage === 100
                            ? 'bg-green-100 dark:bg-green-900/30 border border-green-200 dark:border-green-800'
                            : 'bg-orange-100 dark:bg-orange-900/30 border border-orange-200 dark:border-orange-800'
                    "
                >
                    <div class="flex items-center gap-2">
                        <CirclePercent
                            :class="
                                totalPercentage === 100
                                    ? 'text-green-600 dark:text-green-400'
                                    : 'text-orange-600 dark:text-orange-400'
                            "
                            class="w-4 h-4"
                        />
                        <span
                            class="text-sm font-semibold"
                            :class="
                                totalPercentage === 100
                                    ? 'text-green-700 dark:text-green-300'
                                    : 'text-orange-700 dark:text-orange-300'
                            "
                        >
                            {{ $t("sis.course.totalPercentage") }}: {{ totalPercentage }}%
                        </span>
                    </div>
                    <span
                        v-if="totalPercentage === 100"
                        class="text-xs font-medium text-green-700 dark:text-green-300"
                    >
                        {{ $t("sis.course.percentageComplete") }}
                    </span>
                    <span
                        v-else
                        class="text-xs font-medium text-orange-700 dark:text-orange-300"
                    >
                        {{ $t("sis.course.percentageIncomplete") }}
                    </span>
                </div>

                <LoadingSection v-if="courseStore.degreeDivisionsLoading" class="min-h-40" />
                <div
                    v-else-if="courseStore.degreeDivisions.length === 0"
                    class="flex flex-col items-center justify-center py-8 min-h-40"
                >
                    <CirclePercent class="w-10 h-10 text-surface-400" />
                    <p class="text-sm text-surface-500 dark:text-surface-400 mt-2">
                        {{ $t("sis.course.noDegreeDivisions") }}
                    </p>
                </div>
                <div v-else class="flex flex-col gap-3">
                    <div
                        v-for="division in courseStore.degreeDivisions"
                        :key="division.id"
                        class="flex items-center gap-3 p-3 rounded-lg bg-surface-50 dark:bg-surface-800 hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors"
                    >
                        <div
                            class="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center shrink-0"
                        >
                            <CirclePercent class="w-5 h-5 text-primary-600 dark:text-primary-400" />
                        </div>
                        <div class="flex-1 min-w-0">
                            <p class="font-semibold text-surface-900 dark:text-surface-0 truncate">
                                {{
                                    locale === "ar"
                                        ? division.lookupCourseDegreeDevisionNameAr
                                        : division.lookupCourseDegreeDevisionNameEn
                                }}
                            </p>
                            <p class="text-sm text-surface-500 dark:text-surface-400">
                                {{ division.percentage }}%
                            </p>
                        </div>
                        <DeleteButtonPrompt
                            :itemType="$t('sis.course.degreeDivision')"
                            :itemName="
                                locale === 'ar'
                                    ? division.lookupCourseDegreeDevisionNameAr
                                    : division.lookupCourseDegreeDevisionNameEn
                            "
                            :confirm="() => courseStore.deleteCourseDegreeDivision(division.id, courseId)"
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

        <!-- Add Degree Division Dialog -->
        <AddDegreeDivisionDialog
            v-model:visible="addDegreeDivisionDialogVisible"
            :courseId="courseId"
        />
    </div>
</template>

<script setup>
import { useCourseStore } from "@/projects/sis/stores/courseStore";
import AddInstructorDialog from "./AddInstructorDialog.vue";
import AddAcademicLevelDialog from "./AddAcademicLevelDialog.vue";
import AddDegreeDivisionDialog from "./AddDegreeDivisionDialog.vue";
const courseStore = useCourseStore();
const route = useRoute();
const router = useRouter();
const { locale } = useI18n();

const courseId = computed(() => route.params.courseId);
const addInstructorDialogVisible = ref(false);
const addAcademicLevelDialogVisible = ref(false);
const addDegreeDivisionDialogVisible = ref(false);

// Course name and code
const courseName = computed(() => {
    return courseStore.selectedCourse?.title || courseStore.selectedCourse?.name || "-";
});

const courseCode = computed(() => {
    return courseStore.selectedCourse?.code || null;
});

// Computed values for info cards
const enrolledStudentsCount = computed(() => {
    // This would come from an API call - placeholder for now
    return 0;
});

const courseHours = computed(() => {
    // This would come from course data - placeholder for now
    return courseStore.selectedCourse?.creditHours || 0;
});

// Total percentage for degree divisions
const totalPercentage = computed(() => {
    return courseStore.degreeDivisions.reduce(
        (sum, division) => sum + (division.percentage || 0),
        0
    );
});

// Fetch data when component mounts or courseId changes
watch(
    () => courseId.value,
    async (newId) => {
        if (newId) {
            //await courseStore.getCourseDetails(newId);
            courseStore.getInstructorsByCourseId(newId);
            courseStore.getAcademicLevelsByCourseId(newId);
            courseStore.getDegreeDivisionsByCourseId(newId);
        }
    },
    { immediate: true }
);

onMounted(async () => {
    if (courseId.value) {
        //await courseStore.getCourseDetails(courseId.value);
        courseStore.getInstructorsByCourseId(courseId.value);
        courseStore.getAcademicLevelsByCourseId(courseId.value);
        courseStore.getDegreeDivisionsByCourseId(courseId.value);
    }
});
</script>

<style scoped>
</style>
