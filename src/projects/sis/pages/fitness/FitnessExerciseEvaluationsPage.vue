
<template>
    <div class="min-h-screen bg-surface-50 dark:bg-surface-950">
        <div class="mx-auto w-full px-2 py-4 md:px-3 md:py-5 lg:px-4 lg:py-6">
            <div class="space-y-6">
                <section class="rounded-2xl border border-surface-200/80 bg-gradient-to-r from-white to-emerald-50/40 p-5 shadow-sm dark:border-surface-700 dark:from-surface-900 dark:to-surface-900">
                    <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <div class="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                <Activity class="h-3.5 w-3.5" />
                                <span>{{ $t("sis.fitness.managementConsole") }}</span>
                            </div>
                            <h1 class="text-3xl font-black tracking-tight text-surface-900 dark:text-surface-0 md:text-4xl">
                                {{ $t("sis.fitness.evaluationPageTitle") }}
                            </h1>
                            <p class="mt-2 max-w-3xl text-sm text-surface-500 dark:text-surface-300">
                                {{ $t("sis.fitness.evaluationPageSubtitle") }}
                            </p>
                        </div>
                        <Button class="gap-2 rounded-xl !bg-emerald-500 !px-4 !py-2.5 !font-semibold !text-white hover:!bg-emerald-600" @click="openCreateDialog">
                            <Plus class="h-4 w-4" />
                            <span>{{ $t("sis.fitness.addEvaluation") }}</span>
                        </Button>
                    </div>
                </section>

                <section class="rounded-2xl border border-surface-200 bg-white p-4 shadow-sm dark:border-surface-700 dark:bg-surface-900">
                    <div class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-6">
                        <div class="space-y-1">
                            <label class="text-xs font-bold uppercase tracking-wide text-surface-500">{{ $t("sis.fitness.university") }}</label>
                            <Select
                                v-model="filters.universityId"
                                :options="universityOptions"
                                :optionLabel="locale === 'ar' ? 'nameAr' : 'nameEn'"
                                optionValue="id"
                                :placeholder="$t('sis.fitness.universityPlaceholder')"
                                class="w-full"
                                showClear
                            />
                        </div>
                        <div class="space-y-1">
                            <label class="text-xs font-bold uppercase tracking-wide text-surface-500">{{ $t("sis.fitness.academicYear") }}</label>
                            <Select
                                v-model="filters.academicYearId"
                                :options="academicYearOptions"
                                optionLabel="title"
                                optionValue="id"
                                :placeholder="$t('sis.fitness.academicYearPlaceholder')"
                                class="w-full"
                                showClear
                            />
                        </div>
                        <div class="space-y-1">
                            <label class="text-xs font-bold uppercase tracking-wide text-surface-500">{{ $t("sis.fitness.ageStage") }}</label>
                            <Select
                                v-model="filters.ageStageId"
                                :options="ageStageOptions"
                                :optionLabel="locale === 'ar' ? 'titleAr' : 'titleEn'"
                                optionValue="id"
                                :placeholder="$t('sis.fitness.ageStagePlaceholder')"
                                class="w-full"
                                showClear
                            />
                        </div>
                        <div class="space-y-1">
                            <label class="text-xs font-bold uppercase tracking-wide text-surface-500">{{ $t("sis.fitness.exerciseTitle") }}</label>
                            <Select
                                v-model="filters.exerciseId"
                                :options="exerciseOptions"
                                :optionLabel="locale === 'ar' ? 'titleAr' : 'titleEn'"
                                optionValue="id"
                                :placeholder="$t('sis.fitness.exercisePlaceholder')"
                                class="w-full"
                                showClear
                            />
                        </div>
                        <div class="space-y-1">
                            <label class="text-xs font-bold uppercase tracking-wide text-surface-500">{{ $t("sis.fitness.status") }}</label>
                            <Select
                                v-model="filters.status"
                                :options="statusOptions"
                                optionLabel="label"
                                optionValue="value"
                                :placeholder="$t('sis.fitness.statusPlaceholder')"
                                class="w-full"
                                showClear
                            />
                        </div>
                        <div class="flex items-end gap-2">
                            <Button class="flex-1 gap-2 !bg-emerald-500 !border-emerald-500 hover:!bg-emerald-600" @click="applyFilters">
                                <Search class="h-4 w-4" />
                                <span>{{ $t("sis.fitness.searchAction") }}</span>
                            </Button>
                            <Button severity="secondary" class="!px-4" @click="resetFilters">
                                {{ $t("sis.fitness.resetAction") }}
                            </Button>
                        </div>
                    </div>
                </section>

                <section class="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div class="rounded-2xl border border-surface-200 bg-white p-4 shadow-sm dark:border-surface-700 dark:bg-surface-900">
                        <div class="text-xs font-bold uppercase tracking-wide text-surface-400">{{ $t("sis.fitness.totalEvaluations") }}</div>
                        <div class="mt-1 text-3xl font-black text-surface-900 dark:text-surface-0">{{ stats.total }}</div>
                    </div>
                    <div class="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm dark:border-emerald-900/50 dark:bg-surface-900">
                        <div class="text-xs font-bold uppercase tracking-wide text-emerald-500">{{ $t("sis.fitness.activeEvaluations") }}</div>
                        <div class="mt-1 text-3xl font-black text-emerald-500">{{ stats.active }}</div>
                    </div>
                    <div class="rounded-2xl border border-surface-200 bg-white p-4 shadow-sm dark:border-surface-700 dark:bg-surface-900">
                        <div class="text-xs font-bold uppercase tracking-wide text-surface-400">{{ $t("sis.fitness.inactiveEvaluations") }}</div>
                        <div class="mt-1 text-3xl font-black text-surface-600 dark:text-surface-300">{{ stats.inactive }}</div>
                    </div>
                </section>

                <div v-if="fitnessStore.loading && normalizedEvaluations.length === 0" class="flex min-h-64 items-center justify-center rounded-2xl border border-surface-200 bg-white dark:border-surface-700 dark:bg-surface-900">
                    <ProgressSpinner />
                </div>

                <div
                    v-else-if="filteredEvaluations.length === 0"
                    class="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-surface-300 bg-white px-4 text-center dark:border-surface-700 dark:bg-surface-900"
                >
                    <div class="mb-3 rounded-full bg-emerald-100 p-4 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                        <Activity class="h-7 w-7" />
                    </div>
                    <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0">
                        {{ $t("sis.fitness.noEvaluations") }}
                    </h3>
                    <p class="mt-2 max-w-md text-sm text-surface-500 dark:text-surface-300">
                        {{ $t("sis.fitness.noEvaluationsDesc") }}
                    </p>
                </div>

                <section v-else class="overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-sm dark:border-surface-700 dark:bg-surface-900">
                    <DataTable
                        :value="filteredEvaluations"
                        paginator
                        :rows="10"
                        :rowsPerPageOptions="[10, 20, 50]"
                        stripedRows
                        removableSort
                        class="fitness-evaluations-table"
                    >
                        <Column field="exerciseTitleAr" :header="$t('sis.fitness.exerciseTitle')" sortable>
                            <template #body="{ data }">
                                <div>
                                    <div class="font-semibold text-surface-900 dark:text-surface-0">{{ displayExerciseName(data) }}</div>
                                    <div class="text-sm text-surface-500 dark:text-surface-400">
                                        {{ displaySecondaryExerciseName(data) }}
                                    </div>
                                </div>
                            </template>
                        </Column>

                        <Column field="ageStageTitleAr" :header="$t('sis.fitness.ageStage')" sortable>
                            <template #body="{ data }">
                                <span class="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/20 dark:text-blue-300">
                                    {{ displayAgeStageName(data) }}
                                </span>
                            </template>
                        </Column>

                        <Column field="degreeValue" :header="$t('sis.fitness.degreeValue')" sortable style="width: 9rem">
                            <template #body="{ data }">
                                <span class="font-semibold text-surface-900 dark:text-surface-0">{{ formatNumber(data.degreeValue) }}</span>
                            </template>
                        </Column>

                        <Column field="percentageValue" :header="$t('sis.fitness.percentageValue')" sortable style="width: 17rem">
                            <template #body="{ data }">
                                <div class="flex items-center gap-3">
                                    <div class="h-2.5 w-full rounded-full bg-surface-100 dark:bg-surface-800">
                                        <div
                                            class="h-full rounded-full bg-emerald-500 transition-all duration-300"
                                            :style="{ width: `${Math.max(0, Math.min(100, Number(data.percentageValue || 0)))}%` }"
                                        />
                                    </div>
                                    <span class="w-12 text-sm font-semibold text-surface-700 dark:text-surface-200">
                                        {{ formatNumber(data.percentageValue) }}%
                                    </span>
                                </div>
                            </template>
                        </Column>
                        <Column field="sortOrder" :header="$t('sis.fitness.sortOrder')" sortable style="width: 8rem">
                            <template #body="{ data }">
                                <span>{{ data.sortOrder ?? "-" }}</span>
                            </template>
                        </Column>

                        <Column :header="$t('sis.fitness.status')" style="width: 9rem">
                            <template #body="{ data }">
                                <div class="flex items-center gap-2">
                                    <ToggleSwitch
                                        :modelValue="data.isActive"
                                        :disabled="statusLoadingId === data.id"
                                        @update:modelValue="(value) => toggleStatus(data, value)"
                                    />
                                    <Tag
                                        :severity="data.isActive ? 'success' : 'secondary'"
                                        :value="data.isActive ? $t('sis.fitness.active') : $t('sis.fitness.inactive')"
                                    />
                                </div>
                            </template>
                        </Column>

                        <Column :header="$t('actions')" style="width: 8rem">
                            <template #body="{ data }">
                                <div class="flex items-center gap-1">
                                    <Button class="!h-10 !w-10 !rounded-lg !border-none !bg-transparent !text-surface-500 hover:!bg-surface-100 hover:!text-emerald-600 dark:hover:!bg-surface-800" @click="openEditDialog(data)">
                                        <Pencil class="h-5 w-5" />
                                    </Button>
                                    <Button class="!h-10 !w-10 !rounded-lg !border-none !bg-transparent !text-surface-500 hover:!bg-red-50 hover:!text-red-600 dark:hover:!bg-red-900/20" @click="openDeleteDialog(data)">
                                        <Trash class="h-5 w-5" />
                                    </Button>
                                </div>
                            </template>
                        </Column>
                    </DataTable>
                </section>
            </div>
        </div>

        <Dialog
            v-model:visible="dialogVisible"
            :title="isEditMode ? $t('sis.fitness.editEvaluation') : $t('sis.fitness.addEvaluation')"
            modal
            :style="{ width: '52rem', maxWidth: '96vw' }"
            :breakpoints="{ '1200px': '90vw', '768px': '96vw' }"
        >
            <form class="space-y-4" @submit.prevent="saveEvaluation">
                <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div class="space-y-2">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.academicYear") }}</label>
                        <div class="rounded-xl border border-surface-200 bg-surface-50 px-3 py-2 text-sm font-medium text-surface-700 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-200">
                            {{ selectedAcademicYearTitle || "-" }}
                        </div>
                    </div>
                    <div class="space-y-2">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.university") }}</label>
                        <div class="rounded-xl border border-surface-200 bg-surface-50 px-3 py-2 text-sm font-medium text-surface-700 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-200">
                            {{ selectedUniversityName || "-" }}
                        </div>
                    </div>

                    <div class="space-y-2">
                        <label class="required text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.ageStage") }}</label>
                        <Select
                            v-model="form.ageStageId"
                            :options="ageStageOptions"
                            :optionLabel="locale === 'ar' ? 'titleAr' : 'titleEn'"
                            optionValue="id"
                            :placeholder="$t('sis.fitness.ageStagePlaceholder')"
                            class="w-full"
                            :class="{ 'p-invalid': !!errors.ageStageId }"
                        />
                        <small v-if="errors.ageStageId" class="p-error">{{ errors.ageStageId }}</small>
                    </div>

                    <div class="space-y-2">
                        <label class="required text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.exerciseTitle") }}</label>
                        <Select
                            v-model="form.exerciseId"
                            :options="exerciseOptions"
                            :optionLabel="locale === 'ar' ? 'titleAr' : 'titleEn'"
                            optionValue="id"
                            :placeholder="$t('sis.fitness.exercisePlaceholder')"
                            class="w-full"
                            :class="{ 'p-invalid': !!errors.exerciseId }"
                        />
                        <small v-if="errors.exerciseId" class="p-error">{{ errors.exerciseId }}</small>
                    </div>

                    <div class="space-y-2">
                        <label class="required text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.degreeValue") }}</label>
                        <InputNumber
                            v-model="form.degreeValue"
                            :min="0"
                            :minFractionDigits="0"
                            :maxFractionDigits="2"
                            inputClass="w-full"
                            :class="{ 'p-invalid': !!errors.degreeValue }"
                        />
                        <small v-if="errors.degreeValue" class="p-error">{{ errors.degreeValue }}</small>
                    </div>

                    <div class="space-y-2">
                        <label class="required text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.percentageValue") }}</label>
                        <div class="space-y-2 rounded-xl border border-surface-200 p-3 dark:border-surface-700">
                            <div class="flex items-center gap-2">
                                <InputNumber
                                    v-model="form.percentageValue"
                                    :min="0"
                                    :max="100"
                                    :minFractionDigits="0"
                                    :maxFractionDigits="2"
                                    inputClass="w-full"
                                    :class="{ 'p-invalid': !!errors.percentageValue }"
                                />
                                <span class="text-sm font-semibold text-surface-500">%</span>
                            </div>
                            <input
                                v-model.number="form.percentageValue"
                                type="range"
                                min="0"
                                max="100"
                                step="1"
                                class="h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface-200 accent-emerald-500 dark:bg-surface-700"
                            />
                        </div>
                        <small v-if="errors.percentageValue" class="p-error">{{ errors.percentageValue }}</small>
                    </div>

                    <div class="space-y-2">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.sortOrder") }}</label>
                        <InputNumber v-model="form.sortOrder" :min="0" inputClass="w-full" />
                    </div>

                    <div class="space-y-2">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.status") }}</label>
                        <div class="flex h-[42px] items-center justify-between rounded-xl border border-surface-200 bg-surface-50 px-3 dark:border-surface-700 dark:bg-surface-800">
                            <span class="text-sm font-medium text-surface-600 dark:text-surface-300">{{ $t("sis.fitness.isActive") }}</span>
                            <ToggleSwitch v-model="form.isActive" />
                        </div>
                    </div>
                </div>

                <div class="flex justify-end gap-2 pt-2">
                    <Button type="button" severity="secondary" :label="$t('sis.fitness.cancel')" @click="dialogVisible = false" />
                    <Button type="submit" :loading="saveLoading" class="!bg-emerald-500 !border-emerald-500 hover:!bg-emerald-600" :label="$t('sis.fitness.save')" />
                </div>
            </form>
        </Dialog>

        <Dialog
            v-model:visible="deleteDialogVisible"
            :title="$t('sis.fitness.deleteEvaluation')"
            modal
            :style="{ width: '28rem' }"
            :breakpoints="{ '768px': '95vw' }"
        >
            <div class="space-y-3">
                <p class="text-sm text-surface-600 dark:text-surface-300">
                    {{
                        $t("sis.fitness.deleteConfirmMessage", {
                            name: evaluationToDelete ? displayExerciseName(evaluationToDelete) : "",
                        })
                    }}
                </p>
                <div class="flex justify-end gap-2 pt-2">
                    <Button severity="secondary" :label="$t('sis.fitness.cancel')" @click="deleteDialogVisible = false" />
                    <Button severity="danger" :loading="deleteLoading" :label="$t('sis.fitness.deleteAction')" @click="confirmDeleteEvaluation" />
                </div>
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useToast } from "primevue/usetoast";
import { useFitnessStore } from "@/projects/sis/stores/fitnessStore";
import { useSectionStore } from "@/projects/sis/stores/sectionStore";

