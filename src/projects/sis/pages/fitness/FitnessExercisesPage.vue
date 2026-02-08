<template>
    <div class="min-h-screen bg-surface-50 dark:bg-surface-950">
        <div class="mx-auto w-full px-2 py-4 md:px-3 md:py-5 lg:px-4 lg:py-6">
            <div class="space-y-6">
                <section
                    class="rounded-2xl border border-surface-200/80 bg-gradient-to-r from-white to-emerald-50/40 p-5 shadow-sm dark:border-surface-700 dark:from-surface-900 dark:to-surface-900"
                >
                    <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <div class="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                <Activity class="h-3.5 w-3.5" />
                                <span>{{ $t("sis.fitness.managementConsole") }}</span>
                            </div>
                            <h1 class="text-3xl font-black tracking-tight text-surface-900 dark:text-surface-0 md:text-4xl">
                                {{ $t("sis.fitness.exercisePageTitle") }}
                            </h1>
                            <p class="mt-2 max-w-2xl text-sm text-surface-500 dark:text-surface-300">
                                {{ $t("sis.fitness.exercisePageSubtitle") }}
                            </p>
                        </div>

                        <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <div class="relative w-full sm:w-72">
                                <Search class="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400 ltr:left-3 rtl:right-3" />
                                <InputText
                                    v-model.trim="searchQuery"
                                    :placeholder="$t('sis.fitness.exerciseSearchPlaceholder')"
                                    class="w-full rounded-xl border-surface-300 bg-white/90 ltr:pl-10 rtl:pr-10 dark:border-surface-600 dark:bg-surface-900"
                                />
                            </div>

                            <div class="inline-flex rounded-xl border border-surface-200 bg-white p-1 shadow-sm dark:border-surface-700 dark:bg-surface-900">
                                <Button
                                    :class="[
                                        'gap-2 rounded-lg border-none px-3 py-2 text-sm font-semibold',
                                        viewMode === 'grid'
                                            ? '!bg-emerald-500 !text-white'
                                            : '!bg-transparent !text-surface-500 hover:!bg-surface-100 dark:hover:!bg-surface-800',
                                    ]"
                                    @click="viewMode = 'grid'"
                                >
                                    <LayoutGrid class="h-4 w-4" />
                                    <span>{{ $t("sis.fitness.gridView") }}</span>
                                </Button>
                                <Button
                                    :class="[
                                        'gap-2 rounded-lg border-none px-3 py-2 text-sm font-semibold',
                                        viewMode === 'table'
                                            ? '!bg-emerald-500 !text-white'
                                            : '!bg-transparent !text-surface-500 hover:!bg-surface-100 dark:hover:!bg-surface-800',
                                    ]"
                                    @click="viewMode = 'table'"
                                >
                                    <List class="h-4 w-4" />
                                    <span>{{ $t("sis.fitness.tableView") }}</span>
                                </Button>
                            </div>

                            <Button class="gap-2 rounded-xl !bg-emerald-500 !px-4 !py-2.5 !font-semibold !text-white hover:!bg-emerald-600" @click="openCreateDialog">
                                <Plus class="h-4 w-4" />
                                <span>{{ $t("sis.fitness.addExercise") }}</span>
                            </Button>
                        </div>
                    </div>
                </section>

                <section class="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div class="rounded-2xl border border-surface-200 bg-white p-4 shadow-sm dark:border-surface-700 dark:bg-surface-900">
                        <div class="text-xs font-bold uppercase tracking-wide text-surface-400">{{ $t("sis.fitness.totalExercises") }}</div>
                        <div class="mt-1 text-3xl font-black text-surface-900 dark:text-surface-0">{{ stats.total }}</div>
                    </div>
                    <div class="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm dark:border-emerald-900/50 dark:bg-surface-900">
                        <div class="text-xs font-bold uppercase tracking-wide text-emerald-500">{{ $t("sis.fitness.activeExercises") }}</div>
                        <div class="mt-1 text-3xl font-black text-emerald-500">{{ stats.active }}</div>
                    </div>
                    <div class="rounded-2xl border border-surface-200 bg-white p-4 shadow-sm dark:border-surface-700 dark:bg-surface-900">
                        <div class="text-xs font-bold uppercase tracking-wide text-surface-400">{{ $t("sis.fitness.inactiveExercises") }}</div>
                        <div class="mt-1 text-3xl font-black text-surface-600 dark:text-surface-300">{{ stats.inactive }}</div>
                    </div>
                </section>

                <div v-if="fitnessStore.loading" class="flex min-h-64 items-center justify-center rounded-2xl border border-surface-200 bg-white dark:border-surface-700 dark:bg-surface-900">
                    <ProgressSpinner />
                </div>

                <div
                    v-else-if="filteredExercises.length === 0"
                    class="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-surface-300 bg-white px-4 text-center dark:border-surface-700 dark:bg-surface-900"
                >
                    <div class="mb-3 rounded-full bg-emerald-100 p-4 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                        <Activity class="h-7 w-7" />
                    </div>
                    <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0">
                        {{ $t("sis.fitness.noExercises") }}
                    </h3>
                    <p class="mt-2 max-w-md text-sm text-surface-500 dark:text-surface-300">
                        {{ $t("sis.fitness.noExercisesDesc") }}
                    </p>
                </div>

                <section v-else-if="viewMode === 'grid'" class="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    <article
                        v-for="exercise in filteredExercises"
                        :key="exercise.id"
                        class="group rounded-2xl border border-surface-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-surface-700 dark:bg-surface-900"
                    >
                        <div class="mb-4 flex items-start justify-between gap-2">
                            <div>
                                <h3 class="text-xl font-bold text-surface-900 dark:text-surface-0">
                                    {{ displayPrimaryName(exercise) }}
                                </h3>
                                <p class="mt-1 text-xs text-surface-400">
                                    {{ displaySecondaryName(exercise) }}
                                </p>
                            </div>
                            <span
                                class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold"
                                :class="
                                    exercise.isActive
                                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                                        : 'bg-surface-200 text-surface-600 dark:bg-surface-700 dark:text-surface-300'
                                "
                            >
                                <span class="h-1.5 w-1.5 rounded-full" :class="exercise.isActive ? 'bg-emerald-500' : 'bg-surface-400'" />
                                {{ exercise.isActive ? $t("sis.fitness.active") : $t("sis.fitness.inactive") }}
                            </span>
                        </div>

                        <div class="grid grid-cols-2 gap-4 border-y border-surface-100 py-4 dark:border-surface-800">
                            <div>
                                <div class="text-[11px] font-bold uppercase tracking-wide text-surface-400">{{ $t("sis.fitness.exerciseDegreeDivision") }}</div>
                                <div class="mt-1 text-base font-semibold text-surface-900 dark:text-surface-0">{{ displayDivisionName(exercise) }}</div>
                            </div>
                            <div>
                                <div class="text-[11px] font-bold uppercase tracking-wide text-surface-400">{{ $t("sis.fitness.exerciseMaxDegree") }}</div>
                                <div class="mt-1 text-2xl font-black text-emerald-600">{{ formatMaxDegree(exercise.maxDegree) }}</div>
                            </div>
                        </div>

                        <div class="mt-4 flex items-center justify-between">
                            <div class="flex items-center gap-2">
                                <span class="rounded-lg bg-surface-100 px-2 py-1 font-mono text-sm font-semibold text-surface-600 dark:bg-surface-800 dark:text-surface-300">
                                    {{ exercise.code || "-" }}
                                </span>
                                <span class="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                                    {{ displayUnit(exercise) }}
                                </span>
                            </div>
                            <div class="flex items-center gap-1">
                                <Button class="!h-10 !w-10 !rounded-lg !border-none !bg-transparent !text-surface-500 hover:!bg-surface-100 hover:!text-emerald-600 dark:hover:!bg-surface-800" @click="openEditDialog(exercise)">
                                    <Pencil class="h-5 w-5" />
                                </Button>
                                <Button class="!h-10 !w-10 !rounded-lg !border-none !bg-transparent !text-surface-500 hover:!bg-red-50 hover:!text-red-600 dark:hover:!bg-red-900/20" @click="openDeleteDialog(exercise)">
                                    <Trash class="h-5 w-5" />
                                </Button>
                            </div>
                        </div>
                    </article>
                </section>

                <section v-else class="overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-sm dark:border-surface-700 dark:bg-surface-900">
                    <DataTable
                        :value="filteredExercises"
                        paginator
                        :rows="10"
                        :rowsPerPageOptions="[10, 20, 50]"
                        stripedRows
                        removableSort
                        class="fitness-exercises-table"
                    >
                        <Column field="code" :header="$t('sis.fitness.code')" style="width: 9rem">
                            <template #body="{ data }">
                                <span class="rounded-lg bg-surface-100 px-2 py-1 font-mono text-sm font-semibold text-surface-600 dark:bg-surface-800 dark:text-surface-300">
                                    {{ data.code || "-" }}
                                </span>
                            </template>
                        </Column>

                        <Column field="titleAr" :header="$t('sis.fitness.exerciseTitle')" sortable>
                            <template #body="{ data }">
                                <div>
                                    <div class="font-semibold text-surface-900 dark:text-surface-0">{{ displayPrimaryName(data) }}</div>
                                    <div class="text-sm text-surface-500 dark:text-surface-400">{{ displaySecondaryName(data) }}</div>
                                </div>
                            </template>
                        </Column>

                        <Column field="degreeDivisionNameAr" :header="$t('sis.fitness.exerciseDegreeDivision')" sortable>
                            <template #body="{ data }">
                                <span>{{ displayDivisionName(data) }}</span>
                            </template>
                        </Column>

                        <Column field="unitNameAr" :header="$t('sis.fitness.exerciseUnit')" sortable>
                            <template #body="{ data }">
                                <span class="rounded-lg bg-emerald-50 px-2.5 py-1 text-sm font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                                    {{ displayUnit(data) }}
                                </span>
                            </template>
                        </Column>

                        <Column field="maxDegree" :header="$t('sis.fitness.exerciseMaxDegree')" sortable style="width: 8rem">
                            <template #body="{ data }">
                                <span class="font-semibold text-surface-900 dark:text-surface-0">{{ formatMaxDegree(data.maxDegree) }}</span>
                            </template>
                        </Column>

                        <Column :header="$t('sis.fitness.status')" style="width: 8rem">
                            <template #body="{ data }">
                                <Tag
                                    :severity="data.isActive ? 'success' : 'secondary'"
                                    :value="data.isActive ? $t('sis.fitness.active') : $t('sis.fitness.inactive')"
                                />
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
            :title="isEditMode ? $t('sis.fitness.editExercise') : $t('sis.fitness.addExercise')"
            modal
            :style="{ width: '38rem' }"
            :breakpoints="{ '1200px': '80vw', '768px': '95vw' }"
        >
            <form class="space-y-4" @submit.prevent="saveExercise">
                <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div class="space-y-2 md:col-span-2">
                        <label class="required text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.exerciseDegreeDivision") }}</label>
                        <Select
                            v-model="form.degreeDivisionId"
                            :options="degreeDivisionOptions"
                            :optionLabel="locale === 'ar' ? 'nameAr' : 'nameEn'"
                            optionValue="id"
                            :placeholder="$t('sis.fitness.exerciseDegreeDivisionPlaceholder')"
                            :loading="degreeDivisionStore.loading"
                            class="w-full"
                            :class="{ 'p-invalid': !!errors.degreeDivisionId }"
                        />
                        <small v-if="errors.degreeDivisionId" class="p-error">{{ errors.degreeDivisionId }}</small>
                    </div>

                    <div class="space-y-2 md:col-span-2">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.code") }}</label>
                        <InputText v-model.trim="form.code" :placeholder="$t('sis.fitness.codePlaceholder')" class="w-full" />
                        <small class="text-surface-400">{{ $t("sis.fitness.codeHint") }}</small>
                    </div>

                    <div class="space-y-2">
                        <label class="required text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.exerciseTitleAr") }}</label>
                        <InputText v-model.trim="form.titleAr" class="w-full" :class="{ 'p-invalid': !!errors.titleAr }" />
                        <small v-if="errors.titleAr" class="p-error">{{ errors.titleAr }}</small>
                    </div>

                    <div class="space-y-2">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.exerciseTitleEn") }}</label>
                        <InputText v-model.trim="form.titleEn" class="w-full" />
                    </div>

                    <div class="space-y-2">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.exerciseUnitAr") }}</label>
                        <InputText v-model.trim="form.unitNameAr" class="w-full" />
                    </div>

                    <div class="space-y-2">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.exerciseUnitEn") }}</label>
                        <InputText v-model.trim="form.unitNameEn" class="w-full" />
                    </div>

                    <div class="space-y-2">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.exerciseMaxDegree") }}</label>
                        <InputNumber v-model="form.maxDegree" :min="0" inputClass="w-full" :class="{ 'p-invalid': !!errors.maxDegree }" />
                        <small v-if="errors.maxDegree" class="p-error">{{ errors.maxDegree }}</small>
                    </div>

                    <div class="space-y-2">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.sortOrder") }}</label>
                        <InputNumber v-model="form.sortOrder" :min="0" inputClass="w-full" />
                    </div>

                    <div class="space-y-2 md:col-span-2">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.exerciseDescription") }}</label>
                        <Textarea v-model.trim="form.description" rows="3" class="w-full" />
                    </div>
                </div>

                <div class="flex items-center justify-between rounded-xl bg-surface-100 px-4 py-3 dark:bg-surface-800">
                    <span class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.isActive") }}</span>
                    <ToggleSwitch v-model="form.isActive" />
                </div>

                <div class="flex justify-end gap-2 pt-2">
                    <Button type="button" severity="secondary" :label="$t('sis.fitness.cancel')" @click="dialogVisible = false" />
                    <Button type="submit" :loading="saveLoading" class="!bg-emerald-500 !border-emerald-500 hover:!bg-emerald-600" :label="$t('sis.fitness.save')" />
                </div>
            </form>
        </Dialog>

        <Dialog
            v-model:visible="deleteDialogVisible"
            :title="$t('sis.fitness.deleteExercise')"
            modal
            :style="{ width: '28rem' }"
            :breakpoints="{ '768px': '95vw' }"
        >
            <div class="space-y-3">
                <p class="text-sm text-surface-600 dark:text-surface-300">
                    {{
                        $t("sis.fitness.deleteConfirmMessage", {
                            name: exerciseToDelete ? displayPrimaryName(exerciseToDelete) : "",
                        })
                    }}
                </p>
                <div class="flex justify-end gap-2 pt-2">
                    <Button severity="secondary" :label="$t('sis.fitness.cancel')" @click="deleteDialogVisible = false" />
                    <Button severity="danger" :loading="deleteLoading" :label="$t('sis.fitness.deleteAction')" @click="confirmDeleteExercise" />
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
import { useDegreeDivisionStore } from "@/projects/sis/stores/degreeDivisionStore";

