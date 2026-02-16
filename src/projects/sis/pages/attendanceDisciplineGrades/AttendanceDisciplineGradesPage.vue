<template>
    <div class="ad-page" :dir="pageDirection">
        <div class="ad-shell">
            <section class="ad-header-card">
                <div class="ad-title-row">
                    <div class="ad-title-badge">
                        <Shield class="h-5 w-5" />
                    </div>
                    <div>
                        <h1 class="ad-title">{{ $t("sis.attendanceDisciplineGrades.title") }}</h1>
                        <p class="ad-subtitle">{{ $t("sis.attendanceDisciplineGrades.subtitle") }}</p>
                    </div>
                </div>
            </section>

            <section class="ad-filter-card">
                <div class="ad-filter-grid">
                    <div class="ad-field">
                        <label class="ad-label required">{{ $t("sis.attendanceDisciplineGrades.filters.university") }}</label>
                        <Select
                            v-model="gradesStore.selectedUniversityId"
                            :options="universities"
                            optionLabel="label"
                            optionValue="id"
                            :placeholder="$t('sis.attendanceDisciplineGrades.filters.selectUniversity')"
                            :class="{ 'ring-2 ring-red-500': validationErrors.university }"
                            @change="onUniversityChange"
                        />
                    </div>
                    <div class="ad-field">
                        <label class="ad-label required">{{ $t("sis.attendanceDisciplineGrades.filters.academicYear") }}</label>
                        <Select
                            v-model="gradesStore.selectedAcademicYearId"
                            :options="academicYears"
                            optionLabel="label"
                            optionValue="id"
                            :placeholder="$t('sis.attendanceDisciplineGrades.filters.selectAcademicYear')"
                            :class="{ 'ring-2 ring-red-500': validationErrors.academicYear }"
                        />
                    </div>
                    <div class="ad-field">
                        <label class="ad-label required">{{ $t("sis.attendanceDisciplineGrades.filters.academicLevel") }}</label>
                        <Select
                            v-model="gradesStore.selectedAcademicLevelId"
                            :options="academicLevels"
                            optionLabel="label"
                            optionValue="id"
                            :placeholder="$t('sis.attendanceDisciplineGrades.filters.selectAcademicLevel')"
                            :class="{ 'ring-2 ring-red-500': validationErrors.academicLevel }"
                            @change="onAcademicLevelChange"
                        />
                    </div>
                    <div class="ad-field">
                        <label class="ad-label required">{{ $t("sis.attendanceDisciplineGrades.filters.iteration") }}</label>
                        <Select
                            v-model="gradesStore.selectedAcademicLevelIterationId"
                            :options="iterations"
                            optionLabel="label"
                            optionValue="id"
                            :loading="gradesStore.iterationsLoading"
                            :disabled="!gradesStore.selectedUniversityId || !gradesStore.selectedAcademicLevelId || gradesStore.iterationsLoading"
                            :placeholder="$t('sis.attendanceDisciplineGrades.filters.selectIteration')"
                            :class="{ 'ring-2 ring-red-500': validationErrors.iteration }"
                        />
                    </div>
                    <div class="ad-field">
                        <label class="ad-label">{{ $t("sis.attendanceDisciplineGrades.filters.course") }}</label>
                        <Select
                            v-model="gradesStore.selectedCourseId"
                            :options="courses"
                            optionLabel="label"
                            optionValue="id"
                            :loading="gradesStore.coursesLoading"
                            :placeholder="$t('sis.attendanceDisciplineGrades.filters.selectCourse')"
                            showClear
                        />
                    </div>
                    <div class="ad-field">
                        <label class="ad-label">{{ $t("sis.attendanceDisciplineGrades.filters.section") }}</label>
                        <Select
                            v-model="gradesStore.selectedSectionId"
                            :options="sections"
                            optionLabel="label"
                            optionValue="id"
                            :placeholder="$t('sis.attendanceDisciplineGrades.filters.selectSection')"
                            showClear
                        />
                    </div>
                </div>

                <div class="ad-toolbar">
                    <div class="ad-search-box">
                        <Search class="ad-search-icon h-4 w-4" />
                        <InputText
                            v-model="gradesStore.searchTerm"
                            :placeholder="$t('sis.attendanceDisciplineGrades.filters.searchPlaceholder')"
                        />
                    </div>
                    <Button class="ad-primary-btn gap-2" :loading="gradesStore.loading" @click="handleSearch">
                        <Search class="h-4 w-4" />
                        <span>{{ $t("sis.attendanceDisciplineGrades.filters.search") }}</span>
                    </Button>
                    <SecondaryButton class="gap-2" @click="handleReset">
                        <RotateCcw class="h-4 w-4" />
                        <span>{{ $t("sis.attendanceDisciplineGrades.filters.reset") }}</span>
                    </SecondaryButton>
                </div>
            </section>

            <section class="ad-stats-grid">
                <article class="ad-stat-card">
                    <div class="ad-stat-icon ad-stat-total"><Users class="h-5 w-5" /></div>
                    <div>
                        <p class="ad-stat-label">{{ $t("sis.attendanceDisciplineGrades.stats.totalStudents") }}</p>
                        <h3 class="ad-stat-value">{{ formatNumber(stats.totalStudents, 0) }}</h3>
                    </div>
                </article>
                <article class="ad-stat-card">
                    <div class="ad-stat-icon ad-stat-deduction-avg"><BarChart3 class="h-5 w-5" /></div>
                    <div>
                        <p class="ad-stat-label">{{ $t("sis.attendanceDisciplineGrades.stats.averageGrade") }}</p>
                        <h3 class="ad-stat-value">{{ formatDeduction(stats.averageDeduction, 1) }}</h3>
                    </div>
                </article>
                <article class="ad-stat-card">
                    <div class="ad-stat-icon ad-stat-deduction-high"><Star class="h-5 w-5" /></div>
                    <div>
                        <p class="ad-stat-label">{{ $t("sis.attendanceDisciplineGrades.stats.highestGrade") }}</p>
                        <h3 class="ad-stat-value">{{ formatDeduction(stats.highestDeduction, 1) }}</h3>
                    </div>
                </article>
                <article class="ad-stat-card">
                    <div class="ad-stat-icon ad-stat-deduction-low"><AlertTriangle class="h-5 w-5" /></div>
                    <div>
                        <p class="ad-stat-label">{{ $t("sis.attendanceDisciplineGrades.stats.lowestGrade") }}</p>
                        <h3 class="ad-stat-value">{{ formatDeduction(stats.lowestDeduction, 1) }}</h3>
                    </div>
                </article>
            </section>

            <section class="ad-table-card">
                <div v-if="gradesStore.loading" class="ad-empty-state">
                    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600"></div>
                    <span>{{ $t("loading") }}</span>
                </div>
                <div v-else-if="gradesStore.rows.length === 0" class="ad-empty-state">
                    <FileQuestion class="h-9 w-9" />
                    <h3>{{ gradesStore.searched ? $t("sis.attendanceDisciplineGrades.noResults") : $t("sis.attendanceDisciplineGrades.initialTitle") }}</h3>
                    <p>{{ gradesStore.searched ? $t("sis.attendanceDisciplineGrades.noResultsDescription") : $t("sis.attendanceDisciplineGrades.initialDescription") }}</p>
                </div>

                <DataTable
                    v-else
                    :value="gradesStore.rows"
                    stripedRows
                    paginator
                    :rows="10"
                    :rowsPerPageOptions="[10, 20, 50]"
                >
                    <Column :header="$t('sis.attendanceDisciplineGrades.table.rank')"><template #body="{ data }">{{ data.studentRank || '-' }}</template></Column>
                    <Column :header="$t('sis.attendanceDisciplineGrades.table.studentName')"><template #body="{ data }"><span class="font-semibold">{{ data.studentName || '-' }}</span></template></Column>
                    <Column :header="$t('sis.attendanceDisciplineGrades.table.militaryNumber')"><template #body="{ data }"><span class="font-mono">{{ data.studentMilitaryNumber || '-' }}</span></template></Column>
                    <Column :header="$t('sis.attendanceDisciplineGrades.table.level')"><template #body="{ data }">{{ data.academicLevelName || '-' }}</template></Column>
                    <Column :header="$t('sis.attendanceDisciplineGrades.table.iteration')"><template #body="{ data }">{{ data.academicLevelIterationName || '-' }}</template></Column>
                    <Column :header="$t('sis.attendanceDisciplineGrades.table.course')"><template #body="{ data }">{{ data.courseName || '-' }}</template></Column>
                    <Column :header="$t('sis.attendanceDisciplineGrades.table.courseMaxGrade')"><template #body="{ data }">{{ formatNumber(data.courseMaxDegree, 1) }}</template></Column>
                    <Column :header="$t('sis.attendanceDisciplineGrades.table.totalDeduction')"><template #body="{ data }"><span class="ad-deduction">{{ formatDeduction(data.totalDeduction, 1) }}</span></template></Column>
                    <Column :header="$t('sis.attendanceDisciplineGrades.table.deductionPercentage')"><template #body="{ data }">{{ formatPercent(data.deductionPercent) }}</template></Column>
                    <Column :header="$t('sis.attendanceDisciplineGrades.table.finalGrade')"><template #body="{ data }"><span :class="gradeTextClass(data.gradePercent)">{{ formatNumber(data.finalDegree, 1) }}</span></template></Column>
                    <Column :header="$t('sis.attendanceDisciplineGrades.table.percentage')"><template #body="{ data }">{{ formatPercent(data.gradePercent) }}</template></Column>
                    <Column :header="$t('sis.attendanceDisciplineGrades.table.actions')">
                        <template #body="{ data }">
                            <Button class="ad-icon-btn" @click="openDetails(data)"><Eye class="h-4 w-4" /></Button>
                        </template>
                    </Column>
                </DataTable>
            </section>
        </div>

        <Dialog
            v-model:visible="detailsDialogVisible"
            :title="$t('sis.attendanceDisciplineGrades.details.title')"
            :subtitle="$t('sis.attendanceDisciplineGrades.details.subtitle')"
            icon="Info"
            modal
            :style="{ width: '62rem', maxWidth: '96vw' }"
            @hide="onDetailsDialogHide"
        >
            <div class="ad-modal-body">
                <div v-if="gradesStore.detailsLoading" class="ad-modal-loading">
                    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600"></div>
                </div>

                <div class="ad-modal-top">
                    <section class="ad-student-card">
                        <div class="ad-student-grid">
                            <div class="ad-student-item">
                                <p class="ad-mini-label">{{ $t("sis.attendanceDisciplineGrades.details.studentName") }}</p>
                                <p class="ad-mini-value">{{ modalData.studentName || '-' }}</p>
                            </div>
                            <div class="ad-student-item">
                                <p class="ad-mini-label">{{ $t("sis.attendanceDisciplineGrades.details.militaryNumber") }}</p>
                                <p class="ad-mini-value">{{ modalData.studentMilitaryNumber || '-' }}</p>
                            </div>
                            <div class="ad-student-item">
                                <p class="ad-mini-label">{{ $t("sis.attendanceDisciplineGrades.details.levelIteration") }}</p>
                                <p class="ad-mini-value">{{ modalData.academicLevelName || '-' }} / {{ modalData.academicLevelIterationName || '-' }}</p>
                            </div>
                            <div class="ad-student-item">
                                <p class="ad-mini-label">{{ $t("sis.attendanceDisciplineGrades.details.rank") }}</p>
                                <p class="ad-mini-value">{{ modalData.studentRank || '-' }}</p>
                            </div>
                        </div>
                    </section>

                    <section class="ad-grade-card">
                        <p class="ad-mini-label">{{ $t("sis.attendanceDisciplineGrades.details.finalGrade") }}</p>
                        <p class="ad-grade-main">{{ formatNumber(modalData.finalDegree, 1) }}</p>
                        <p class="ad-grade-sub">/ {{ formatNumber(modalData.courseMaxDegree, 1) }}</p>
                        <span class="ad-grade-pill" :class="gradeBadgeClass(modalData.gradePercent)">
                            {{ gradeBadgeLabel(modalData.gradePercent, modalData.letterGrade) }}
                        </span>
                    </section>
                </div>

                <div class="ad-ledger-head">
                    <h3 class="ad-ledger-title">{{ $t("sis.attendanceDisciplineGrades.details.recordsTitle") }}</h3>
                    <p class="ad-deductions-count">{{ $t("sis.attendanceDisciplineGrades.details.totalRecords") }}: {{ deductionEntries.length }}</p>
                </div>

                <DataTable class="ad-ledger-datatable" :value="deductionEntries" stripedRows>
                    <template #empty>
                        <div class="ad-ledger-empty">{{ $t("sis.attendanceDisciplineGrades.noResults") }}</div>
                    </template>
                    <Column header="#">
                        <template #body="{ index }">{{ index + 1 }}</template>
                    </Column>
                    <Column :header="$t('sis.attendanceDisciplineGrades.details.deductionAmount')">
                        <template #body="{ data }"><span class="ad-deduction">{{ formatDeduction(data.degree, 1) }}</span></template>
                    </Column>
                    <Column :header="$t('sis.attendanceDisciplineGrades.details.reason')">
                        <template #body="{ data }">{{ data.reason || '-' }}</template>
                    </Column>
                    <Column :header="$t('sis.attendanceDisciplineGrades.details.date')">
                        <template #body="{ data }">{{ formatDate(data.date) }}</template>
                    </Column>
                    <Column :header="$t('sis.attendanceDisciplineGrades.details.status')">
                        <template #body>
                            <span class="ad-sign-dot"></span>
                        </template>
                    </Column>
                </DataTable>

                <section class="ad-modal-summary">
                    <div class="ad-modal-progress">
                        <div class="ad-progress-head">
                            <span>{{ $t("sis.attendanceDisciplineGrades.details.disciplineIndex") }}</span>
                            <span>{{ formatPercent(disciplineProgress) }}</span>
                        </div>
                        <div class="ad-progress-track">
                            <div class="ad-progress-fill" :style="{ width: `${disciplineProgress}%` }"></div>
                        </div>
                        <p class="ad-progress-note">{{ $t("sis.attendanceDisciplineGrades.details.progressHint") }}</p>
                    </div>

                    <div class="ad-modal-metrics">
                        <div class="ad-metric-card">
                            <p class="ad-mini-label">{{ $t("sis.attendanceDisciplineGrades.details.fullGrade") }}</p>
                            <p class="ad-mini-value">{{ formatNumber(modalData.courseMaxDegree, 1) }}</p>
                        </div>
                        <div class="ad-metric-card">
                            <p class="ad-mini-label">{{ $t("sis.attendanceDisciplineGrades.details.totalDeductions") }}</p>
                            <p class="ad-mini-value ad-deduction">{{ formatDeduction(modalData.totalDeduction, 1) }}</p>
                        </div>
                        <div class="ad-metric-card">
                            <p class="ad-mini-label">{{ $t("sis.attendanceDisciplineGrades.details.remaining") }}</p>
                            <p class="ad-mini-value ad-final">{{ formatNumber(modalData.finalDegree, 1) }}</p>
                        </div>
                    </div>
                </section>

                <div class="ad-modal-actions">
                    <div class="ad-modal-actions-main">
                        <Button class="ad-primary-btn" @click="printDetails">{{ $t("sis.attendanceDisciplineGrades.details.printReport") }}</Button>
                        <SecondaryButton @click="exportPdf">{{ $t("sis.attendanceDisciplineGrades.details.exportPdf") }}</SecondaryButton>
                    </div>
                    <SecondaryButton @click="detailsDialogVisible = false">{{ $t("sis.attendanceDisciplineGrades.details.closeWindow") }}</SecondaryButton>
                </div>
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { useAttendanceDisciplineGradesStore } from "@/projects/sis/stores/attendanceDisciplineGradesStore";
import { useAcademicYearStore } from "@/projects/sis/stores/academicYearStore";
import { useSectionStore } from "@/projects/sis/stores/sectionStore";

