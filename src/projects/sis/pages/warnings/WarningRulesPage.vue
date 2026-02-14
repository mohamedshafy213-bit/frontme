<template>
    <div class="warnings-page min-h-screen bg-surface-50 p-4 dark:bg-surface-950 md:p-6">
        <div class="mx-auto flex w-full max-w-[1400px] flex-col gap-5">
            <section class="rounded-2xl border border-surface-200 bg-white p-5 shadow-sm dark:border-surface-700 dark:bg-surface-900">
                <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <h1 class="text-3xl font-bold text-surface-900 dark:text-surface-0">{{ $t("sis.warnings.rulesTitle") }}</h1>
                        <p class="mt-1 text-sm text-surface-500 dark:text-surface-300">
                            {{ $t("sis.warnings.rulesSubtitle") }}
                        </p>
                    </div>
                    <Button class="ws-primary-btn gap-2" @click="openCreateDialog">
                        <Plus class="h-4 w-4" />
                        <span>{{ $t("sis.warnings.addRule") }}</span>
                    </Button>
                </div>
            </section>

            <section class="rounded-2xl border border-surface-200 bg-white p-4 shadow-sm dark:border-surface-700 dark:bg-surface-900">
                <div class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
                    <div class="xl:col-span-2">
                        <label class="mb-1 block text-xs font-semibold text-surface-500 dark:text-surface-300">{{ $t("sis.warnings.filters.search") }}</label>
                        <div class="ws-search-field">
                            <Search class="ws-search-icon h-4 w-4" />
                            <InputText
                                v-model="filters.searchTerm"
                                class="w-full ws-search-input"
                                :placeholder="$t('sis.warnings.filters.searchRulePlaceholder')"
                            />
                        </div>
                    </div>
                    <div>
                        <label class="mb-1 block text-xs font-semibold text-surface-500 dark:text-surface-300">{{ $t("sis.warnings.filters.course") }}</label>
                        <Select
                            v-model="filters.courseId"
                            :options="warningsStore.behaviorCourses"
                            optionLabel="title"
                            optionValue="id"
                            class="w-full"
                            :placeholder="$t('sis.warnings.filters.allCourses')"
                            showClear
                        />
                    </div>
                    <div>
                        <label class="mb-1 block text-xs font-semibold text-surface-500 dark:text-surface-300">{{ $t("sis.warnings.filters.academicYear") }}</label>
                        <Select
                            v-model="filters.academicYearId"
                            :options="warningsStore.academicYears"
                            optionLabel="title"
                            optionValue="id"
                            class="w-full"
                            :placeholder="$t('sis.warnings.filters.allAcademicYears')"
                            showClear
                        />
                    </div>
                    <div>
                        <label class="mb-1 block text-xs font-semibold text-surface-500 dark:text-surface-300">{{ $t("sis.warnings.filters.status") }}</label>
                        <Select
                            v-model="filters.isActive"
                            :options="statusOptions"
                            optionLabel="label"
                            optionValue="value"
                            class="w-full"
                            :placeholder="$t('sis.warnings.filters.allStatuses')"
                            showClear
                        />
                    </div>
                </div>
                <div class="mt-3 flex justify-end">
                    <Button class="ws-primary-btn gap-2" @click="fetchRules">
                        <Search class="h-4 w-4" />
                        <span>{{ $t("sis.warnings.refresh") }}</span>
                    </Button>
                </div>
            </section>

            <section class="rounded-2xl border border-surface-200 bg-white shadow-sm dark:border-surface-700 dark:bg-surface-900">
                <div v-if="warningsStore.loadingRules" class="flex min-h-56 items-center justify-center">
                    <ProgressSpinner />
                </div>
                <div
                    v-else-if="warningsStore.warningRules.length === 0"
                    class="flex min-h-56 flex-col items-center justify-center gap-2 px-4 text-center"
                >
                    <OctagonX class="h-10 w-10 text-surface-400 dark:text-surface-500" />
                    <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0">{{ $t("sis.warnings.noRulesTitle") }}</h3>
                    <p class="text-sm text-surface-500 dark:text-surface-300">{{ $t("sis.warnings.noRulesDesc") }}</p>
                </div>
                <DataTable
                    v-else
                    :value="warningsStore.warningRules"
                    stripedRows
                    paginator
                    :rows="10"
                    :rowsPerPageOptions="[10, 20, 50]"
                    class="ws-table"
                >
                    <Column :header="$t('sis.warnings.table.index')" style="width: 4rem">
                        <template #body="{ index }">
                            <span class="font-semibold">{{ index + 1 }}</span>
                        </template>
                    </Column>
                    <Column field="courseTitle" :header="$t('sis.warnings.table.course')">
                        <template #body="{ data }">
                            <div class="flex flex-col">
                                <span class="font-semibold text-primary-600">{{ data.courseTitle }}</span>
                                <span class="text-xs text-surface-500 dark:text-surface-300">{{ data.courseCode }}</span>
                            </div>
                        </template>
                    </Column>
                    <Column field="academicYearTitle" :header="$t('sis.warnings.table.academicYear')" />
                    <Column field="warningLevel" :header="$t('sis.warnings.table.level')">
                        <template #body="{ data }">
                            <span :class="levelClass(data.warningLevel)">
                                {{ levelLabel(data.warningLevel) }}
                            </span>
                        </template>
                    </Column>
                    <Column field="pointsLostThreshold" :header="$t('sis.warnings.table.pointsThreshold')">
                        <template #body="{ data }">
                            <span class="font-semibold">{{ formatPoints(data.pointsLostThreshold) }} {{ $t("sis.warnings.pointsUnit") }}</span>
                        </template>
                    </Column>
                    <Column field="description" :header="$t('sis.warnings.table.description')">
                        <template #body="{ data }">
                            <span class="text-surface-700 dark:text-surface-200">{{ data.description || $t("sis.warnings.placeholders.noDescription") }}</span>
                        </template>
                    </Column>
                    <Column field="isActive" :header="$t('sis.warnings.table.status')">
                        <template #body="{ data }">
                            <span :class="data.isActive ? 'ws-status-active' : 'ws-status-cancelled'">
                                {{ data.isActive ? $t("sis.warnings.statuses.active") : $t("sis.warnings.statuses.inactive") }}
                            </span>
                        </template>
                    </Column>
                    <Column :header="$t('sis.warnings.table.actions')" style="width: 8rem">
                        <template #body="{ data }">
                            <div class="flex items-center gap-1">
                                <Button class="ws-icon-btn" @click="openEditDialog(data)">
                                    <Pencil class="h-4 w-4" />
                                </Button>
                                <Button class="ws-icon-btn ws-danger" @click="deleteRule(data)">
                                    <Trash class="h-4 w-4" />
                                </Button>
                            </div>
                        </template>
                    </Column>
                </DataTable>
            </section>
        </div>

        <Dialog
            v-model:visible="dialogVisible"
            :title="isEditMode ? $t('sis.warnings.editRuleTitle') : $t('sis.warnings.createRuleTitle')"
            :subtitle="$t('sis.warnings.ruleDialogSubtitle')"
            icon="TriangleAlert"
            modal
            :style="{ width: '48rem', maxWidth: '95vw' }"
        >
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <label class="mb-1 block text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.warnings.fields.course") }}</label>
                    <Select
                        v-model="form.courseId"
                        :options="warningsStore.behaviorCourses"
                        optionLabel="title"
                        optionValue="id"
                        class="w-full"
                        :placeholder="$t('sis.warnings.placeholders.selectCourse')"
                    />
                </div>
                <div>
                    <label class="mb-1 block text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.warnings.fields.academicYear") }}</label>
                    <Select
                        v-model="form.academicYearId"
                        :options="warningsStore.academicYears"
                        optionLabel="title"
                        optionValue="id"
                        class="w-full"
                        :placeholder="$t('sis.warnings.placeholders.selectAcademicYear')"
                    />
                </div>
                <div>
                    <label class="mb-1 block text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.warnings.fields.warningLevel") }}</label>
                    <InputNumber v-model="form.warningLevel" :min="1" :useGrouping="false" inputClass="w-full" />
                </div>
                <div>
                    <label class="mb-1 block text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.warnings.fields.pointsThreshold") }}</label>
                    <InputNumber
                        v-model="form.pointsLostThreshold"
                        :min="0"
                        :minFractionDigits="0"
                        :maxFractionDigits="2"
                        inputClass="w-full"
                    />
                </div>
                <div class="md:col-span-2">
                    <label class="mb-1 block text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.warnings.fields.description") }}</label>
                    <Textarea v-model="form.description" rows="3" class="w-full" />
                </div>
                <div class="md:col-span-2">
                    <div class="flex h-[44px] items-center justify-between rounded-lg border border-surface-200 bg-surface-50 px-3 dark:border-surface-700 dark:bg-surface-800">
                        <span class="text-sm text-surface-700 dark:text-surface-200">{{ $t("sis.warnings.fields.isActive") }}</span>
                        <ToggleSwitch v-model="form.isActive" />
                    </div>
                </div>
            </div>

            <div class="mt-5 flex justify-end gap-2">
                <SecondaryButton @click="dialogVisible = false">{{ $t("sis.warnings.actions.cancel") }}</SecondaryButton>
                <Button class="ws-primary-btn" :loading="saving" @click="saveRule">
                    {{ isEditMode ? $t("sis.warnings.actions.saveChanges") : $t("sis.warnings.actions.createRule") }}
                </Button>
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { useWarningsStore } from "@/projects/sis/stores/warningsStore";