const { t, locale } = useI18n();
const toast = useToast();
const fitnessStore = useFitnessStore();
const degreeDivisionStore = useDegreeDivisionStore();

const viewMode = ref("grid");
const searchQuery = ref("");
const dialogVisible = ref(false);
const deleteDialogVisible = ref(false);
const saveLoading = ref(false);
const deleteLoading = ref(false);
const isEditMode = ref(false);
const editingExercise = ref(null);
const exerciseToDelete = ref(null);

const form = reactive({
    degreeDivisionId: null,
    code: "",
    titleAr: "",
    titleEn: "",
    unitNameAr: "",
    unitNameEn: "",
    maxDegree: null,
    description: "",
    sortOrder: null,
    isActive: true,
});

const errors = reactive({
    degreeDivisionId: "",
    titleAr: "",
    maxDegree: "",
});

const normalizeExercise = (item) => ({
    id: Number(item?.id ?? item?.Id ?? 0),
    degreeDivisionId: Number(item?.degreeDivisionId ?? item?.DegreeDivisionId ?? 0),
    degreeDivisionCode: item?.degreeDivisionCode ?? item?.DegreeDivisionCode ?? "",
    degreeDivisionNameAr: item?.degreeDivisionNameAr ?? item?.DegreeDivisionNameAr ?? "",
    degreeDivisionNameEn: item?.degreeDivisionNameEn ?? item?.DegreeDivisionNameEn ?? "",
    code: item?.code ?? item?.Code ?? "",
    titleAr: item?.titleAr ?? item?.TitleAr ?? "",
    titleEn: item?.titleEn ?? item?.TitleEn ?? "",
    unitNameAr: item?.unitNameAr ?? item?.UnitNameAr ?? "",
    unitNameEn: item?.unitNameEn ?? item?.UnitNameEn ?? "",
    maxDegree: item?.maxDegree ?? item?.MaxDegree ?? null,
    description: item?.description ?? item?.Description ?? "",
    sortOrder: item?.sortOrder ?? item?.SortOrder ?? null,
    isActive: Boolean(item?.isActive ?? item?.IsActive),
});

