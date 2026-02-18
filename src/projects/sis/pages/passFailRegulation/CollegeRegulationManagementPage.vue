<template>
    <div class="pf-page" :dir="dir">
        <div class="pf-shell">
            <PassFailToolbar
                :tx="tx"
                :selected-id="selectedRegulationId"
                :options="regulationOptions"
                :loading="loading.list || loading.details"
                @update:selected-id="selectedRegulationId = $event"
                @select="onSelectRegulation"
                @add="createNewRegulation"
                @refresh="loadRegulations"
            />

            <div v-if="notice" class="pf-notice">{{ notice }}</div>

            <RegulationInfoCard
                :tx="tx"
                :draft="draft"
                :universities="universities"
                :years="academicYears"
                :levels="academicLevels"
                :semesters="semesters"
                :to-nullable-number="num"
            />

            <section class="pf-rules-section">
                <div v-if="loading.details" class="pf-loading">...</div>
                <template v-else>
                    <RuleCard
                        v-for="cfg in RULE_CONFIGS"
                        :key="cfg.ruleType"
                        :tx="tx"
                        :rule="ruleByType(cfg.ruleType)"
                        :config="localizeConfig(cfg)"
                        :courses="courses"
                        :categories="courseCategories"
                        :divisions="degreeDivisions"
                    />
                </template>
            </section>

            <SimulationCard
                v-model:visible="showSimulateDialog"
                :tx="tx"
                :form="simulateForm"
                :result="simulateResult"
                :semesters="semesters"
                :loading="loading.simulate"
                @run="runSimulation"
            />

            <PageFooterActions
                :tx="tx"
                :saving="loading.save"
                @reset="resetPage"
                @save="saveAll"
                @simulate="showSimulateDialog = true"
            />
        </div>
    </div>
</template>

<script setup>
import passFailRegulationTranslations from "@/projects/sis/translations/passFailRegulationTranslations";
import PassFailToolbar from "./components/PassFailToolbar.vue";
import RegulationInfoCard from "./components/RegulationInfoCard.vue";
import RuleCard from "./components/RuleCard.vue";
import SimulationCard from "./components/SimulationCard.vue";
import PageFooterActions from "./components/PageFooterActions.vue";

const { t, locale } = useI18n();
const base = "/sis_api/api/PassFail";

const loading = reactive({ list: false, details: false, save: false, simulate: false });
const notice = ref("");
const selectedRegulationId = ref(null);
const showSimulateDialog = ref(false);

const draft = reactive({
    id: null,
    title: "",
    description: "",
    universityId: null,
    academicYearId: null,
    academicLevelId: null,
    semesterId: null,
    isActive: true,
    priority: 10,
});

const regulationOptions = ref([]);

// ═══════════════════════════════════════
// 5 FIXED RULE CONFIGURATIONS (business)
// ═══════════════════════════════════════
const RULE_CONFIGS = [
    { ruleType: 1, sortOrder: 1, titleAr: "الحد الأدنى لنجاح المادة", titleEn: "Minimum Subject Pass Threshold", pillAr: "رسوب المادة", pillEn: "Fail Subject", pillColor: "salmon", failureAction: 3 },
    { ruleType: 2, sortOrder: 2, titleAr: "مادة نجاح إجباري", titleEn: "Mandatory Pass Subject", pillAr: "رسوب السنة", pillEn: "Fail Year", pillColor: "red", failureAction: 4 },
    { ruleType: 3, sortOrder: 3, titleAr: "أقصى عدد مواد رسوب", titleEn: "Maximum Failed Subjects", pillAr: "رسوب السنة", pillEn: "Fail Year", pillColor: "red", failureAction: 4 },
    { ruleType: 4, sortOrder: 4, titleAr: "الحد الأدنى لمجموع التصنيف", titleEn: "Minimum Classification Total", pillAr: "رسوب السنة", pillEn: "Fail Year", pillColor: "red", failureAction: 4 },
    { ruleType: 5, sortOrder: 5, titleAr: "الحد الأدنى للمجموع الكلي", titleEn: "Minimum Overall Total", pillAr: "نجاح مشروط", pillEn: "Conditional Pass", pillColor: "green", failureAction: 2 },
];

