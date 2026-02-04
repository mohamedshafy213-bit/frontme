<template>
    <div class="flex flex-col gap-1 py-1 px-1 w-full h-full">
        <!-- Filters Section -->
        <div
            class="bg-surface-50 dark:bg-surface-800 rounded-xl p-2 border border-surface-200 dark:border-surface-700"
        >
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4">
                <!-- University Dropdown (Mandatory) -->
                <div class="flex flex-col gap-1">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t("sis.courseGradeAnalysis.filters.university") }}
                    </label>
                    <Select
                        v-model="analysisStore.selectedUniversityId"
                        :options="universities"
                        optionLabel="label"
                        optionValue="id"
                        :placeholder="$t('sis.courseGradeAnalysis.filters.selectUniversity')"
                        class="w-full"
                        :class="{ 'ring-2 ring-red-500': validationErrors.university }"
                        @change="onUniversityChange"
                    />
                    <span v-if="validationErrors.university" class="text-xs text-red-500">
                        {{ $t("sis.courseGradeAnalysis.filters.required") }}
                    </span>
                </div>

                <!-- Academic Year Dropdown (Mandatory) -->
                <div class="flex flex-col gap-1">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t("sis.courseGradeAnalysis.filters.academicYear") }}
                    </label>
                    <Select
                        v-model="analysisStore.selectedAcademicYearId"
                        :options="academicYears"
                        optionLabel="label"
                        optionValue="id"
                        :placeholder="$t('sis.courseGradeAnalysis.filters.selectAcademicYear')"
                        class="w-full"
                        :class="{ 'ring-2 ring-red-500': validationErrors.academicYear }"
                    />
                    <span v-if="validationErrors.academicYear" class="text-xs text-red-500">
                        {{ $t("sis.courseGradeAnalysis.filters.required") }}
                    </span>
                </div>

                <!-- Academic Level Dropdown (Mandatory) -->
                <div class="flex flex-col gap-1">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t("sis.courseGradeAnalysis.filters.academicLevel") }}
                    </label>
                    <Select
                        v-model="analysisStore.selectedAcademicLevelId"
                        :options="academicLevels"
                        optionLabel="label"
                        optionValue="id"
                        :placeholder="$t('sis.courseGradeAnalysis.filters.selectAcademicLevel')"
                        class="w-full"
                        :class="{ 'ring-2 ring-red-500': validationErrors.academicLevel }"
                        @change="onAcademicLevelChange"
                    />
                    <span v-if="validationErrors.academicLevel" class="text-xs text-red-500">
                        {{ $t("sis.courseGradeAnalysis.filters.required") }}
                    </span>
                </div>

                <!-- Academic Level Iteration Dropdown (Mandatory) -->
                <div class="flex flex-col gap-1">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t("sis.courseGradeAnalysis.filters.iteration") }}
                    </label>
                    <Select
                        v-model="analysisStore.selectedAcademicLevelIterationId"
                        :options="iterations"
                        optionLabel="label"
                        optionValue="id"
                        :placeholder="$t('sis.courseGradeAnalysis.filters.selectIteration')"
                        class="w-full"
                        :class="{ 'ring-2 ring-red-500': validationErrors.iteration }"
                        :disabled="!analysisStore.selectedUniversityId || !analysisStore.selectedAcademicLevelId || analysisStore.iterationsLoading"
                        :loading="analysisStore.iterationsLoading"
                    />
                    <span v-if="validationErrors.iteration" class="text-xs text-red-500">
                        {{ $t("sis.courseGradeAnalysis.filters.required") }}
                    </span>
                </div>

                <!-- Section Dropdown (Optional) -->
                <div class="flex flex-col gap-1">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("sis.courseGradeAnalysis.filters.section") }}
                    </label>
                    <Select
                        v-model="analysisStore.selectedSectionId"
                        :options="sections"
                        optionLabel="label"
                        optionValue="id"
                        :placeholder="$t('sis.courseGradeAnalysis.filters.selectSection')"
                        class="w-full"
                        :disabled="!analysisStore.selectedAcademicLevelId"
                        showClear
                    />
                </div>

                <!-- Courses MultiSelect (Optional) -->
                <div class="flex flex-col gap-1">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("sis.courseGradeAnalysis.filters.courses") }}
                    </label>
                    <MultiSelect
                        v-model="analysisStore.selectedCourseIds"
                        :options="courses"
                        optionLabel="label"
                        optionValue="id"
                        :placeholder="$t('sis.courseGradeAnalysis.filters.selectCourses')"
                        class="w-full"
                        :disabled="!analysisStore.selectedUniversityId || analysisStore.coursesLoading"
                        :loading="analysisStore.coursesLoading"
                        display="chip"
                        :maxSelectedLabels="3"
                        filter
                    />
                </div>

                <!-- Search Button -->
                <div class="flex items-end">
                    <Button
                        class="w-full gap-2"
                        :loading="analysisStore.loading"
                        @click="handleSearch"
                    >
                        <Search class="w-4 h-4" />
                        <span>{{ $t("sis.courseGradeAnalysis.filters.search") }}</span>
                    </Button>
                </div>
            </div>
        </div>

        <!-- Results Section -->
        <div class="flex-1 min-h-0 overflow-auto">
            <!-- Loading State -->
            <div
                v-if="analysisStore.loading"
                class="h-full flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
            >
                <div class="flex flex-col gap-4 items-center">
                    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                    <span class="text-surface-600 dark:text-surface-400">{{ $t("loading") }}</span>
                </div>
            </div>

            <!-- No Results State -->
            <div
                v-else-if="!analysisStore.results && analysisStore.searched"
                class="h-full flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
            >
                <div class="flex flex-col gap-4 items-center">
                    <FileQuestion class="w-10 h-10 text-surface-500" />
                    <h2 class="text-xl font-bold dark:text-white">
                        {{ $t("sis.courseGradeAnalysis.noResults") }}
                    </h2>
                    <p class="text-sm text-surface-500 dark:text-surface-400">
                        {{ $t("sis.courseGradeAnalysis.noResultsDescription") }}
                    </p>
                </div>
            </div>

            <!-- Initial State (No search yet) -->
            <div
                v-else-if="!analysisStore.results && !analysisStore.searched"
                class="h-full flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
            >
                <div class="flex flex-col gap-4 items-center">
                    <BarChart3 class="w-10 h-10 text-surface-500" />
                    <h2 class="text-xl font-bold dark:text-white">
                        {{ $t("sis.courseGradeAnalysis.title") }}
                    </h2>
                    <p class="text-sm text-surface-500 dark:text-surface-400">
                        {{ $t("sis.courseGradeAnalysis.selectFilters") }}
                    </p>
                </div>
            </div>

            <!-- Results Grid -->
            <div v-else class="p-4 bg-surface-50 dark:bg-surface-900 rounded-2xl">
                <!-- Header -->
                <div class="mb-4 text-center" dir="rtl">
                    <h1 class="text-xl font-bold text-surface-800 dark:text-white">
                        {{ analysisStore.results?.meta?.title }}
                    </h1>
                    <p class="text-sm text-surface-600 dark:text-surface-400">
                        {{ $t("sis.courseGradeAnalysis.forLevel") }} {{ analysisStore.results?.meta?.academicLevel }} - 
                        {{ $t("sis.courseGradeAnalysis.iteration") }} {{ analysisStore.results?.meta?.iteration }} - 
                        {{ $t("sis.courseGradeAnalysis.year") }} {{ analysisStore.results?.meta?.academicYear }}
                    </p>
                </div>

                <!-- Courses Grid -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <CourseGradeCard
                        v-for="course in analysisStore.results?.courses"
                        :key="course.courseId"
                        :course="course"
                    />
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import CourseGradeCard from "./CourseGradeCard.vue";
import { useCourseGradeAnalysisStore } from "@/projects/sis/stores/courseGradeAnalysisStore";
import { useSectionStore } from "@/projects/sis/stores/sectionStore";
import { useAcademicYearStore } from "@/projects/sis/stores/academicYearStore";