const { t, locale } = useI18n();
const toast = useToast();
const fitnessStore = useFitnessStore();
const sectionStore = useSectionStore();

const dialogVisible = ref(false);
const deleteDialogVisible = ref(false);
const isEditMode = ref(false);
const saveLoading = ref(false);
const deleteLoading = ref(false);
const statusLoadingId = ref(null);
const editingEvaluation = ref(null);
const evaluationToDelete = ref(null);

const filters = reactive({
    universityId: null,
    academicYearId: null,
    ageStageId: null,
    exerciseId: null,
    status: null,
});

const appliedFilters = reactive({
    universityId: null,
    academicYearId: null,
    ageStageId: null,
    exerciseId: null,
    status: null,
});

const form = reactive({
    universityId: null,
    academicYearId: null,
    ageStageId: null,
    exerciseId: null,
    degreeValue: null,
    percentageValue: 0,
    sortOrder: null,
    isActive: true,
});

const errors = reactive({
    universityId: "",
    academicYearId: "",
    ageStageId: "",
    exerciseId: "",
    degreeValue: "",
    percentageValue: "",
});

const normalizeUniversity = (item) => ({
    id: Number(item?.id ?? item?.Id ?? 0),
    nameAr: item?.nameAr ?? item?.NameAr ?? "",
    nameEn: item?.nameEn ?? item?.NameEn ?? "",
});