const { locale } = useI18n();
const gradesStore = useAttendanceDisciplineGradesStore();
const sectionStore = useSectionStore();
const academicYearStore = useAcademicYearStore();

const detailsDialogVisible = ref(false);
const selectedRow = ref(null);
const validationErrors = ref({ university: false, academicYear: false, academicLevel: false, iteration: false });
const pageDirection = computed(() => (locale.value?.startsWith("ar") ? "rtl" : "ltr"));

const getLocalizedName = (item) => {
    if (!item) return "";
    if (locale.value === "ar") return item.nameAr || item.nameEn || item.name || item.title || "";
    return item.nameEn || item.nameAr || item.name || item.title || "";
};

const universities = computed(() => (sectionStore.universities || []).map((item) => ({ ...item, label: getLocalizedName(item) })));
const academicYears = computed(() => (academicYearStore.academicYears || []).map((item) => ({ ...item, label: item.title || getLocalizedName(item) })));
const academicLevels = computed(() => (sectionStore.academicLevels || []).map((item) => ({ ...item, label: getLocalizedName(item) })));
const sections = computed(() => (sectionStore.sections || []).map((item) => ({ ...item, label: item.name || getLocalizedName(item) })));
const iterations = computed(() => (gradesStore.iterations || []).map((item) => ({ ...item, label: item.name || getLocalizedName(item) })));
const courses = computed(() => (gradesStore.behaviorCourses || []).map((item) => ({ ...item, label: item.title ? `${item.code || ""} - ${item.title}` : getLocalizedName(item) })));
const selectedDetails = computed(() => gradesStore.details);
const modalData = computed(() => {
    const details = selectedDetails.value || {};
    const row = selectedRow.value || {};
    return {
        studentName: details.studentName || row.studentName || null,
        studentMilitaryNumber: details.studentMilitaryNumber || row.studentMilitaryNumber || null,
        studentRank: details.studentRank || row.studentRank || null,
        academicLevelName: details.academicLevelName || row.academicLevelName || null,
        academicLevelIterationName: details.academicLevelIterationName || row.academicLevelIterationName || null,
        courseMaxDegree: details.courseMaxDegree ?? row.courseMaxDegree ?? 0,
        finalDegree: details.finalDegree ?? row.finalDegree ?? 0,
        gradePercent: details.gradePercent ?? row.gradePercent ?? 0,
        letterGrade: details.letterGrade ?? row.letterGrade ?? null,
        totalDeduction: details.totalDeduction ?? row.totalDeduction ?? 0,
        deductions: Array.isArray(details.deductions) ? details.deductions : [],
    };
});
const deductionEntries = computed(() => modalData.value.deductions || []);