const degreeDivisionOptions = computed(() =>
    (degreeDivisionStore.degreeDivisions || []).map((division) => ({
        id: Number(division.id ?? division.Id ?? 0),
        code: division.code ?? division.Code ?? "",
        nameAr: division.nameAr ?? division.NameAr ?? "",
        nameEn: division.nameEn ?? division.NameEn ?? "",
    }))
);

const degreeDivisionMap = computed(() => {
    const map = new Map();
    degreeDivisionOptions.value.forEach((division) => {
        map.set(division.id, division);
    });
    return map;
});

const normalizedExercises = computed(() =>
    (fitnessStore.exercises || []).map((item) => {
        const exercise = normalizeExercise(item);
        const division = degreeDivisionMap.value.get(exercise.degreeDivisionId);
        if (!exercise.degreeDivisionCode) exercise.degreeDivisionCode = division?.code || "";
        if (!exercise.degreeDivisionNameAr) exercise.degreeDivisionNameAr = division?.nameAr || "";
        if (!exercise.degreeDivisionNameEn) exercise.degreeDivisionNameEn = division?.nameEn || "";
        return exercise;
    })
);

const stats = computed(() => {
    const total = normalizedExercises.value.length;
    const active = normalizedExercises.value.filter((item) => item.isActive).length;
    return {
        total,
        active,
        inactive: total - active,
    };
});