const normalizeAcademicYear = (item) => ({
    id: Number(item?.id ?? item?.Id ?? 0),
    universityId: Number(item?.universityId ?? item?.UniversityId ?? 0),
    title: item?.title ?? item?.Title ?? "",
});

const normalizeAgeStage = (item) => ({
    id: Number(item?.id ?? item?.Id ?? 0),
    code: item?.code ?? item?.Code ?? "",
    titleAr: item?.titleAr ?? item?.TitleAr ?? "",
    titleEn: item?.titleEn ?? item?.TitleEn ?? "",
});
const normalizeExercise = (item) => ({
    id: Number(item?.id ?? item?.Id ?? 0),
    code: item?.code ?? item?.Code ?? "",
    titleAr: item?.titleAr ?? item?.TitleAr ?? "",
    titleEn: item?.titleEn ?? item?.TitleEn ?? "",
});

const normalizeEvaluation = (item) => ({
    id: Number(item?.id ?? item?.Id ?? 0),
    universityId: Number(item?.universityId ?? item?.UniversityId ?? 0),
    universityNameAr: item?.universityNameAr ?? item?.UniversityNameAr ?? "",
    universityNameEn: item?.universityNameEn ?? item?.UniversityNameEn ?? "",
    academicYearId: Number(item?.academicYearId ?? item?.AcademicYearId ?? 0),
    academicYearTitle: item?.academicYearTitle ?? item?.AcademicYearTitle ?? "",
    ageStageId: Number(item?.ageStageId ?? item?.AgeStageId ?? 0),
    ageStageCode: item?.ageStageCode ?? item?.AgeStageCode ?? "",
    ageStageTitleAr: item?.ageStageTitleAr ?? item?.AgeStageTitleAr ?? "",
    ageStageTitleEn: item?.ageStageTitleEn ?? item?.AgeStageTitleEn ?? "",
    exerciseId: Number(item?.exerciseId ?? item?.ExerciseId ?? 0),
    exerciseCode: item?.exerciseCode ?? item?.ExerciseCode ?? "",
    exerciseTitleAr: item?.exerciseTitleAr ?? item?.ExerciseTitleAr ?? "",
    exerciseTitleEn: item?.exerciseTitleEn ?? item?.ExerciseTitleEn ?? "",
    degreeValue: item?.degreeValue ?? item?.DegreeValue ?? 0,
    percentageValue: item?.percentageValue ?? item?.PercentageValue ?? 0,
    sortOrder: item?.sortOrder ?? item?.SortOrder ?? null,
    isActive: Boolean(item?.isActive ?? item?.IsActive),
});

