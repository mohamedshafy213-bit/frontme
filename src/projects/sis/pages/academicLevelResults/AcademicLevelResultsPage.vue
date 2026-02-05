<template>
    <div class="flex flex-col gap-1 py-1 px-1 w-full h-full">
        <!-- Page Header -->
        <!-- <div class="flex items-center justify-between">
            <div>
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.academicLevelResults.title") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.academicLevelResults.subtitle") }}
                </p>
            </div>
        </div> -->

        <!-- Filters Section -->
        <div
            class="bg-surface-50 dark:bg-surface-800 rounded-xl p-2 border border-surface-200 dark:border-surface-700"
        >
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                <!-- University Dropdown (Mandatory) -->
                <div class="flex flex-col gap-1">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t("sis.academicLevelResults.filters.university") }}
                    </label>
                    <Select
                        v-model="resultsStore.selectedUniversityId"
                        :options="universities"
                        optionLabel="label"
                        optionValue="id"
                        :placeholder="$t('sis.academicLevelResults.filters.selectUniversity')"
                        class="w-full"
                        :class="{ 'ring-2 ring-red-500': validationErrors.university }"
                        @change="onUniversityChange"
                    />
                    <span v-if="validationErrors.university" class="text-xs text-red-500">
                        {{ $t("sis.academicLevelResults.filters.required") }}
                    </span>
                </div>

                <!-- Academic Year Dropdown (Mandatory) -->
                <div class="flex flex-col gap-1">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t("sis.academicLevelResults.filters.academicYear") }}
                    </label>
                    <Select
                        v-model="resultsStore.selectedAcademicYearId"
                        :options="academicYears"
                        optionLabel="label"
                        optionValue="id"
                        :placeholder="$t('sis.academicLevelResults.filters.selectAcademicYear')"
                        class="w-full"
                        :class="{ 'ring-2 ring-red-500': validationErrors.academicYear }"
                    />
                    <span v-if="validationErrors.academicYear" class="text-xs text-red-500">
                        {{ $t("sis.academicLevelResults.filters.required") }}
                    </span>
                </div>

                <!-- Academic Level Dropdown (Mandatory) -->
                <div class="flex flex-col gap-1">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t("sis.academicLevelResults.filters.academicLevel") }}
                    </label>
                    <Select
                        v-model="resultsStore.selectedAcademicLevelId"
                        :options="academicLevels"
                        optionLabel="label"
                        optionValue="id"
                        :placeholder="$t('sis.academicLevelResults.filters.selectAcademicLevel')"
                        class="w-full"
                        :class="{ 'ring-2 ring-red-500': validationErrors.academicLevel }"
                        @change="onAcademicLevelChange"
                    />
                    <span v-if="validationErrors.academicLevel" class="text-xs text-red-500">
                        {{ $t("sis.academicLevelResults.filters.required") }}
                    </span>
                </div>

                <!-- Academic Level Iteration Dropdown (Mandatory) -->
                <div class="flex flex-col gap-1">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t("sis.academicLevelResults.filters.iteration") }}
                    </label>
                    <Select
                        v-model="resultsStore.selectedAcademicLevelIterationId"
                        :options="iterations"
                        optionLabel="label"
                        optionValue="id"
                        :placeholder="$t('sis.academicLevelResults.filters.selectIteration')"
                        class="w-full"
                        :class="{ 'ring-2 ring-red-500': validationErrors.iteration }"
                        :disabled="!resultsStore.selectedUniversityId || !resultsStore.selectedAcademicLevelId || resultsStore.iterationsLoading"
                        :loading="resultsStore.iterationsLoading"
                    />
                    <span v-if="validationErrors.iteration" class="text-xs text-red-500">
                        {{ $t("sis.academicLevelResults.filters.required") }}
                    </span>
                </div>

                <!-- Section Dropdown (Optional) -->
                <div class="flex flex-col gap-1">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("sis.academicLevelResults.filters.section") }}
                    </label>
                    <Select
                        v-model="resultsStore.selectedSectionId"
                        :options="sections"
                        optionLabel="label"
                        optionValue="id"
                        :placeholder="$t('sis.academicLevelResults.filters.selectSection')"
                        class="w-full"
                        :disabled="!resultsStore.selectedAcademicLevelId"
                        showClear
                    />
                </div>

                <!-- Search Button -->
                <div class="flex items-end">
                    <Button
                        class="w-full gap-2"
                        :loading="resultsStore.loading"
                        @click="handleSearch"
                    >
                        <Search class="w-4 h-4" />
                        <span>{{ $t("sis.academicLevelResults.filters.search") }}</span>
                    </Button>
                </div>
            </div>
        </div>

        <!-- Results Section -->
        <div class="flex-1 min-h-0">
            <!-- Loading State -->
            <div
                v-if="resultsStore.loading"
                class="h-full flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
            >
                <div class="flex flex-col gap-4 items-center">
                    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                    <span class="text-surface-600 dark:text-surface-400">{{ $t("loading") }}</span>
                </div>
            </div>

            <!-- No Results State -->
            <div
                v-else-if="!resultsStore.results && resultsStore.searched"
                class="h-full flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
            >
                <div class="flex flex-col gap-4 items-center">
                    <FileQuestion class="w-10 h-10 text-surface-500" />
                    <h2 class="text-xl font-bold dark:text-white">
                        {{ $t("sis.academicLevelResults.noResults") }}
                    </h2>
                    <p class="text-sm text-surface-500 dark:text-surface-400">
                        {{ $t("sis.academicLevelResults.noResultsDescription") }}
                    </p>
                </div>
            </div>

            <!-- Initial State (No search yet) -->
            <div
                v-else-if="!resultsStore.results && !resultsStore.searched"
                class="h-full flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
            >
                <div class="flex flex-col gap-4 items-center">
                    <GraduationCap class="w-10 h-10 text-surface-500" />
                    <h2 class="text-xl font-bold dark:text-white">
                        {{ $t("sis.academicLevelResults.title") }}
                    </h2>
                    <p class="text-sm text-surface-500 dark:text-surface-400">
                        {{ $t("sis.academicLevelResults.noResultsDescription") }}
                    </p>
                </div>
            </div>

            <!-- Results Table -->
            <ResultsTable v-else :data="resultsStore.results" />
        </div>
    </div>
