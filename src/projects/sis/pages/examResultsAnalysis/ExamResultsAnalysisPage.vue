<template>
    <div class="p-4 space-y-6" dir="rtl">
        <!-- Page Header -->
        <div class="flex items-center justify-between">
            <div>
                <h1 class="text-2xl font-bold text-surface-800 dark:text-surface-100">
                    {{ $t("sis.examResultsAnalysis.title") }}
                </h1>
                <p class="text-surface-500 dark:text-surface-400 mt-1">
                    {{ $t("sis.examResultsAnalysis.subtitle") }}
                </p>
            </div>
        </div>

        <!-- Filters Section -->
        <div class="bg-white dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700 p-4">
            <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <!-- University -->
                <div>
                    <label class="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1 required">
                        {{ $t("sis.examResultsAnalysis.filters.university") }}
                    </label>
                    <Select
                        v-model="store.selectedUniversityId"
                        :options="universities"
                        optionLabel="label"
                        optionValue="id"
                        :placeholder="$t('sis.examResultsAnalysis.filters.selectUniversity')"
                        class="w-full"
                        @change="onUniversityChange"
                        showClear
                    />
                    <small v-if="validationErrors.university" class="text-red-500">{{ validationErrors.university }}</small>
                </div>

                <!-- Academic Year -->
                <div>
                    <label class="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1 required">
                        {{ $t("sis.examResultsAnalysis.filters.academicYear") }}
                    </label>
                    <Select
                        v-model="store.selectedAcademicYearId"
                        :options="academicYears"
                        optionLabel="label"
                        optionValue="id"
                        :placeholder="$t('sis.examResultsAnalysis.filters.selectAcademicYear')"
                        class="w-full"
                        :disabled="!store.selectedUniversityId"
                        @change="onAcademicYearChange"
                        showClear
                    />
                    <small v-if="validationErrors.academicYear" class="text-red-500">{{ validationErrors.academicYear }}</small>
                </div>

                <!-- Academic Level -->
                <div>
                    <label class="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1 required">
                        {{ $t("sis.examResultsAnalysis.filters.academicLevel") }}
                    </label>
                    <Select
                        v-model="store.selectedAcademicLevelId"
                        :options="academicLevels"
                        optionLabel="label"
                        optionValue="id"
                        :placeholder="$t('sis.examResultsAnalysis.filters.selectAcademicLevel')"
                        class="w-full"
                        :disabled="!store.selectedAcademicYearId"
                        @change="onAcademicLevelChange"
                        showClear
                    />
                    <small v-if="validationErrors.academicLevel" class="text-red-500">{{ validationErrors.academicLevel }}</small>
                </div>

                <!-- Iteration -->
                <div>
                    <label class="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1 required">
                        {{ $t("sis.examResultsAnalysis.filters.iteration") }}
                    </label>
                    <Select
                        v-model="store.selectedIterationId"
                        :options="iterationOptions"
                        optionLabel="label"
                        optionValue="id"
                        :placeholder="$t('sis.examResultsAnalysis.filters.selectIteration')"
                        class="w-full"
                        :disabled="!store.selectedAcademicLevelId"
                        showClear
                    />
                    <small v-if="validationErrors.iteration" class="text-red-500">{{ validationErrors.iteration }}</small>
                </div>

                <!-- Section -->
                <div>
                    <label class="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1">
                        {{ $t("sis.examResultsAnalysis.filters.section") }}
                    </label>
                    <Select
                        v-model="store.selectedSectionId"
                        :options="sections"
                        optionLabel="label"
                        optionValue="id"
                        :placeholder="$t('sis.examResultsAnalysis.filters.selectSection')"
                        class="w-full"
                        :disabled="!store.selectedIterationId"
                        showClear
                    />
                </div>

                <!-- Courses MultiSelect -->
                <div>
                    <label class="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1">
                        {{ $t("sis.examResultsAnalysis.filters.courses") }}
                    </label>
                    <MultiSelect
                        v-model="store.selectedCourseIds"
                        :options="courseStore.courses"
                        optionLabel="title"
                        optionValue="id"
                        :placeholder="$t('sis.examResultsAnalysis.filters.selectCourses')"
                        class="w-full"
                        :disabled="!store.selectedIterationId"
                        :maxSelectedLabels="2"
                        filter
                    />
                </div>
            </div>

            <!-- Search Button -->
            <div class="flex justify-start mt-4">
                <Button
                    :label="$t('sis.examResultsAnalysis.filters.search')"
                    icon="pi pi-search"
                    @click="handleSearch"
                    :loading="store.isLoading"
                    class="px-6"
                />
            </div>
        </div>

        <!-- Loading State -->
        <div v-if="store.isLoading" class="flex justify-center py-12">
            <ProgressSpinner style="width: 50px; height: 50px" />
        </div>

        <!-- Results Section -->
        <div v-else-if="store.hasResults" class="space-y-6">
            <!-- Meta Header -->
            <div class="bg-gradient-to-l from-primary-600 to-primary-500 rounded-xl p-4 text-white">
                <h2 class="text-xl font-bold">تحليل نتائج الامتحان</h2>
                <p class="text-white/80 mt-1">
                    {{ store.meta?.AcademicLevelName || store.meta?.academicLevelName }} - 
                    {{ store.meta?.IterationName || store.meta?.iterationName }} - 
                    {{ store.meta?.AcademicYearName || store.meta?.academicYearName }}
                </p>
                <p class="text-white/70 text-sm mt-1">
                    إجمالي الطلاب: {{ store.meta?.TotalStudents || store.meta?.totalStudents }}
                </p>
            </div>

            <!-- Section 1: Course Pass Rates -->
            <div class="bg-white dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700 overflow-hidden">
                <div class="bg-surface-100 dark:bg-surface-700 px-4 py-3 border-b border-surface-200 dark:border-surface-600">
                    <h3 class="text-lg font-bold text-surface-800 dark:text-surface-100">
                        أولاً نسب النجاح للمواد
                    </h3>
                </div>
                <div class="overflow-x-auto p-4">
                    <table class="w-full border-collapse text-base">
                        <thead>
                            <tr>
                                <th class="border border-surface-300 dark:border-surface-600 px-3 py-2 bg-surface-100 dark:bg-surface-700 text-right font-bold">البيان</th>
                                <template v-for="(course, idx) in getCourseNames()" :key="idx">
                                    <th colspan="2" class="border border-surface-300 dark:border-surface-600 px-3 py-2 bg-surface-100 dark:bg-surface-700 text-center font-bold">
                                        {{ course }}
                                    </th>
                                </template>
                            </tr>
                            <tr>
                                <th class="border border-surface-300 dark:border-surface-600 px-3 py-1 bg-surface-50 dark:bg-surface-600"></th>
                                <template v-for="(course, idx) in getCourseNames()" :key="'sub-' + idx">
                                    <th class="border border-surface-300 dark:border-surface-600 px-2 py-1 bg-surface-50 dark:bg-surface-600 text-center text-sm">العدد</th>
                                    <th class="border border-surface-300 dark:border-surface-600 px-2 py-1 bg-surface-50 dark:bg-surface-600 text-center text-sm">النسبة</th>
                                </template>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="row in store.coursePassRates" :key="row.Grade || row.grade" :class="getRowClass(row.Grade || row.grade)">
                                <td class="border border-surface-300 dark:border-surface-600 px-3 py-2 font-semibold">
                                    {{ row.Grade || row.grade }}
                                </td>
                                <template v-for="(cell, cidx) in (row.Courses || row.courses)" :key="cidx">
                                    <td class="border border-surface-300 dark:border-surface-600 px-2 py-2 text-center">
                                        {{ cell.Count ?? cell.count ?? 0 }}
                                    </td>
                                    <td class="border border-surface-300 dark:border-surface-600 px-2 py-2 text-center">
                                        %{{ cell.Percentage ?? cell.percentage ?? 0 }}
                                    </td>
                                </template>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Section 2: Passing Students -->
            <div class="bg-white dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700 overflow-hidden">
                <div class="bg-emerald-100 dark:bg-emerald-900/30 px-4 py-3 border-b border-surface-200 dark:border-surface-600">
                    <h3 class="text-lg font-bold text-emerald-800 dark:text-emerald-300">
                        ثانياً الطلبة الناجحون
                    </h3>
                </div>
                <div class="overflow-x-auto p-4">
                    <table class="w-full border-collapse text-base">
                        <thead>
                            <tr>
                                <th class="border border-surface-300 dark:border-surface-600 px-3 py-2 bg-surface-100 dark:bg-surface-700 text-right font-bold">البيان</th>
                                <th v-for="item in store.passingStudents" :key="item.Grade || item.grade" class="border border-surface-300 dark:border-surface-600 px-3 py-2 bg-surface-100 dark:bg-surface-700 text-center font-bold">
                                    {{ item.Grade || item.grade }}
                                </th>
                                <th class="border border-surface-300 dark:border-surface-600 px-3 py-2 bg-emerald-200 dark:bg-emerald-800 text-center font-bold">الطلبة الناجحون</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td class="border border-surface-300 dark:border-surface-600 px-3 py-2 font-semibold">العدد</td>
                                <td v-for="item in store.passingStudents" :key="'count-' + (item.Grade || item.grade)" class="border border-surface-300 dark:border-surface-600 px-3 py-2 text-center">
                                    {{ item.Count ?? item.count ?? 0 }}
                                </td>
                                <td class="border border-surface-300 dark:border-surface-600 px-3 py-2 text-center bg-emerald-50 dark:bg-emerald-900/20 font-bold">
                                    {{ getTotalPassingCount() }}
                                </td>
                            </tr>
                            <tr>
                                <td class="border border-surface-300 dark:border-surface-600 px-3 py-2 font-semibold">النسبة</td>
                                <td v-for="item in store.passingStudents" :key="'pct-' + (item.Grade || item.grade)" class="border border-surface-300 dark:border-surface-600 px-3 py-2 text-center">
                                    %{{ item.Percentage ?? item.percentage ?? 0 }}
                                </td>
                                <td class="border border-surface-300 dark:border-surface-600 px-3 py-2 text-center bg-emerald-50 dark:bg-emerald-900/20 font-bold">
                                    %{{ getTotalPassingPercentage() }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Section 3: Failing Students -->
            <div v-if="store.failingStudents" class="bg-white dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700 overflow-hidden">
                <div class="bg-red-100 dark:bg-red-900/30 px-4 py-3 border-b border-surface-200 dark:border-surface-600">
                    <h3 class="text-lg font-bold text-red-800 dark:text-red-300">
                        ثالثاً الطلبة الراسبون
                    </h3>
                </div>
                <div class="overflow-x-auto p-4">
                    <table class="w-full border-collapse text-base">
                        <thead>
                            <tr>
                                <th class="border border-surface-300 dark:border-surface-600 px-3 py-2 bg-surface-100 dark:bg-surface-700 text-right font-bold">البيان</th>
                                <th v-for="item in getFailingBreakdown()" :key="item.FailedCourseCount || item.failedCourseCount" class="border border-surface-300 dark:border-surface-600 px-3 py-2 bg-surface-100 dark:bg-surface-700 text-center font-bold">
                                    {{ item.Label || item.label }}
                                </th>
                                <th class="border border-surface-300 dark:border-surface-600 px-3 py-2 bg-red-200 dark:bg-red-800 text-center font-bold">الطلبة الراسبون</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td class="border border-surface-300 dark:border-surface-600 px-3 py-2 font-semibold">العدد</td>
                                <td v-for="item in getFailingBreakdown()" :key="'fcount-' + (item.FailedCourseCount || item.failedCourseCount)" class="border border-surface-300 dark:border-surface-600 px-3 py-2 text-center">
                                    {{ item.StudentCount ?? item.studentCount ?? 0 }}
                                </td>
                                <td class="border border-surface-300 dark:border-surface-600 px-3 py-2 text-center bg-red-50 dark:bg-red-900/20 font-bold">
                                    {{ store.failingStudents.TotalFailingStudents ?? store.failingStudents.totalFailingStudents ?? 0 }}
                                </td>
                            </tr>
                            <tr>
                                <td class="border border-surface-300 dark:border-surface-600 px-3 py-2 font-semibold">النسبة</td>
                                <td v-for="item in getFailingBreakdown()" :key="'fpct-' + (item.FailedCourseCount || item.failedCourseCount)" class="border border-surface-300 dark:border-surface-600 px-3 py-2 text-center">
                                    %{{ item.Percentage ?? item.percentage ?? 0 }}
                                </td>
                                <td class="border border-surface-300 dark:border-surface-600 px-3 py-2 text-center bg-red-50 dark:bg-red-900/20 font-bold">
                                    %{{ store.failingStudents.TotalPercentage ?? store.failingStudents.totalPercentage ?? 0 }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- No Results State -->
        <div v-else-if="store.hasSearched && !store.isLoading" class="flex flex-col items-center justify-center py-16 text-center">
            <BarChart3 class="w-16 h-16 text-surface-300 dark:text-surface-600 mb-4" />
            <h3 class="text-lg font-medium text-surface-600 dark:text-surface-400">
                {{ $t("sis.examResultsAnalysis.noResults") }}
            </h3>
            <p class="text-surface-500 dark:text-surface-500 mt-1">
                {{ $t("sis.examResultsAnalysis.noResultsDescription") }}
            </p>
        </div>

        <!-- Initial State -->
        <div v-else class="flex flex-col items-center justify-center py-16 text-center">
            <BarChart3 class="w-16 h-16 text-surface-300 dark:text-surface-600 mb-4" />
            <p class="text-surface-500 dark:text-surface-500">
                {{ $t("sis.examResultsAnalysis.selectFilters") }}
            </p>
        </div>
    </div>
</template>

<script setup>
import { useExamResultsAnalysisStore } from "@/projects/sis/stores/examResultsAnalysisStore.js";
import { useCourseStore } from "@/projects/sis/stores/courseStore.js";
import { useSectionStore } from "@/projects/sis/stores/sectionStore";
import { useAcademicYearStore } from "@/projects/sis/stores/academicYearStore";
import { apiGet, apiPost } from "@/utilities/fetchApi.js";
import ProgressSpinner from "primevue/progressspinner";

const store = useExamResultsAnalysisStore();
const courseStore = useCourseStore();
const sectionStore = useSectionStore();
const academicYearStore = useAcademicYearStore();
const { t, locale } = useI18n();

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

const iterationOptions = computed(() => {
    return (iterations.value || []).map((item) => ({
        ...item,
        label: item.name || getLocalizedName(item),
    }));
});

const iterations = ref([]);
const validationErrors = ref({});

onMounted(async () => {
    await Promise.all([
        sectionStore.getUniversities(),
        sectionStore.getAcademicLevels(),
        sectionStore.getSections(),
        academicYearStore.getAcademicYears()
    ]);
});

const onUniversityChange = async () => {
    store.selectedAcademicYearId = null;
    store.selectedAcademicLevelId = null;
    store.selectedIterationId = null;
    store.selectedSectionId = null;
    store.selectedCourseIds = [];
    iterations.value = [];
    // Universities loaded in onMounted
};

const onAcademicYearChange = async () => {
    store.selectedAcademicLevelId = null;
    store.selectedIterationId = null;
    store.selectedSectionId = null;
    store.selectedCourseIds = [];
    iterations.value = [];
    // Academic levels loaded in onMounted
};

const onAcademicLevelChange = async () => {
    store.selectedIterationId = null;
    store.selectedSectionId = null;
    store.selectedCourseIds = [];
    if (store.selectedAcademicLevelId && store.selectedUniversityId) {
        const response = await apiPost("/sis_api/AcademicLevelIteration/ByAcademicLevel", {
            academicLevelId: store.selectedAcademicLevelId,
            universityId: store.selectedUniversityId
        });
        
        let allIterations = response.data?.objects || [];
        
        // Filter by selected academic year if selected
        if (store.selectedAcademicYearId) {
            allIterations = allIterations.filter(i => 
                i.academicYearId === store.selectedAcademicYearId || 
                i.AcademicYearId === store.selectedAcademicYearId
            );
        }
        
        iterations.value = allIterations;
        await courseStore.getCourses();
    }
};

const validateFilters = () => {
    validationErrors.value = {};
    let isValid = true;

    if (!store.selectedUniversityId) {
        validationErrors.value.university = t("sis.examResultsAnalysis.filters.required");
        isValid = false;
    }
    if (!store.selectedAcademicYearId) {
        validationErrors.value.academicYear = t("sis.examResultsAnalysis.filters.required");
        isValid = false;
    }
    if (!store.selectedAcademicLevelId) {
        validationErrors.value.academicLevel = t("sis.examResultsAnalysis.filters.required");
        isValid = false;
    }
    if (!store.selectedIterationId) {
        validationErrors.value.iteration = t("sis.examResultsAnalysis.filters.required");
        isValid = false;
    }

    return isValid;
};

const handleSearch = async () => {
    if (validateFilters()) {
        await store.searchResults();
    }
};

const getCourseNames = () => {
    if (store.coursePassRates?.length > 0) {
        const firstRow = store.coursePassRates[0];
        const courses = firstRow.Courses || firstRow.courses || [];
        return courses.map(c => c.CourseName || c.courseName || "");
    }
    return [];
};

const getRowClass = (grade) => {
    if (grade === "ناجح") return "bg-emerald-50 dark:bg-emerald-900/20";
    if (grade === "F") return "bg-red-50 dark:bg-red-900/20";
    return "";
};

const getTotalPassingCount = () => {
    return store.passingStudents?.reduce((sum, item) => sum + (item.Count ?? item.count ?? 0), 0) || 0;
};

const getTotalPassingPercentage = () => {
    return store.passingStudents?.reduce((sum, item) => sum + (item.Percentage ?? item.percentage ?? 0), 0)?.toFixed(2) || 0;
};

const getFailingBreakdown = () => {
    return store.failingStudents?.ByFailedCourseCount || store.failingStudents?.byFailedCourseCount || [];
};
</script>

<style scoped>
</style>