const localizeConfig = (cfg) => ({
    ...cfg,
    title: locale.value === "ar" ? cfg.titleAr : cfg.titleEn,
    pill: locale.value === "ar" ? cfg.pillAr : cfg.pillEn,
});

// ═══ Rules storage ═══
const rules = ref([]);
let uid = 0;
const nextUid = (prefix) => `${prefix}-${++uid}`;

const blankRule = (cfg) => ({
    uid: nextUid("rule"),
    id: null,
    passFailRegulationId: null,
    ruleType: cfg.ruleType,
    sortOrder: cfg.sortOrder,
    isActive: true,
    failureAction: cfg.failureAction,
    failureMessage: "",
    title: cfg.titleAr,
    parameters: [],
    definitions: [],
});

const ruleByType = (type) => {
    let r = rules.value.find((x) => x.ruleType === type);
    if (!r) {
        const cfg = RULE_CONFIGS.find((c) => c.ruleType === type);
        r = blankRule(cfg);
        rules.value.push(r);
    }
    return r;
};

// ═══ Lookups ═══
const universities = ref([]);
const academicYears = ref([]);
const academicLevels = ref([]);
const semesters = ref([]);
const courses = ref([]);
const courseCategories = ref([]);
const degreeDivisions = ref([]);
const gradeScales = ref([]);

const simulateForm = reactive({ personUniversityId: null, academicLevelIterationId: null, semesterId: null });
const simulateResult = ref(null);

const dir = computed(() => (locale.value === "ar" ? "rtl" : "ltr"));

const tx = (path, params = {}) => {
    const key = `sis.passFailRegulation.${path}`;
    const translated = t(key, params);
    if (translated !== key) return translated;
    const local = passFailRegulationTranslations?.[locale.value]?.sis?.passFailRegulation || passFailRegulationTranslations?.en?.sis?.passFailRegulation || {};
    return path.split(".").reduce((acc, k) => acc?.[k], local) || key;
};

const getList = (r) => r?.data?.objects || r?.data?.Objects || r?.data?.data || r?.data || [];
const getSingle = (r) => r?.data?.singleObject || r?.data?.SingleObject || r?.data;
const num = (v, d = null) => (v === null || v === undefined || v === "" || Number.isNaN(Number(v)) ? d : Number(v));
const bool = (v) => v === true || v === 1 || String(v).toLowerCase() === "true";

const label = (x) => {
    if (!x) return "";
    const ar = x.nameAr || x.labelAr || x.titleAr;
    const en = x.nameEn || x.labelEn || x.titleEn;
    const n = x.name || x.title || x.code || "";
    return locale.value === "ar" ? ar || n || en || "" : en || n || ar || "";
};
const asOptions = (arr) => (arr || []).map((x) => ({ ...x, id: num(x.id ?? x.Id), label: label(x) })).filter((x) => x.id !== null);

const normalizeRule = (raw, i = 0) => ({
    uid: nextUid("rule"),
    id: num(raw.id ?? raw.Id),
    passFailRegulationId: num(raw.passFailRegulationId ?? raw.PassFailRegulationId),
    ruleType: num(raw.ruleType ?? raw.RuleType, 1),
    sortOrder: num(raw.sortOrder ?? raw.SortOrder, i + 1),
    isActive: bool(raw.isActive ?? raw.IsActive ?? true),
    failureAction: num(raw.failureAction ?? raw.FailureAction, 1),
    failureMessage: raw.failureMessage ?? raw.FailureMessage ?? "",
    title: raw.title ?? raw.Title ?? "",
    parameters: ((raw.parameters ?? raw.Parameters) || []).map((p) => ({
        uid: nextUid("param"),
        id: num(p.id ?? p.Id),
        parameterKey: p.parameterKey ?? p.ParameterKey ?? null,
        parameterValue: p.parameterValue ?? p.ParameterValue ?? null,
        courseId: num(p.courseId ?? p.CourseId),
        courseCategoryId: num(p.courseCategoryId ?? p.CourseCategoryId),
        lookupCourseDegreeDevisionId: num(p.lookupCourseDegreeDevisionId ?? p.LookupCourseDegreeDevisionId),
        gradeScaleId: num(p.gradeScaleId ?? p.GradeScaleId),
    })),
    definitions: [],
});