const universityOptions = computed(() => (sectionStore.universities || []).map((item) => normalizeUniversity(item)));
const ageStageOptions = computed(() => (fitnessStore.ageStages || []).map((item) => normalizeAgeStage(item)));
const exerciseOptions = computed(() => (fitnessStore.exercises || []).map((item) => normalizeExercise(item)));

const academicYearOptions = computed(() => {
    const universityId = Number(filters.universityId || 0);
    return (sectionStore.academicYears || [])
        .map((item) => normalizeAcademicYear(item))
        .filter((item) => !universityId || item.universityId === universityId);
});

const statusOptions = computed(() => [
    { label: t("sis.fitness.active"), value: "active" },
    { label: t("sis.fitness.inactive"), value: "inactive" },
]);

const universityMap = computed(() => {
    const map = new Map();
    universityOptions.value.forEach((item) => map.set(item.id, item));
    return map;
});

const academicYearMap = computed(() => {
    const map = new Map();
    (sectionStore.academicYears || []).forEach((item) => {
        const normalized = normalizeAcademicYear(item);
        map.set(normalized.id, normalized);
    });
    return map;
});

const ageStageMap = computed(() => {
    const map = new Map();
    ageStageOptions.value.forEach((item) => map.set(item.id, item));
    return map;
});