const { t, locale } = useI18n();
const warningsStore = useWarningsStore();

const dialogVisible = ref(false);
const saving = ref(false);
const editingRow = ref(null);

const filters = reactive({
    courseId: null,
    academicYearId: null,
    isActive: null,
    searchTerm: "",
});

const form = reactive({
    id: null,
    courseId: null,
    academicYearId: null,
    warningLevel: 1,
    pointsLostThreshold: 0,
    description: "",
    isActive: true,
});

const statusOptions = computed(() => [
    { label: t("sis.warnings.filters.allStatuses"), value: null },
    { label: t("sis.warnings.statuses.active"), value: true },
    { label: t("sis.warnings.statuses.inactive"), value: false },
]);

const isEditMode = computed(() => editingRow.value != null);

const activeFilterPayload = computed(() => ({
    courseId: filters.courseId,
    academicYearId: filters.academicYearId,
    isActive: filters.isActive,
    searchTerm: filters.searchTerm?.trim() || null,
}));

const levelLabel = (level) => {
    if (level === 1) return t("sis.warnings.levels.first");
    if (level === 2) return t("sis.warnings.levels.second");
    if (level === 3) return t("sis.warnings.levels.third");
    return t("sis.warnings.levels.levelN", { level });
};

const levelClass = (level) => {
    if (level === 1) return "ws-level ws-level-1";
    if (level === 2) return "ws-level ws-level-2";
    if (level === 3) return "ws-level ws-level-3";
    return "ws-level ws-level-4";
};