const hydrateDraft = (r) => {
    draft.id = num(r.id ?? r.Id);
    draft.title = r.title ?? r.Title ?? "";
    draft.description = r.description ?? r.Description ?? "";
    draft.universityId = num(r.universityId ?? r.UniversityId);
    draft.academicYearId = num(r.academicYearId ?? r.AcademicYearId);
    draft.academicLevelId = num(r.academicLevelId ?? r.AcademicLevelId);
    draft.semesterId = num(r.semesterId ?? r.SemesterId);
    draft.isActive = bool(r.isActive ?? r.IsActive ?? true);
    draft.priority = num(r.priority ?? r.Priority, 10);
};

const selectRegulation = async (id) => {
    if (!id) return;
    loading.details = true;
    try {
        const r = await apiGet(`${base}/${id}/WithRules`);
        const data = getSingle(r) || {};
        hydrateDraft(data);
        const incoming = (data.rules ?? data.Rules) || [];
        const mapped = incoming.map((x, i) => normalizeRule(x, i));

        // Ensure all 5 fixed types exist
        rules.value = RULE_CONFIGS.map((cfg) => {
            const existing = mapped.find((r) => r.ruleType === cfg.ruleType);
            return existing || blankRule(cfg);
        });

        simulateResult.value = null;
    } finally {
        loading.details = false;
    }
};

const onSelectRegulation = async () => selectRegulation(selectedRegulationId.value);

const loadRegulations = async () => {
    loading.list = true;
    try {
        const r = await apiGet(`${base}/GetRegulationBasedOnUniversityId`);
        const list = getList(r);
        regulationOptions.value = list.map((x) => ({ id: num(x.id ?? x.Id), label: x.title ?? x.Title ?? tx("empty.untitledRegulation") }));
        if (regulationOptions.value.length && !selectedRegulationId.value) {
            selectedRegulationId.value = regulationOptions.value[0].id;
        }
        if (selectedRegulationId.value) await selectRegulation(selectedRegulationId.value);
    } catch {
        notice.value = tx("errors.loadRegulations");
    } finally {
        loading.list = false;
    }
};

const createNewRegulation = () => {
    selectedRegulationId.value = null;
    draft.id = null;
    draft.title = "";
    draft.description = "";
    draft.universityId = universities.value[0]?.id || null;
    draft.academicYearId = null;
    draft.academicLevelId = null;
    draft.semesterId = null;
    draft.isActive = true;
    draft.priority = 10;
    rules.value = RULE_CONFIGS.map((cfg) => blankRule(cfg));
};

const regulationPayload = () => ({
    title: draft.title || "",
    description: draft.description || null,
    universityId: draft.universityId,
    academicYearId: draft.academicYearId || null,
    academicLevelId: draft.academicLevelId || null,
    semesterId: draft.semesterId || null,
    isActive: draft.isActive,
    priority: num(draft.priority, 10),
});

const saveAll = async () => {
    if (!draft.title || !draft.universityId) {
        notice.value = tx("validation.requiredFields");
        return;
    }
    loading.save = true;
    try {
        let regulationId = draft.id;
        if (regulationId) {
            await apiPut(base, { id: regulationId, ...regulationPayload() }, false);
        } else {
            const created = getSingle(await apiPost(base, regulationPayload(), false)) || {};
            regulationId = num(created.id ?? created.Id);
            draft.id = regulationId;
        }

        for (const [i, rule] of rules.value.entries()) {
            rule.sortOrder = i + 1;
            if (rule.id) {
                await apiPut(`${base}/Rules`, {
                    id: rule.id,
                    ruleType: rule.ruleType,
                    sortOrder: rule.sortOrder,
                    isActive: rule.isActive,
                    failureAction: rule.failureAction,
                    failureMessage: rule.failureMessage || null,
                    title: rule.title || null,
                }, false);
            } else {
                const createdRule = getSingle(await apiPost(`${base}/Rules`, {
                    passFailRegulationId: regulationId,
                    ruleType: rule.ruleType,
                    sortOrder: rule.sortOrder,
                    isActive: rule.isActive,
                    failureAction: rule.failureAction,
                    failureMessage: rule.failureMessage || null,
                    title: rule.title || null,
                    universityId: draft.universityId,
                }, false)) || {};
                rule.id = num(createdRule.id ?? createdRule.Id);
            }

            for (const p of rule.parameters) {
                const body = {
                    parameterValue: p.parameterValue ?? null,
                    courseId: p.courseId || null,
                    courseCategoryId: p.courseCategoryId || null,
                    lookupCourseDegreeDevisionId: p.lookupCourseDegreeDevisionId || null,
                    gradeScaleId: p.gradeScaleId || null,
                };
                if (p.id) {
                    await apiPut(`${base}/Parameters`, { id: p.id, ...body }, false);
                } else {
                    const createdParam = getSingle(await apiPost(`${base}/Parameters`, {
                        passFailRuleId: rule.id,
                        parameterKey: p.parameterKey ?? null,
                        ...body,
                        universityId: draft.universityId,
                    }, false)) || {};
                    p.id = num(createdParam.id ?? createdParam.Id);
                }
            }
        }

        notice.value = tx("notices.saved");
        await loadRegulations();
    } catch {
        notice.value = tx("errors.save");
    } finally {
        loading.save = false;
    }
};