const exerciseMap = computed(() => {
    const map = new Map();
    exerciseOptions.value.forEach((item) => map.set(item.id, item));
    return map;
});

const normalizedEvaluations = computed(() =>
    (fitnessStore.exerciseEvaluations || []).map((item) => {
        const evaluation = normalizeEvaluation(item);
        const university = universityMap.value.get(evaluation.universityId);
        const academicYear = academicYearMap.value.get(evaluation.academicYearId);
        const ageStage = ageStageMap.value.get(evaluation.ageStageId);
        const exercise = exerciseMap.value.get(evaluation.exerciseId);

        if (!evaluation.universityNameAr) evaluation.universityNameAr = university?.nameAr || "";
        if (!evaluation.universityNameEn) evaluation.universityNameEn = university?.nameEn || "";
        if (!evaluation.academicYearTitle) evaluation.academicYearTitle = academicYear?.title || "";
        if (!evaluation.ageStageCode) evaluation.ageStageCode = ageStage?.code || "";
        if (!evaluation.ageStageTitleAr) evaluation.ageStageTitleAr = ageStage?.titleAr || "";
        if (!evaluation.ageStageTitleEn) evaluation.ageStageTitleEn = ageStage?.titleEn || "";
        if (!evaluation.exerciseCode) evaluation.exerciseCode = exercise?.code || "";
        if (!evaluation.exerciseTitleAr) evaluation.exerciseTitleAr = exercise?.titleAr || "";
        if (!evaluation.exerciseTitleEn) evaluation.exerciseTitleEn = exercise?.titleEn || "";

        return evaluation;
    })
);