const stats = computed(() => {
    const rows = gradesStore.rows || [];
    const studentKeys = new Set(rows.map((row) => `${row.studentMilitaryNumber || ""}|${row.studentName || ""}`));
    const deductionValues = rows.map((row) => Number(row.totalDeduction)).filter((value) => Number.isFinite(value));
    if (deductionValues.length === 0) return { totalStudents: studentKeys.size, averageDeduction: 0, highestDeduction: 0, lowestDeduction: 0 };
    const total = deductionValues.reduce((acc, value) => acc + value, 0);
    return {
        totalStudents: studentKeys.size,
        averageDeduction: total / deductionValues.length,
        highestDeduction: Math.max(...deductionValues),
        lowestDeduction: Math.min(...deductionValues),
    };
});

const disciplineProgress = computed(() => {
    const maxDegree = Number(modalData.value.courseMaxDegree || 0);
    const finalDegree = Number(modalData.value.finalDegree || 0);
    if (!Number.isFinite(maxDegree) || maxDegree <= 0) return 0;
    return Math.min(100, Math.max(0, (finalDegree / maxDegree) * 100));
});

const formatNumber = (value, digits = 1) => {
    const number = Number(value);
    if (!Number.isFinite(number)) return "-";
    return number.toLocaleString(locale.value?.startsWith("ar") ? "ar-EG" : "en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
};

const formatDeduction = (value, digits = 1) => {
    const number = Number(value);
    if (!Number.isFinite(number)) return "-";
    const absValue = Math.abs(number);
    const formatted = formatNumber(absValue, digits);
    return absValue === 0 ? formatted : `-${formatted}`;
};

const formatPercent = (value) => {
    const number = Number(value);
    if (!Number.isFinite(number)) return "-";
    return `${number.toLocaleString(locale.value?.startsWith("ar") ? "ar-EG" : "en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
};

const formatDate = (value) => (value ? String(value).slice(0, 10) : "-");

const gradeTextClass = (gradePercent) => {
    const value = Number(gradePercent);
    if (!Number.isFinite(value)) return "";
    if (value >= 90) return "ad-grade-high";
    if (value >= 80) return "ad-grade-good";
    if (value >= 60) return "ad-grade-mid";
    return "ad-grade-low";
};

const gradeBadgeLabel = (gradePercent, letterGrade) => {
    if (letterGrade) return letterGrade;
    const value = Number(gradePercent);
    if (!Number.isFinite(value)) return locale.value?.startsWith("ar") ? "غير محدد" : "N/A";
    if (value >= 90) return locale.value?.startsWith("ar") ? "ممتاز" : "Excellent";
    if (value >= 80) return locale.value?.startsWith("ar") ? "جيد جدا" : "Very Good";
    if (value >= 60) return locale.value?.startsWith("ar") ? "جيد" : "Good";
    return locale.value?.startsWith("ar") ? "ضعيف" : "Weak";
};

const gradeBadgeClass = (gradePercent) => {
    const value = Number(gradePercent);
    if (!Number.isFinite(value)) return "ad-grade-pill-low";
    if (value >= 90) return "ad-grade-pill-high";
    if (value >= 80) return "ad-grade-pill-good";
    if (value >= 60) return "ad-grade-pill-mid";
    return "ad-grade-pill-low";
};

const onUniversityChange = async () => {
    gradesStore.selectedAcademicLevelId = null;
    gradesStore.selectedAcademicLevelIterationId = null;
    gradesStore.selectedSectionId = null;
    gradesStore.iterations = [];
    await gradesStore.getBehaviorCourses();
};

const onAcademicLevelChange = async () => {
    gradesStore.selectedAcademicLevelIterationId = null;
    gradesStore.selectedSectionId = null;
    gradesStore.iterations = [];
    if (gradesStore.selectedUniversityId && gradesStore.selectedAcademicLevelId) await gradesStore.getIterations();
};

const validateFilters = () => {
    validationErrors.value = {
        university: !gradesStore.selectedUniversityId,
        academicYear: !gradesStore.selectedAcademicYearId,
        academicLevel: !gradesStore.selectedAcademicLevelId,
        iteration: !gradesStore.selectedAcademicLevelIterationId,
    };
    return !Object.values(validationErrors.value).some(Boolean);
};

const handleSearch = async () => {
    if (!validateFilters()) return;
    await gradesStore.searchGrades();
};

const handleReset = () => {
    validationErrors.value = { university: false, academicYear: false, academicLevel: false, iteration: false };
    gradesStore.resetFilters();
};

const openDetails = async (row) => {
    selectedRow.value = row || null;
    detailsDialogVisible.value = true;
    if (!row?.finalGradeId) return;
    try {
        await gradesStore.getGradeDetails(row.finalGradeId);
    } catch (error) {
        // Keep row fallback visible even if detail API fails.
    }
};

const onDetailsDialogHide = () => {
    gradesStore.details = null;
    selectedRow.value = null;
};

const printDetails = () => {
    window.print();
};

const exportPdf = () => {
    window.print();
};

watch([() => gradesStore.selectedUniversityId, () => gradesStore.selectedAcademicLevelId], async ([universityId, academicLevelId]) => {
    if (universityId && academicLevelId) {
        await gradesStore.getIterations();
    } else {
        gradesStore.iterations = [];
        gradesStore.selectedAcademicLevelIterationId = null;
    }
});

onMounted(async () => {
    await Promise.all([
        sectionStore.getUniversities(),
        sectionStore.getAcademicLevels(),
        sectionStore.getSections(),
        academicYearStore.getAcademicYears(),
        gradesStore.getBehaviorCourses(),
    ]);
});

onUnmounted(() => {
    gradesStore.resetFilters();
});
</script>

<style scoped>
.ad-page {
    --ad-bg-start: #ede9fe;
    --ad-bg-mid: #f6f6f8;
    --ad-bg-end: #f6f6f8;
    --ad-card-bg: #ffffff;
    --ad-card-border: #e2e8f0;
    --ad-text: #1e293b;
    --ad-muted: #64748b;
    --ad-header-bg: #f8fafc;
    --ad-primary: #5b13ec;
    --ad-primary-soft: #ede9fe;
    --ad-green: #10b981;
    --ad-green-soft: #dcfce7;
    --ad-blue: #3b82f6;
    --ad-amber: #f59e0b;
    --ad-amber-soft: #fef3c7;
    --ad-red: #ef4444;
    --ad-red-soft: #fee2e2;
    --ad-summary-bg: #f8fafc;
    --ad-summary-accent-bg: #f5f3ff;
    --ad-summary-accent-border: #ddd6fe;
    --ad-progress-track: #e2e8f0;
    --ad-progress-head: #4c1d95;

    background: radial-gradient(circle at top right, var(--ad-bg-start) 0%, var(--ad-bg-mid) 40%, var(--ad-bg-end) 100%);
    min-height: 100%;
    padding-block: 1rem;
    padding-inline: 0.4rem;
    color: var(--ad-text);
    font-family: "IBM Plex Sans Arabic", sans-serif;
}

:global(.dark) .ad-page {
    --ad-bg-start: #1e1633;
    --ad-bg-mid: #0b1220;
    --ad-bg-end: #0b1220;
    --ad-card-bg: #0f172a;
    --ad-card-border: #334155;
    --ad-text: #e2e8f0;
    --ad-muted: #94a3b8;
    --ad-header-bg: #111827;
    --ad-primary-soft: rgba(91, 19, 236, 0.18);
    --ad-green-soft: rgba(16, 185, 129, 0.2);
    --ad-amber-soft: rgba(245, 158, 11, 0.22);
    --ad-red-soft: rgba(239, 68, 68, 0.2);
    --ad-summary-bg: #111827;
    --ad-summary-accent-bg: rgba(91, 19, 236, 0.14);
    --ad-summary-accent-border: #4c1d95;
    --ad-progress-track: #334155;
    --ad-progress-head: #c4b5fd;
}

.ad-shell { width: 100%; max-width: 100%; margin: 0 auto; display: flex; flex-direction: column; gap: 1rem; }
.ad-header-card, .ad-filter-card, .ad-table-card { background: var(--ad-card-bg); border: 1px solid var(--ad-card-border); border-radius: 1rem; }
.ad-header-card { padding: 1rem 1.2rem; }
.ad-title-row { display: flex; align-items: center; gap: 0.7rem; }
.ad-title-badge { width: 2.5rem; height: 2.5rem; border-radius: 0.7rem; display: grid; place-items: center; background: var(--ad-primary-soft); color: var(--ad-primary); }
.ad-title { margin: 0; font-size: 1.35rem; font-weight: 700; }
.ad-subtitle { margin: 0.2rem 0 0; font-size: 0.86rem; color: var(--ad-muted); }
.ad-filter-card { padding: 0.95rem; }
.ad-filter-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 0.7rem; }
.ad-field { display: flex; flex-direction: column; gap: 0.35rem; }
.ad-label { font-size: 0.76rem; font-weight: 600; color: var(--ad-muted); }
.ad-toolbar { margin-top: 0.85rem; display: flex; gap: 0.6rem; align-items: center; }
.ad-search-box { position: relative; flex: 1; }
.ad-search-icon { position: absolute; inset-inline-start: 0.75rem; top: 50%; transform: translateY(-50%); color: var(--ad-muted); pointer-events: none; z-index: 2; }
.ad-search-box :deep(input) { width: 100%; padding-inline-start: 2rem; }
.ad-primary-btn { background: var(--ad-primary) !important; border-color: var(--ad-primary) !important; color: #fff !important; }
.ad-stats-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.7rem; }
.ad-stat-card { border: 1px solid var(--ad-card-border); border-radius: 0.85rem; background: var(--ad-card-bg); padding: 0.8rem; display: flex; align-items: center; gap: 0.7rem; }
.ad-stat-icon { width: 2.5rem; height: 2.5rem; border-radius: 0.7rem; display: grid; place-items: center; }
.ad-stat-total { background: var(--ad-primary-soft); color: var(--ad-primary); }
.ad-stat-avg { background: var(--ad-green-soft); color: var(--ad-green); }
.ad-stat-high { background: var(--ad-amber-soft); color: var(--ad-amber); }
.ad-stat-low { background: var(--ad-red-soft); color: var(--ad-red); }
.ad-stat-deduction-avg { background: var(--ad-amber-soft); color: var(--ad-amber); }
.ad-stat-deduction-high { background: var(--ad-red-soft); color: var(--ad-red); }
.ad-stat-deduction-low { background: var(--ad-green-soft); color: var(--ad-green); }
.ad-stat-label { margin: 0; font-size: 0.75rem; color: var(--ad-muted); }
.ad-stat-value { margin: 0.2rem 0 0; font-size: 1.35rem; font-weight: 700; font-family: "Lexend", sans-serif; }
.ad-table-card { overflow: hidden; }
.ad-empty-state { min-height: 15rem; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.55rem; color: var(--ad-muted); text-align: center; padding: 1rem; }
.ad-empty-state h3 { margin: 0; color: var(--ad-text); font-size: 1rem; }
.ad-empty-state p { margin: 0; font-size: 0.85rem; }
.ad-table-card :deep(.p-datatable-thead > tr > th) { background: var(--ad-header-bg); color: var(--ad-muted); font-size: 0.74rem; font-weight: 700; border-color: var(--ad-card-border); }
.ad-table-card :deep(.p-datatable-tbody > tr > td) { font-size: 0.85rem; border-color: var(--ad-card-border); color: var(--ad-text); }
.ad-table-card :deep(.p-datatable-tbody > tr) { background: var(--ad-card-bg); }
.ad-table-card :deep(.p-datatable-tbody > tr:hover) { background: color-mix(in srgb, var(--ad-primary) 7%, var(--ad-card-bg)); }
.ad-icon-btn { width: 2.1rem; height: 2.1rem; border: none !important; background: transparent !important; color: var(--ad-muted) !important; }
.ad-icon-btn:hover { background: var(--ad-primary-soft) !important; color: var(--ad-primary) !important; }
.ad-deduction { color: var(--ad-red); font-weight: 700; }
.ad-grade-high { color: var(--ad-green); font-weight: 700; }
.ad-grade-good { color: var(--ad-blue); font-weight: 700; }
.ad-grade-mid { color: var(--ad-amber); font-weight: 700; }
.ad-grade-low { color: var(--ad-red); font-weight: 700; }
.ad-mini-label { margin: 0; font-size: 0.74rem; color: var(--ad-muted); }
.ad-mini-value { margin: 0.2rem 0 0; font-size: 0.92rem; font-weight: 700; }
.ad-final { color: var(--ad-green); }
.ad-modal-body { position: relative; display: flex; flex-direction: column; gap: 0.85rem; }
.ad-modal-loading {
    position: absolute;
    inset: 0;
    background: color-mix(in srgb, var(--ad-card-bg) 78%, transparent);
    display: grid;
    place-items: center;
    z-index: 2;
    border-radius: 0.6rem;
}
.ad-modal-top { display: grid; grid-template-columns: 1fr 10.5rem; gap: 0.9rem; }
.ad-student-card {
    border: 1px solid var(--ad-card-border);
    border-radius: 0.85rem;
    padding: 0.9rem;
    background: var(--ad-summary-bg);
    box-shadow: 0 1px 2px color-mix(in srgb, #000 10%, transparent);
}
.ad-student-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.7rem 1.1rem; }
.ad-student-item {
    border: 1px solid color-mix(in srgb, var(--ad-card-border) 85%, transparent);
    border-radius: 0.65rem;
    background: color-mix(in srgb, var(--ad-card-bg) 92%, var(--ad-summary-bg));
    padding: 0.5rem 0.6rem;
}
.ad-grade-card {
    border: 1px solid var(--ad-summary-accent-border);
    border-radius: 0.85rem;
    padding: 0.95rem 0.75rem;
    background: color-mix(in srgb, var(--ad-card-bg) 88%, var(--ad-summary-bg));
    text-align: center;
    display: flex;
    flex-direction: column;
    justify-content: center;
    box-shadow: 0 1px 2px color-mix(in srgb, #000 10%, transparent);
}
.ad-grade-main { margin: 0.15rem 0 0; font-size: 2rem; font-weight: 800; font-family: "Lexend", sans-serif; color: var(--ad-text); line-height: 1; }
.ad-grade-sub { margin: 0.2rem 0 0.45rem; font-size: 0.82rem; color: var(--ad-muted); font-family: "Lexend", sans-serif; }
.ad-grade-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 999px;
    font-size: 0.67rem;
    font-weight: 700;
    padding: 0.22rem 0.55rem;
}
.ad-grade-pill-high { background: #dcfce7; color: #047857; }
.ad-grade-pill-good { background: #dbeafe; color: #1d4ed8; }
.ad-grade-pill-mid { background: #fef3c7; color: #b45309; }
.ad-grade-pill-low { background: #fee2e2; color: #b91c1c; }
:global(.dark) .ad-grade-pill-high { background: rgba(16, 185, 129, 0.25); color: #86efac; }
:global(.dark) .ad-grade-pill-good { background: rgba(59, 130, 246, 0.2); color: #93c5fd; }
:global(.dark) .ad-grade-pill-mid { background: rgba(245, 158, 11, 0.24); color: #fcd34d; }
:global(.dark) .ad-grade-pill-low { background: rgba(239, 68, 68, 0.2); color: #fca5a5; }
.ad-ledger-head { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
.ad-ledger-title {
    margin: 0;
    font-size: 1.02rem;
    font-weight: 700;
    border-inline-start: 4px solid var(--ad-primary);
    padding-inline-start: 0.5rem;
}
.ad-deductions-count { margin: 0; font-size: 0.72rem; color: var(--ad-muted); background: var(--ad-summary-bg); border: 1px solid var(--ad-card-border); border-radius: 999px; padding: 0.2rem 0.55rem; }
.ad-ledger-datatable {
    border: 1px solid var(--ad-card-border);
    border-radius: 0.72rem;
    overflow: hidden;
    background: var(--ad-card-bg);
}
.ad-ledger-datatable :deep(.p-datatable-thead > tr > th) {
    background: var(--ad-header-bg);
    color: var(--ad-muted);
    font-size: 0.74rem;
    font-weight: 700;
    border-color: var(--ad-card-border);
    padding: 0.58rem 0.72rem;
}
.ad-ledger-datatable :deep(.p-datatable-tbody > tr > td) {
    font-size: 0.83rem;
    color: var(--ad-text);
    border-color: var(--ad-card-border);
    padding: 0.58rem 0.72rem;
}
.ad-ledger-datatable :deep(.p-datatable-tbody > tr) {
    background: var(--ad-card-bg);
}
.ad-ledger-datatable :deep(.p-datatable-tbody > tr:hover) {
    background: color-mix(in srgb, var(--ad-primary) 6%, var(--ad-card-bg));
}
.ad-ledger-empty {
    text-align: center;
    color: var(--ad-muted);
    padding: 1rem 0.7rem;
}
.ad-sign-dot {
    width: 0.65rem;
    height: 0.65rem;
    display: inline-block;
    border-radius: 999px;
    background: var(--ad-green);
}
.ad-modal-summary {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.75rem;
    border: 1px solid var(--ad-summary-accent-border);
    border-radius: 0.8rem;
    background: var(--ad-summary-accent-bg);
    padding: 0.8rem;
}
.ad-modal-progress { display: flex; flex-direction: column; gap: 0.34rem; }
.ad-progress-note { margin: 0; font-size: 0.74rem; color: var(--ad-muted); }
.ad-modal-metrics { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.65rem; min-width: 20rem; }
.ad-metric-card {
    border: 1px solid color-mix(in srgb, var(--ad-card-border) 85%, transparent);
    border-radius: 0.65rem;
    background: color-mix(in srgb, var(--ad-card-bg) 90%, var(--ad-summary-accent-bg));
    padding: 0.42rem 0.56rem;
}
.ad-progress-head { display: flex; justify-content: space-between; color: var(--ad-progress-head); font-size: 0.8rem; font-weight: 700; }
.ad-progress-track { height: 0.6rem; border-radius: 999px; background: var(--ad-progress-track); overflow: hidden; }
.ad-progress-fill { height: 100%; background: linear-gradient(90deg, color-mix(in srgb, var(--ad-primary) 80%, #7c3aed), var(--ad-primary)); }
.ad-modal-actions { display: flex; align-items: center; justify-content: space-between; gap: 0.65rem; }
.ad-modal-actions-main { display: flex; align-items: center; gap: 0.5rem; }

@media (max-width: 1240px) {
    .ad-filter-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .ad-stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .ad-modal-top { grid-template-columns: 1fr; }
    .ad-modal-summary { grid-template-columns: 1fr; }
    .ad-modal-metrics { min-width: 0; }
}

@media (max-width: 860px) {
    .ad-filter-grid, .ad-stats-grid, .ad-student-grid, .ad-modal-metrics { grid-template-columns: 1fr; }
    .ad-toolbar { flex-direction: column; align-items: stretch; }
    .ad-modal-actions { flex-direction: column; align-items: stretch; }
    .ad-modal-actions-main { flex-direction: column; }
}
</style>
