<template>
    <div class="warnings-page min-h-screen bg-surface-50 p-4 dark:bg-surface-950 md:p-6">
        <div class="mx-auto flex w-full max-w-[1400px] flex-col gap-5">
            <section class="rounded-2xl border border-surface-200 bg-white p-5 shadow-sm dark:border-surface-700 dark:bg-surface-900">
                <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <h1 class="text-3xl font-bold text-surface-900 dark:text-surface-0">{{ $t("sis.warnings.issuedTitle") }}</h1>
                        <p class="mt-1 text-sm text-surface-500 dark:text-surface-300">
                            {{ $t("sis.warnings.issuedSubtitle") }}
                        </p>
                    </div>
                    <Button class="ws-primary-btn gap-2" @click="openIssueDialog">
                        <FileWarning class="h-4 w-4" />
                        <span>{{ $t("sis.warnings.actions.issueWarning") }}</span>
                    </Button>
                </div>
            </section>

            <section class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                <div class="ws-stat ws-stat-total">
                    <FileText class="h-5 w-5" />
                    <span>{{ $t("sis.warnings.stats.total") }}</span>
                    <h3>{{ stats.total }}</h3>
                </div>
                <div class="ws-stat ws-stat-active">
                    <TriangleAlert class="h-5 w-5" />
                    <span>{{ $t("sis.warnings.stats.activeNow") }}</span>
                    <h3>{{ stats.active }}</h3>
                </div>
                <div class="ws-stat ws-stat-resolved">
                    <CheckCircle class="h-5 w-5" />
                    <span>{{ $t("sis.warnings.stats.resolved") }}</span>
                    <h3>{{ stats.resolved }}</h3>
                </div>
                <div class="ws-stat ws-stat-rate">
                    <FileSpreadsheet class="h-5 w-5" />
                    <span>{{ $t("sis.warnings.stats.ackRate") }}</span>
                    <h3>{{ stats.ackRate }}%</h3>
                </div>
            </section>

            <section class="rounded-2xl border border-surface-200 bg-white p-4 shadow-sm dark:border-surface-700 dark:bg-surface-900">
                <div class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-6">
                    <div class="xl:col-span-2">
                        <label class="mb-1 block text-xs font-semibold text-surface-500 dark:text-surface-300">{{ $t("sis.warnings.filters.search") }}</label>
                        <div class="ws-search-field">
                            <Search class="ws-search-icon h-4 w-4" />
                            <InputText
                                v-model="filters.searchTerm"
                                class="w-full ws-search-input"
                                :placeholder="$t('sis.warnings.filters.searchIssuedPlaceholder')"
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
                        <label class="mb-1 block text-xs font-semibold text-surface-500 dark:text-surface-300">{{ $t("sis.warnings.filters.level") }}</label>
                        <Select
                            v-model="filters.warningLevel"
                            :options="levelOptions"
                            optionLabel="label"
                            optionValue="value"
                            class="w-full"
                            :placeholder="$t('sis.warnings.filters.allLevels')"
                            showClear
                        />
                    </div>
                    <div>
                        <label class="mb-1 block text-xs font-semibold text-surface-500 dark:text-surface-300">{{ $t("sis.warnings.filters.status") }}</label>
                        <Select
                            v-model="filters.status"
                            :options="statusFilterOptions"
                            optionLabel="label"
                            optionValue="value"
                            class="w-full"
                            :placeholder="$t('sis.warnings.filters.allStatuses')"
                            showClear
                        />
                    </div>
                </div>
                <div class="mt-3 flex justify-end">
                    <Button class="ws-primary-btn gap-2" @click="fetchWarnings">
                        <Search class="h-4 w-4" />
                        <span>{{ $t("sis.warnings.refresh") }}</span>
                    </Button>
                </div>
            </section>

            <section class="rounded-2xl border border-surface-200 bg-white shadow-sm dark:border-surface-700 dark:bg-surface-900">
                <div v-if="warningsStore.loadingWarnings" class="flex min-h-56 items-center justify-center">
                    <ProgressSpinner />
                </div>
                <div
                    v-else-if="warningsStore.studentWarnings.length === 0"
                    class="flex min-h-56 flex-col items-center justify-center gap-2 px-4 text-center"
                >
                    <OctagonX class="h-10 w-10 text-surface-400 dark:text-surface-500" />
                    <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0">{{ $t("sis.warnings.noIssuedTitle") }}</h3>
                    <p class="text-sm text-surface-500 dark:text-surface-300">{{ $t("sis.warnings.noIssuedDesc") }}</p>
                </div>
                <DataTable
                    v-else
                    :value="warningsStore.studentWarnings"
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
                    <Column field="studentName" :header="$t('sis.warnings.table.studentName')">
                        <template #body="{ data }">
                            <div class="flex flex-col">
                                <span class="font-semibold text-surface-900 dark:text-surface-0">{{ data.studentName }}</span>
                                <span class="text-xs text-surface-500 dark:text-surface-300">{{ data.studentNationalId }}</span>
                            </div>
                        </template>
                    </Column>
                    <Column field="courseTitle" :header="$t('sis.warnings.table.course')">
                        <template #body="{ data }">
                            <div class="flex flex-col">
                                <span class="font-semibold text-primary-600">{{ data.courseTitle }}</span>
                                <span class="text-xs text-surface-500 dark:text-surface-300">{{ data.academicYearTitle }}</span>
                            </div>
                        </template>
                    </Column>
                    <Column field="warningLevel" :header="$t('sis.warnings.table.level')">
                        <template #body="{ data }">
                            <span :class="levelClass(data.warningLevel)">
                                {{ levelLabel(data.warningLevel) }}
                            </span>
                        </template>
                    </Column>
                    <Column field="pointsLost" :header="$t('sis.warnings.table.pointsDeduction')">
                        <template #body="{ data }">
                            <span class="font-semibold text-red-500">-{{ formatPoints(data.pointsLost) }}</span>
                        </template>
                    </Column>
                    <Column field="issuedDate" :header="$t('sis.warnings.table.issuedDate')">
                        <template #body="{ data }">
                            {{ formatDate(data.issuedDate) }}
                        </template>
                    </Column>
                    <Column field="status" :header="$t('sis.warnings.table.status')">
                        <template #body="{ data }">
                            <span :class="statusClass(data.status)">
                                {{ statusLabel(data.status) }}
                            </span>
                        </template>
                    </Column>
                    <Column :header="$t('sis.warnings.table.acknowledgment')">
                        <template #body="{ data }">
                            <div class="flex items-center gap-2">
                                <CheckCircle v-if="data.isAcknowledged" class="h-5 w-5 text-emerald-500" />
                                <XCircle v-else class="h-5 w-5 text-red-500" />
                                <span class="text-xs text-surface-500 dark:text-surface-300">
                                    {{ data.isAcknowledged ? $t("sis.warnings.statuses.signed") : $t("sis.warnings.statuses.unsigned") }}
                                </span>
                            </div>
                        </template>
                    </Column>
                    <Column :header="$t('sis.warnings.table.actions')" style="width: 16rem">
                        <template #body="{ data }">
                            <div class="flex items-center gap-2">
                                <Select
                                    :modelValue="normalizeStatus(data.status)"
                                    :options="statusUpdateOptions"
                                    optionLabel="label"
                                    optionValue="value"
                                    class="w-[8rem]"
                                    @update:modelValue="(value) => changeStatus(data, value)"
                                />
                                <Button class="ws-icon-btn" @click="toggleAcknowledge(data)">
                                    <FilePen class="h-4 w-4" />
                                </Button>
                            </div>
                        </template>
                    </Column>
                </DataTable>
            </section>
        </div>

        <Dialog
            v-model:visible="issueDialogVisible"
            :title="$t('sis.warnings.issueDialogTitle')"
            :subtitle="$t('sis.warnings.issueDialogSubtitle')"
            icon="FileWarning"
            modal
            :style="{ width: '52rem', maxWidth: '95vw' }"
        >
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <label class="mb-1 block text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.warnings.fields.student") }}</label>
                    <Select
                        v-model="issueForm.personUniversityId"
                        :options="warningsStore.students"
                        optionLabel="fullName"
                        optionValue="personUniversityId"
                        class="w-full"
                        :placeholder="$t('sis.warnings.placeholders.selectStudent')"
                        filter
                    />
                </div>
                <div>
                    <label class="mb-1 block text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.warnings.fields.course") }}</label>
                    <Select
                        v-model="issueForm.courseId"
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
                        v-model="issueForm.academicYearId"
                        :options="warningsStore.academicYears"
                        optionLabel="title"
                        optionValue="id"
                        class="w-full"
                        :placeholder="$t('sis.warnings.placeholders.selectAcademicYear')"
                    />
                </div>
                <div>
                    <label class="mb-1 block text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.warnings.fields.semesterOptional") }}</label>
                    <Select
                        v-model="issueForm.semesterId"
                        :options="warningsStore.semesters"
                        optionLabel="title"
                        optionValue="id"
                        class="w-full"
                        :placeholder="$t('sis.warnings.placeholders.selectSemester')"
                        showClear
                    />
                </div>
                <div class="md:col-span-2">
                    <label class="mb-1 block text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.warnings.fields.pointsLostTotal") }}</label>
                    <InputNumber
                        v-model="issueForm.pointsLost"
                        :min="0"
                        :minFractionDigits="0"
                        :maxFractionDigits="2"
                        inputClass="w-full"
                    />
                </div>
                <div class="md:col-span-2">
                    <label class="mb-1 block text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.warnings.fields.notes") }}</label>
                    <Textarea v-model="issueForm.notes" rows="3" class="w-full" />
                </div>
            </div>

            <div class="mt-5 flex justify-end gap-2">
                <SecondaryButton @click="issueDialogVisible = false">{{ $t("sis.warnings.actions.cancel") }}</SecondaryButton>
                <Button class="ws-primary-btn" :loading="issuing" @click="issueWarning">
                    {{ $t("sis.warnings.actions.issueByRules") }}
                </Button>
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { useWarningsStore } from "@/projects/sis/stores/warningsStore";