const filteredEvaluations = computed(() => {
    const universityId = Number(appliedFilters.universityId || 0);
    const academicYearId = Number(appliedFilters.academicYearId || 0);
    const ageStageId = Number(appliedFilters.ageStageId || 0);
    const exerciseId = Number(appliedFilters.exerciseId || 0);
    const status = appliedFilters.status;

    const list = normalizedEvaluations.value.filter((item) => {
        if (universityId && item.universityId !== universityId) return false;
        if (academicYearId && item.academicYearId !== academicYearId) return false;
        if (ageStageId && item.ageStageId !== ageStageId) return false;
        if (exerciseId && item.exerciseId !== exerciseId) return false;
        if (status === "active" && !item.isActive) return false;
        if (status === "inactive" && item.isActive) return false;
        return true;
    });

    return [...list].sort((a, b) => {
        const aSort = Number(a.sortOrder ?? Number.MAX_SAFE_INTEGER);
        const bSort = Number(b.sortOrder ?? Number.MAX_SAFE_INTEGER);
        if (aSort !== bSort) return aSort - bSort;
        const aExercise = String(a.exerciseTitleAr || a.exerciseTitleEn || "");
        const bExercise = String(b.exerciseTitleAr || b.exerciseTitleEn || "");
        return aExercise.localeCompare(bExercise);
    });
});

const stats = computed(() => {
    const total = filteredEvaluations.value.length;
    const active = filteredEvaluations.value.filter((item) => item.isActive).length;
    return {
        total,
        active,
        inactive: total - active,
    };
});

const selectedUniversityName = computed(() => {
    const item = universityMap.value.get(Number(form.universityId || 0));
    return locale.value === "ar"
        ? item?.nameAr || item?.nameEn || ""
        : item?.nameEn || item?.nameAr || "";
});