const runSimulation = async () => {
    if (!simulateForm.personUniversityId || !simulateForm.academicLevelIterationId) {
        notice.value = tx("validation.requiredFields");
        return;
    }
    loading.simulate = true;
    try {
        const payload = {
            personUniversityId: simulateForm.personUniversityId,
            academicLevelIterationId: simulateForm.academicLevelIterationId,
            semesterId: simulateForm.semesterId || draft.semesterId || null,
            regulation: {
                id: draft.id || 0,
                ...regulationPayload(),
                rules: rules.value.map((r) => ({
                    id: r.id || 0,
                    passFailRegulationId: draft.id || 0,
                    ruleType: r.ruleType,
                    sortOrder: r.sortOrder,
                    isActive: r.isActive,
                    failureAction: r.failureAction,
                    failureMessage: r.failureMessage || null,
                    title: r.title || null,
                    universityId: draft.universityId,
                    parameters: r.parameters,
                })),
            },
        };
        const result = getSingle(await apiPost(`${base}/Simulate`, payload, false));
        simulateResult.value = result;
        notice.value = tx("notices.simulated");
    } catch {
        notice.value = tx("errors.simulate");
    } finally {
        loading.simulate = false;
    }
};

const resetPage = async () => {
    if (selectedRegulationId.value) await selectRegulation(selectedRegulationId.value);
    else createNewRegulation();
};

const loadLookups = async () => {
    const [u, y, l, s, c, cat, div, gs] = await Promise.all([
        apiGet("/sis_api/University"),
        apiGet("/sis_api/AcademicYear"),
        apiGet("/sis_api/AcademicLevel"),
        apiGet("/sis_api/Semester"),
        apiGet("/sis_api/Course"),
        apiGet("/sis_api/CourseCategory"),
        apiGet("/sis_api/LookupCourseDegreeDevision"),
        apiGet("/sis_api/GradeScale"),
    ]);
    universities.value = asOptions(getList(u));
    academicYears.value = asOptions(getList(y));
    academicLevels.value = asOptions(getList(l));
    semesters.value = asOptions(getList(s));
    courses.value = asOptions(getList(c));
    courseCategories.value = asOptions(getList(cat));
    degreeDivisions.value = asOptions(getList(div));
    gradeScales.value = asOptions(getList(gs));
};

onMounted(async () => {
    loading.list = true;
    try {
        await loadLookups();
        await loadRegulations();
    } finally {
        loading.list = false;
    }
});
</script>

<style scoped>
.pf-page {
    min-height: 100%;
    padding: 1rem;
    background: #f8fafc;
    font-family: "Cairo", "IBM Plex Sans Arabic", sans-serif;
}

:global(.dark) .pf-page {
    background: #020617;
}

.pf-shell {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    max-width: 56rem;
    margin: 0 auto;
}

.pf-notice {
    border-radius: 0.5rem;
    padding: 0.55rem 0.85rem;
    background: #dbeafe;
    color: #1d4ed8;
    font-weight: 700;
    font-size: 0.85rem;
}

:global(.dark) .pf-notice {
    background: #1e3a5f;
    color: #93c5fd;
}

/* ── Rules Section ── */
.pf-rules-section {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
}

.pf-loading {
    padding: 1.5rem;
    text-align: center;
    color: #94a3b8;
    font-size: 0.88rem;
}
</style>