const { t, locale } = useI18n();
const warningsStore = useWarningsStore();

const issueDialogVisible = ref(false);
const issuing = ref(false);

const filters = reactive({
    courseId: null,
    academicYearId: null,
    warningLevel: null,
    status: null,
    searchTerm: "",
});

const issueForm = reactive({
    personUniversityId: null,
    courseId: null,
    academicYearId: null,
    semesterId: null,
    pointsLost: 0,
    notes: "",
});

const levelOptions = computed(() => [
    { label: t("sis.warnings.filters.allLevels"), value: null },
    { label: t("sis.warnings.levels.first"), value: 1 },
    { label: t("sis.warnings.levels.second"), value: 2 },
    { label: t("sis.warnings.levels.third"), value: 3 },
    { label: t("sis.warnings.levels.levelN", { level: 4 }), value: 4 },
]);

const statusFilterOptions = computed(() => [
    { label: t("sis.warnings.filters.allStatuses"), value: null },
    { label: t("sis.warnings.statuses.active"), value: "Active" },
    { label: t("sis.warnings.statuses.resolved"), value: "Resolved" },
    { label: t("sis.warnings.statuses.cancelled"), value: "Cancelled" },
]);

const statusUpdateOptions = computed(() => [
    { label: t("sis.warnings.statuses.active"), value: "Active" },
    { label: t("sis.warnings.statuses.resolved"), value: "Resolved" },
    { label: t("sis.warnings.statuses.cancelled"), value: "Cancelled" },
]);