const selectedAcademicYearTitle = computed(() => {
    const item = academicYearMap.value.get(Number(form.academicYearId || 0));
    return item?.title || "";
});

const displayExerciseName = (item) =>
    locale.value === "ar"
        ? item.exerciseTitleAr || item.exerciseTitleEn || item.exerciseCode || "-"
        : item.exerciseTitleEn || item.exerciseTitleAr || item.exerciseCode || "-";

const displaySecondaryExerciseName = (item) =>
    locale.value === "ar"
        ? item.exerciseTitleEn || item.exerciseCode || ""
        : item.exerciseTitleAr || item.exerciseCode || "";

const displayAgeStageName = (item) =>
    locale.value === "ar"
        ? item.ageStageTitleAr || item.ageStageTitleEn || item.ageStageCode || "-"
        : item.ageStageTitleEn || item.ageStageTitleAr || item.ageStageCode || "-";

const formatNumber = (value) => {
    const number = Number(value);
    if (!Number.isFinite(number)) return "-";
    return Number.isInteger(number) ? number.toString() : number.toFixed(2);
};

const clearErrors = () => {
    errors.universityId = "";
    errors.academicYearId = "";
    errors.ageStageId = "";
    errors.exerciseId = "";
    errors.degreeValue = "";
    errors.percentageValue = "";
};

const resetForm = () => {
    form.universityId = null;
    form.academicYearId = null;
    form.ageStageId = null;
    form.exerciseId = null;
    form.degreeValue = null;
    form.percentageValue = 0;
    form.sortOrder = null;
    form.isActive = true;
    clearErrors();
};

const applyFilters = () => {
    appliedFilters.universityId = filters.universityId;
    appliedFilters.academicYearId = filters.academicYearId;
    appliedFilters.ageStageId = filters.ageStageId;
    appliedFilters.exerciseId = filters.exerciseId;
    appliedFilters.status = filters.status;
};

const resetFilters = () => {
    filters.universityId = null;
    filters.academicYearId = null;
    filters.ageStageId = null;
    filters.exerciseId = null;
    filters.status = null;
    applyFilters();
};

const validateForm = () => {
    clearErrors();

    if (!form.universityId || Number(form.universityId) <= 0) {
        errors.universityId = t("sis.fitness.validationUniversityRequired");
    }
    if (!form.academicYearId || Number(form.academicYearId) <= 0) {
        errors.academicYearId = t("sis.fitness.validationAcademicYearRequired");
    }
    if (!form.ageStageId || Number(form.ageStageId) <= 0) {
        errors.ageStageId = t("sis.fitness.validationAgeStageRequired");
    }
    if (!form.exerciseId || Number(form.exerciseId) <= 0) {
        errors.exerciseId = t("sis.fitness.validationExerciseRequired");
    }

    const degreeValue = Number(form.degreeValue);
    if (!Number.isFinite(degreeValue)) {
        errors.degreeValue = t("sis.fitness.validationDegreeValueRequired");
    } else if (degreeValue < 0) {
        errors.degreeValue = t("sis.fitness.validationDegreeValueNonNegative");
    }

    const percentageValue = Number(form.percentageValue);
    if (!Number.isFinite(percentageValue)) {
        errors.percentageValue = t("sis.fitness.validationPercentageRequired");
    } else if (percentageValue < 0 || percentageValue > 100) {
        errors.percentageValue = t("sis.fitness.validationPercentageRange");
    }

    return !Object.values(errors).some((value) => value);
};
const openCreateDialog = () => {
    if (!filters.universityId || !filters.academicYearId) {
        toast.add({
            severity: "warn",
            summary: t("warning"),
            detail: t("sis.fitness.selectContextFirst"),
            life: 3500,
        });
        return;
    }

    isEditMode.value = false;
    editingEvaluation.value = null;
    resetForm();
    form.universityId = Number(filters.universityId);
    form.academicYearId = Number(filters.academicYearId);
    dialogVisible.value = true;
};