const { locale } = useI18n();
const analysisStore = useCourseGradeAnalysisStore();
const sectionStore = useSectionStore();
const academicYearStore = useAcademicYearStore();

const validationErrors = ref({
    university: false,
    academicYear: false,
    academicLevel: false,
    iteration: false,
});

const getLocalizedName = (item) => {
    if (!item) return "";
    if (locale.value === "ar") {
        return item.nameAr || item.nameEn || item.name || item.title || "";
    }
    return item.nameEn || item.nameAr || item.name || item.title || "";
};

const universities = computed(() => {
    return (sectionStore.universities || []).map((item) => ({
        ...item,
        label: getLocalizedName(item),
    }));
});

const academicYears = computed(() => {
    return (academicYearStore.academicYears || []).map((item) => ({
        ...item,
        label: item.title || getLocalizedName(item),
    }));
});

const academicLevels = computed(() => {
    return (sectionStore.academicLevels || []).map((item) => ({
        ...item,
        label: getLocalizedName(item),
    }));
});

const sections = computed(() => {
    return (sectionStore.sections || []).map((item) => ({
        ...item,
        label: item.name || getLocalizedName(item),
    }));
});

const iterations = computed(() => {
    return (analysisStore.iterations || []).map((item) => ({
        ...item,
        label: item.name || getLocalizedName(item),
    }));
});