const filteredExercises = computed(() => {
    const q = searchQuery.value.toLowerCase().trim();
    const list = normalizedExercises.value.filter((exercise) => {
        if (!q) return true;
        return (
            String(exercise.code || "").toLowerCase().includes(q) ||
            String(exercise.titleAr || "").toLowerCase().includes(q) ||
            String(exercise.titleEn || "").toLowerCase().includes(q) ||
            String(exercise.unitNameAr || "").toLowerCase().includes(q) ||
            String(exercise.unitNameEn || "").toLowerCase().includes(q) ||
            String(exercise.degreeDivisionNameAr || "").toLowerCase().includes(q) ||
            String(exercise.degreeDivisionNameEn || "").toLowerCase().includes(q)
        );
    });

    return [...list].sort((a, b) => {
        const aSort = Number(a.sortOrder ?? Number.MAX_SAFE_INTEGER);
        const bSort = Number(b.sortOrder ?? Number.MAX_SAFE_INTEGER);
        if (aSort !== bSort) return aSort - bSort;
        return String(a.code || "").localeCompare(String(b.code || ""));
    });
});

const displayPrimaryName = (exercise) =>
    locale.value === "ar"
        ? exercise.titleAr || exercise.titleEn || exercise.code || "-"
        : exercise.titleEn || exercise.titleAr || exercise.code || "-";