const formatPoints = (value) => {
    if (value === null || value === undefined || Number.isNaN(Number(value))) return "0";
    return Number(value).toLocaleString(locale.value?.startsWith("ar") ? "ar-EG" : "en-US");
};

const fetchRules = async () => {
    await warningsStore.getWarningRules(activeFilterPayload.value);
};

const resetForm = () => {
    form.id = null;
    form.courseId = null;
    form.academicYearId = null;
    form.warningLevel = 1;
    form.pointsLostThreshold = 0;
    form.description = "";
    form.isActive = true;
};

const openCreateDialog = () => {
    editingRow.value = null;
    resetForm();
    dialogVisible.value = true;
};

const openEditDialog = (row) => {
    editingRow.value = row;
    form.id = row.id;
    form.courseId = row.courseId;
    form.academicYearId = row.academicYearId;
    form.warningLevel = row.warningLevel;
    form.pointsLostThreshold = Number(row.pointsLostThreshold || 0);
    form.description = row.description || "";
    form.isActive = !!row.isActive;
    dialogVisible.value = true;
};

const saveRule = async () => {
    if (!form.courseId || !form.academicYearId || Number(form.warningLevel) <= 0) return;

    const payload = {
        courseId: Number(form.courseId),
        academicYearId: Number(form.academicYearId),
        warningLevel: Number(form.warningLevel),
        pointsLostThreshold: Number(form.pointsLostThreshold || 0),
        description: form.description || null,
        isActive: !!form.isActive,
    };

    saving.value = true;
    try {
        if (isEditMode.value) {
            await warningsStore.updateWarningRule({ ...payload, id: form.id }, activeFilterPayload.value);
        } else {
            await warningsStore.createWarningRule(payload, activeFilterPayload.value);
        }
        dialogVisible.value = false;
    } finally {
        saving.value = false;
    }
};