</template>

<script setup>
import ResultsTable from "./ResultsTable.vue";
import { useAcademicLevelResultsStore } from "@/projects/sis/stores/academicLevelResultsStore";
import { useSectionStore } from "@/projects/sis/stores/sectionStore";
import { useAcademicYearStore } from "@/projects/sis/stores/academicYearStore";

const { locale } = useI18n();
const resultsStore = useAcademicLevelResultsStore();
const sectionStore = useSectionStore();
const academicYearStore = useAcademicYearStore();

// Validation state
const validationErrors = ref({
    university: false,
    academicYear: false,
    academicLevel: false,
    iteration: false,
});

// Helper to get localized name
const getLocalizedName = (item) => {
    if (!item) return "";
    if (locale.value === "ar") {
        return item.nameAr || item.nameEn || item.name || item.title || "";
    }
    return item.nameEn || item.nameAr || item.name || item.title || "";
};

// Computed properties for dropdown options with localized labels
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
    return (resultsStore.iterations || []).map((item) => ({
        ...item,
        label: item.name || getLocalizedName(item),
    }));
});

// Handle university change
const onUniversityChange = async () => {
    resultsStore.selectedAcademicLevelId = null;
    resultsStore.selectedAcademicLevelIterationId = null;
    resultsStore.selectedSectionId = null;
    resultsStore.iterations = [];
    
    // If academic level is already selected, reload iterations
    if (resultsStore.selectedUniversityId && resultsStore.selectedAcademicLevelId) {
        await resultsStore.getIterations();
    }
};

// Handle academic level change - load iterations
const onAcademicLevelChange = async () => {
    resultsStore.selectedAcademicLevelIterationId = null;
    resultsStore.selectedSectionId = null;
    resultsStore.iterations = [];
    
    if (resultsStore.selectedUniversityId && resultsStore.selectedAcademicLevelId) {
        await resultsStore.getIterations();
    }
};

// Validate filters
const validateFilters = () => {
    validationErrors.value = {
        university: !resultsStore.selectedUniversityId,
        academicYear: !resultsStore.selectedAcademicYearId,
        academicLevel: !resultsStore.selectedAcademicLevelId,
        iteration: !resultsStore.selectedAcademicLevelIterationId,
    };
    return !Object.values(validationErrors.value).some((v) => v);
};

// Handle search
const handleSearch = async () => {
    if (!validateFilters()) {
        return;
    }
    await resultsStore.searchResults();
};

// Watch for changes to university and academic level to load iterations
watch(
    [() => resultsStore.selectedUniversityId, () => resultsStore.selectedAcademicLevelId],
    async ([universityId, academicLevelId]) => {
        if (universityId && academicLevelId) {
            await resultsStore.getIterations();
        } else {
            resultsStore.iterations = [];
            resultsStore.selectedAcademicLevelIterationId = null;
        }
    }
);

// Load data on mount
onMounted(async () => {
    await Promise.all([
        sectionStore.getUniversities(),
        sectionStore.getAcademicLevels(),
        academicYearStore.getAcademicYears(),
        sectionStore.getSections(),
    ]);
});

// Cleanup on unmount
onUnmounted(() => {
    resultsStore.resetFilters();
});
</script>