const displaySecondaryName = (exercise) =>
    locale.value === "ar"
        ? exercise.titleEn || exercise.code || ""
        : exercise.titleAr || exercise.code || "";

const displayDivisionName = (exercise) =>
    locale.value === "ar"
        ? exercise.degreeDivisionNameAr || exercise.degreeDivisionNameEn || exercise.degreeDivisionCode || "-"
        : exercise.degreeDivisionNameEn || exercise.degreeDivisionNameAr || exercise.degreeDivisionCode || "-";

const displayUnit = (exercise) =>
    locale.value === "ar"
        ? exercise.unitNameAr || exercise.unitNameEn || "-"
        : exercise.unitNameEn || exercise.unitNameAr || "-";

const formatMaxDegree = (value) => {
    if (value === null || value === undefined || value === "") return "-";
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : "-";
};

const clearErrors = () => {
    errors.degreeDivisionId = "";
    errors.titleAr = "";
    errors.maxDegree = "";
};

const resetForm = () => {
    form.degreeDivisionId = null;
    form.code = "";
    form.titleAr = "";
    form.titleEn = "";
    form.unitNameAr = "";
    form.unitNameEn = "";
    form.maxDegree = null;
    form.description = "";
    form.sortOrder = null;
    form.isActive = true;
    clearErrors();
};