const courses = computed(() => {
    return (analysisStore.courses || []).map((item) => ({
        ...item,
        label: item.title ? `${item.code || ''} - ${item.title}` : getLocalizedName(item),
    }));
});

const onUniversityChange = async () => {
    analysisStore.selectedAcademicLevelId = null;
    analysisStore.selectedAcademicLevelIterationId = null;
    analysisStore.selectedSectionId = null;
    analysisStore.selectedCourseIds = [];
    analysisStore.iterations = [];
    
    if (analysisStore.selectedUniversityId) {
        await analysisStore.getCourses();
    }
    
    if (analysisStore.selectedUniversityId && analysisStore.selectedAcademicLevelId) {
        await analysisStore.getIterations();
    }
};

const onAcademicLevelChange = async () => {
    analysisStore.selectedAcademicLevelIterationId = null;
    analysisStore.selectedSectionId = null;
    analysisStore.iterations = [];
    
    if (analysisStore.selectedUniversityId && analysisStore.selectedAcademicLevelId) {
        await analysisStore.getIterations();
    }
};

const validateFilters = () => {
    validationErrors.value = {
        university: !analysisStore.selectedUniversityId,
        academicYear: !analysisStore.selectedAcademicYearId,
        academicLevel: !analysisStore.selectedAcademicLevelId,
        iteration: !analysisStore.selectedAcademicLevelIterationId,
    };
    return !Object.values(validationErrors.value).some((v) => v);
};

const handleSearch = async () => {
    if (!validateFilters()) {
        return;
    }
    await analysisStore.searchResults();
};

watch(
    [() => analysisStore.selectedUniversityId, () => analysisStore.selectedAcademicLevelId],
    async ([universityId, academicLevelId]) => {
        if (universityId && academicLevelId) {
            await analysisStore.getIterations();
        } else {
            analysisStore.iterations = [];
            analysisStore.selectedAcademicLevelIterationId = null;
        }
    }
);

onMounted(async () => {
    await Promise.all([
        sectionStore.getUniversities(),
        sectionStore.getAcademicLevels(),
        academicYearStore.getAcademicYears(),
        sectionStore.getSections(),
    ]);
});

onUnmounted(() => {
    analysisStore.resetFilters();
});
</script>