const openEditDialog = (evaluation) => {
    isEditMode.value = true;
    editingEvaluation.value = evaluation;
    resetForm();

    form.universityId = Number(evaluation.universityId);
    form.academicYearId = Number(evaluation.academicYearId);
    form.ageStageId = Number(evaluation.ageStageId);
    form.exerciseId = Number(evaluation.exerciseId);
    form.degreeValue = Number(evaluation.degreeValue);
    form.percentageValue = Number(evaluation.percentageValue);
    form.sortOrder = evaluation.sortOrder === null || evaluation.sortOrder === undefined ? null : Number(evaluation.sortOrder);
    form.isActive = !!evaluation.isActive;

    dialogVisible.value = true;
};

const saveEvaluation = async () => {
    if (!validateForm()) return;

    saveLoading.value = true;
    const payload = {
        universityId: Number(form.universityId),
        academicYearId: Number(form.academicYearId),
        ageStageId: Number(form.ageStageId),
        exerciseId: Number(form.exerciseId),
        degreeValue: Number(form.degreeValue),
        percentageValue: Number(form.percentageValue),
        sortOrder: form.sortOrder === null || form.sortOrder === undefined ? null : Number(form.sortOrder),
        isActive: !!form.isActive,
    };

    let result;
    if (isEditMode.value && editingEvaluation.value) {
        result = await fitnessStore.updateExerciseEvaluation({
            ...payload,
            id: editingEvaluation.value.id,
        });
    } else {
        result = await fitnessStore.createExerciseEvaluation(payload);
    }
    saveLoading.value = false;

    if (result?.success) {
        dialogVisible.value = false;
        toast.add({
            severity: "success",
            summary: t("success"),
            detail: isEditMode.value
                ? t("sis.fitness.evaluationUpdatedSuccessfully")
                : t("sis.fitness.evaluationCreatedSuccessfully"),
            life: 3000,
        });
        return;
    }

    toast.add({
        severity: "error",
        summary: t("error"),
        detail: result?.message || t("sis.fitness.operationFailed"),
        life: 4000,
    });
};

const openDeleteDialog = (evaluation) => {
    evaluationToDelete.value = evaluation;
    deleteDialogVisible.value = true;
};

const confirmDeleteEvaluation = async () => {
    if (!evaluationToDelete.value) return;
    deleteLoading.value = true;
    const result = await fitnessStore.deleteExerciseEvaluation(evaluationToDelete.value.id, true);
    deleteLoading.value = false;

    if (result?.success) {
        deleteDialogVisible.value = false;
        toast.add({
            severity: "success",
            summary: t("success"),
            detail: t("sis.fitness.evaluationDeletedSuccessfully"),
            life: 3000,
        });
        evaluationToDelete.value = null;
        return;
    }

    toast.add({
        severity: "error",
        summary: t("error"),
        detail: result?.message || t("sis.fitness.operationFailed"),
        life: 4000,
    });
};

const toggleStatus = async (evaluation, isActive) => {
    statusLoadingId.value = evaluation.id;
    const result = await fitnessStore.updateExerciseEvaluation({
        id: evaluation.id,
        universityId: Number(evaluation.universityId),
        academicYearId: Number(evaluation.academicYearId),
        ageStageId: Number(evaluation.ageStageId),
        exerciseId: Number(evaluation.exerciseId),
        degreeValue: Number(evaluation.degreeValue),
        percentageValue: Number(evaluation.percentageValue),
        sortOrder: evaluation.sortOrder === null || evaluation.sortOrder === undefined ? null : Number(evaluation.sortOrder),
        isActive: !!isActive,
    });
    statusLoadingId.value = null;

    if (!result?.success) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: result?.message || t("sis.fitness.operationFailed"),
            life: 4000,
        });
    }
};

onMounted(async () => {
    const results = await Promise.allSettled([
        sectionStore.getUniversities(),
        sectionStore.getAcademicYears(),
        fitnessStore.getAgeStages(),
        fitnessStore.getExercises(),
        fitnessStore.getExerciseEvaluations(),
    ]);

    const evaluationResult = results[4];
    if (evaluationResult.status === "fulfilled" && !evaluationResult.value?.success) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: evaluationResult.value?.message || t("sis.fitness.evaluationLoadFailed"),
            life: 4000,
        });
    }

    applyFilters();
});
</script>

<style scoped>
.fitness-evaluations-table :deep(tbody td) {
    font-size: 1rem;
    line-height: 1.5rem;
}
</style>