const validateForm = () => {
    clearErrors();

    if (!form.degreeDivisionId || Number(form.degreeDivisionId) <= 0) {
        errors.degreeDivisionId = t("sis.fitness.validationDegreeDivisionRequired");
    }

    if (!form.titleAr?.trim()) {
        errors.titleAr = t("sis.fitness.validationExerciseTitleArRequired");
    }

    if (form.maxDegree !== null && form.maxDegree !== undefined && Number(form.maxDegree) < 0) {
        errors.maxDegree = t("sis.fitness.validationExerciseMaxDegreeNonNegative");
    }

    return !errors.degreeDivisionId && !errors.titleAr && !errors.maxDegree;
};

const openCreateDialog = () => {
    isEditMode.value = false;
    editingExercise.value = null;
    resetForm();
    dialogVisible.value = true;
};

const openEditDialog = (exercise) => {
    isEditMode.value = true;
    editingExercise.value = exercise;
    form.degreeDivisionId = Number(exercise.degreeDivisionId || 0) || null;
    form.code = exercise.code || "";
    form.titleAr = exercise.titleAr || "";
    form.titleEn = exercise.titleEn || "";
    form.unitNameAr = exercise.unitNameAr || "";
    form.unitNameEn = exercise.unitNameEn || "";
    form.maxDegree =
        exercise.maxDegree === null || exercise.maxDegree === undefined
            ? null
            : Number(exercise.maxDegree);
    form.description = exercise.description || "";
    form.sortOrder =
        exercise.sortOrder === null || exercise.sortOrder === undefined
            ? null
            : Number(exercise.sortOrder);
    form.isActive = Boolean(exercise.isActive);
    clearErrors();
    dialogVisible.value = true;
};

const saveExercise = async () => {
    if (!validateForm()) return;

    saveLoading.value = true;
    const payload = {
        degreeDivisionId: Number(form.degreeDivisionId),
        code: (form.code || "").trim(),
        titleAr: (form.titleAr || "").trim(),
        titleEn: (form.titleEn || "").trim(),
        unitNameAr: (form.unitNameAr || "").trim(),
        unitNameEn: (form.unitNameEn || "").trim(),
        maxDegree: form.maxDegree === null || form.maxDegree === undefined ? null : Number(form.maxDegree),
        description: (form.description || "").trim(),
        sortOrder: form.sortOrder === null || form.sortOrder === undefined ? null : Number(form.sortOrder),
        isActive: !!form.isActive,
    };

    let result;
    if (isEditMode.value && editingExercise.value) {
        result = await fitnessStore.updateExercise({
            ...payload,
            id: editingExercise.value.id,
        });
    } else {
        result = await fitnessStore.createExercise(payload);
    }

    saveLoading.value = false;

    if (result?.success) {
        dialogVisible.value = false;
        toast.add({
            severity: "success",
            summary: t("success"),
            detail: isEditMode.value
                ? t("sis.fitness.exerciseUpdatedSuccessfully")
                : t("sis.fitness.exerciseCreatedSuccessfully"),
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

const openDeleteDialog = (exercise) => {
    exerciseToDelete.value = exercise;
    deleteDialogVisible.value = true;
};

const confirmDeleteExercise = async () => {
    if (!exerciseToDelete.value) return;
    deleteLoading.value = true;
    const result = await fitnessStore.deleteExercise(exerciseToDelete.value.id, true);
    deleteLoading.value = false;

    if (result?.success) {
        deleteDialogVisible.value = false;
        toast.add({
            severity: "success",
            summary: t("success"),
            detail: t("sis.fitness.exerciseDeletedSuccessfully"),
            life: 3000,
        });
        exerciseToDelete.value = null;
        return;
    }

    toast.add({
        severity: "error",
        summary: t("error"),
        detail: result?.message || t("sis.fitness.operationFailed"),
        life: 4000,
    });
};

onMounted(async () => {
    const [exerciseResult, divisionResult] = await Promise.allSettled([
        fitnessStore.getExercises(),
        degreeDivisionStore.getDegreeDivisions(),
    ]);

    if (exerciseResult.status === "fulfilled" && !exerciseResult.value?.success) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: exerciseResult.value?.message || t("sis.fitness.exerciseLoadFailed"),
            life: 4000,
        });
    }

    if (divisionResult.status === "rejected") {
        toast.add({
            severity: "warn",
            summary: t("error"),
            detail: t("sis.fitness.degreeDivisionLoadFailed"),
            life: 4000,
        });
    }
});
</script>

<style scoped>
.fitness-exercises-table :deep(tbody td) {
    font-size: 1rem;
    line-height: 1.5rem;
}
</style>