const activeFilterPayload = computed(() => ({
    courseId: filters.courseId,
    academicYearId: filters.academicYearId,
    warningLevel: filters.warningLevel,
    status: filters.status,
    searchTerm: filters.searchTerm?.trim() || null,
}));

const stats = computed(() => {
    const list = warningsStore.studentWarnings || [];
    const total = list.length;
    const active = list.filter((w) => normalizeStatus(w.status) === "Active").length;
    const resolved = list.filter((w) => normalizeStatus(w.status) === "Resolved").length;
    const acknowledged = list.filter((w) => !!w.isAcknowledged).length;
    const ackRate = total === 0 ? 0 : Math.round((acknowledged / total) * 100);
    return { total, active, resolved, ackRate };
});

const normalizeStatus = (status) => {
    if (typeof status === "string") return status;
    if (status === 1) return "Resolved";
    if (status === 2) return "Cancelled";
    return "Active";
};

const statusLabel = (status) => {
    const normalized = normalizeStatus(status);
    if (normalized === "Resolved") return t("sis.warnings.statuses.resolved");
    if (normalized === "Cancelled") return t("sis.warnings.statuses.cancelled");
    return t("sis.warnings.statuses.active");
};

const statusClass = (status) => {
    const normalized = normalizeStatus(status);
    if (normalized === "Resolved") return "ws-status-resolved";
    if (normalized === "Cancelled") return "ws-status-cancelled";
    return "ws-status-active";
};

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