const deleteRule = async (row) => {
    const confirmed = window.confirm(
        t("sis.warnings.confirmDeleteRule", {
            course: row.courseTitle || "",
            level: levelLabel(row.warningLevel),
        })
    );
    if (!confirmed) return;
    await warningsStore.deleteWarningRule(row.id, activeFilterPayload.value);
};

onMounted(async () => {
    await warningsStore.loadLookups();
    await fetchRules();
});
</script>

<style scoped>
.ws-primary-btn {
    background: #0e58ec !important;
    border-color: #0e58ec !important;
    color: #fff !important;
    border-radius: 0.65rem !important;
    font-weight: 600;
}

.ws-level {
    display: inline-flex;
    border-radius: 9999px;
    padding: 0.15rem 0.7rem;
    font-size: 0.75rem;
    font-weight: 600;
}

.ws-level-1 {
    background: #fef3c7;
    color: #92400e;
}

.ws-level-2 {
    background: #ffedd5;
    color: #9a3412;
}

.ws-level-3 {
    background: #fee2e2;
    color: #991b1b;
}

.ws-level-4 {
    background: #ede9fe;
    color: #5b21b6;
}

.ws-status-active,
.ws-status-cancelled {
    display: inline-flex;
    border-radius: 9999px;
    padding: 0.2rem 0.75rem;
    font-size: 0.75rem;
    font-weight: 600;
}

.ws-status-active {
    background: #dcfce7;
    color: #166534;
}

.ws-status-cancelled {
    background: #f3f4f6;
    color: #374151;
}

:global(.dark) .ws-status-cancelled {
    background: #334155;
    color: #e2e8f0;
}

.ws-icon-btn {
    border: none !important;
    background: transparent !important;
    color: #6b7280 !important;
    width: 2.2rem;
    height: 2.2rem;
    border-radius: 0.5rem !important;
}

.ws-icon-btn:hover {
    background: #eff6ff !important;
    color: #0e58ec !important;
}

.ws-icon-btn.ws-danger:hover {
    background: #fee2e2 !important;
    color: #ef4444 !important;
}

.ws-search-field {
    position: relative;
}

.ws-search-icon {
    position: absolute;
    inset-inline-start: 0.75rem;
    top: 50%;
    transform: translateY(-50%);
    color: #6b7280;
    pointer-events: none;
    z-index: 2;
}

.ws-search-input :deep(input) {
    padding-inline-start: 2.2rem;
}

:global(.dark) .ws-icon-btn {
    color: #94a3b8 !important;
}

:global(.dark) .ws-icon-btn:hover {
    background: #1e293b !important;
    color: #93c5fd !important;
}

:global(.dark) .ws-icon-btn.ws-danger:hover {
    background: #7f1d1d !important;
    color: #fca5a5 !important;
}

:global(.dark) .ws-search-icon {
    color: #94a3b8;
}
</style>