const formatPoints = (value) => Number(value || 0).toLocaleString(locale.value?.startsWith("ar") ? "ar-EG" : "en-US");

const formatDate = (value) => {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";
    return date.toLocaleDateString(locale.value?.startsWith("ar") ? "ar-EG" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
};

const fetchWarnings = async () => {
    await warningsStore.getStudentWarnings(activeFilterPayload.value);
};

const changeStatus = async (row, status) => {
    if (!status || normalizeStatus(row.status) === status) return;
    await warningsStore.updateWarningStatus(row.id, status, "", activeFilterPayload.value);
};

const toggleAcknowledge = async (row) => {
    await warningsStore.updateWarningAcknowledgment(row.id, !row.isAcknowledged, activeFilterPayload.value);
};

const resetIssueForm = () => {
    issueForm.personUniversityId = null;
    issueForm.courseId = null;
    issueForm.academicYearId = null;
    issueForm.semesterId = null;
    issueForm.pointsLost = 0;
    issueForm.notes = "";
};

const openIssueDialog = () => {
    resetIssueForm();
    issueDialogVisible.value = true;
};

const issueWarning = async () => {
    if (!issueForm.personUniversityId || !issueForm.courseId || !issueForm.academicYearId) return;

    const payload = {
        personUniversityId: Number(issueForm.personUniversityId),
        courseId: Number(issueForm.courseId),
        academicYearId: Number(issueForm.academicYearId),
        semesterId: issueForm.semesterId ? Number(issueForm.semesterId) : null,
        pointsLost: Number(issueForm.pointsLost || 0),
        notes: issueForm.notes || null,
    };

    issuing.value = true;
    try {
        await warningsStore.issueWarningsFromPoints(payload, activeFilterPayload.value);
        issueDialogVisible.value = false;
    } finally {
        issuing.value = false;
    }
};

onMounted(async () => {
    await warningsStore.loadLookups();
    await fetchWarnings();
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

.ws-stat {
    border-radius: 0.9rem;
    border: 1px solid #e5e7eb;
    background: #fff;
    padding: 1rem 1.1rem;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    box-shadow: 0 1px 3px rgb(0 0 0 / 0.08);
}

:global(.dark) .ws-stat {
    border-color: #334155;
    background: #0f172a;
    box-shadow: none;
}

.ws-stat span {
    font-size: 0.78rem;
    color: #6b7280;
    font-weight: 600;
}

:global(.dark) .ws-stat span {
    color: #94a3b8;
}

.ws-stat h3 {
    font-size: 2rem;
    font-weight: 700;
    line-height: 1;
}

.ws-stat-total {
    background: #f3f6ff;
}

.ws-stat-total h3 {
    color: #1f2937;
}

:global(.dark) .ws-stat-total {
    background: #1e293b;
}

:global(.dark) .ws-stat-total h3 {
    color: #e2e8f0;
}

.ws-stat-active {
    background: #fee2e2;
}

.ws-stat-active h3 {
    color: #dc2626;
}

:global(.dark) .ws-stat-active {
    background: #3f1d2e;
}

:global(.dark) .ws-stat-active h3 {
    color: #fca5a5;
}

.ws-stat-resolved {
    background: #dcfce7;
}

.ws-stat-resolved h3 {
    color: #16a34a;
}

:global(.dark) .ws-stat-resolved {
    background: #0f2f27;
}

:global(.dark) .ws-stat-resolved h3 {
    color: #6ee7b7;
}

.ws-stat-rate {
    background: #fef3c7;
}

.ws-stat-rate h3 {
    color: #ea580c;
}

:global(.dark) .ws-stat-rate {
    background: #3a2a10;
}

:global(.dark) .ws-stat-rate h3 {
    color: #fdba74;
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
.ws-status-resolved,
.ws-status-cancelled {
    display: inline-flex;
    border-radius: 9999px;
    padding: 0.2rem 0.75rem;
    font-size: 0.75rem;
    font-weight: 600;
}

.ws-status-active {
    background: #fee2e2;
    color: #ef4444;
}

.ws-status-resolved {
    background: #dbeafe;
    color: #1e40af;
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

:global(.dark) .ws-search-icon {
    color: #94a3b8;
}
</style>
