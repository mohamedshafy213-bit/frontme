<template>
    <article class="rc" :class="{ expanded: open, inactive: !rule.isActive }">
        <!-- ─── COLLAPSED HEADER ─── -->
        <header class="rc-head" @click="open = !open">
            <ChevronDown class="rc-chevron" :class="{ rotated: open }" />

            <span class="rc-pill" :class="pillCls">{{ config.pill }}</span>

            <div class="rc-info">
                <strong class="rc-title">{{ config.title }}</strong>
                <small class="rc-sort">{{ tx("rules.order") }}: {{ rule.sortOrder }}</small>
            </div>

            <ToggleSwitch v-model="rule.isActive" class="rc-toggle" @click.stop />
        </header>

        <!-- ─── EXPANDED BODY ─── -->
        <transition name="slide">
            <div v-show="open" class="rc-body">
                <h4 class="rc-section-label">{{ tx("parameters.title") }} (Parameters):</h4>

                <!-- ═══ RULE 1: Min Subject Pass ═══ -->
                <div v-if="config.ruleType === 1" class="rc-fields">
                    <div class="rc-field">
                        <label>{{ tx("rule1.minPercent") }}:</label>
                        <div class="rc-input-row">
                            <InputNumber v-model="paramValues.MinPercent" :min="0" :max="100" />
                            <span class="rc-unit">%</span>
                        </div>
                    </div>
                </div>

                <!-- ═══ RULE 2: Mandatory Pass Courses ═══ -->
                <div v-else-if="config.ruleType === 2" class="rc-fields">
                    <div class="rc-field">
                        <label>{{ tx("rule2.mandatoryCourses") }}:</label>
                        <div class="rc-chips-area">
                            <span v-for="c in selectedCourses" :key="c.id" class="rc-chip">
                                {{ c.label }}
                                <button type="button" @click="removeCourse(c.id)">&times;</button>
                            </span>
                        </div>
                        <div class="rc-scope-add">
                            <Select v-model="draftCourseId" :options="availableCourses" optionLabel="label" optionValue="id" :placeholder="tx('scope.selectScope')" />
                            <button type="button" class="rc-add-btn" @click="addCourse">
                                <Plus class="h-3.5 w-3.5" />
                                {{ tx("scope.addCourse") }}
                            </button>
                        </div>
                    </div>
                </div>

                <!-- ═══ RULE 3: Max Failed Subjects ═══ -->
                <div v-else-if="config.ruleType === 3" class="rc-fields">
                    <div class="rc-field">
                        <label>{{ tx("rule3.maxCount") }}:</label>
                        <InputNumber v-model="paramValues.MaxFailCount" :min="0" />
                    </div>
                </div>

                <!-- ═══ RULE 4: Min Classification Total ═══ -->
                <div v-else-if="config.ruleType === 4" class="rc-fields">
                    <div class="rc-field-row">
                        <div class="rc-field">
                            <label>{{ tx("rule4.classification") }}:</label>
                            <Select v-model="paramValues.Classification" :options="categories" optionLabel="label" optionValue="id" />
                        </div>
                        <div class="rc-field">
                            <label>{{ tx("rule4.academicSubjects") }}:</label>
                            <Select v-model="paramValues.AcademicSubjects" :options="divisions" optionLabel="label" optionValue="id" />
                        </div>
                        <div class="rc-field">
                            <label>{{ tx("rule1.minPercent") }}:</label>
                            <div class="rc-input-row">
                                <InputNumber v-model="paramValues.MinPercent" :min="0" :max="100" />
                                <span class="rc-unit">%</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- ═══ RULE 5: Min Overall Total ═══ -->
                <div v-else-if="config.ruleType === 5" class="rc-fields">
                    <div class="rc-field">
                        <label>{{ tx("rule5.minPercent") }}:</label>
                        <div class="rc-input-row">
                            <InputNumber v-model="paramValues.MinPercent" :min="0" :max="100" />
                            <span class="rc-unit">%</span>
                        </div>
                    </div>
                </div>

                <!-- DB hint banner -->
                <div class="rc-db-hint">
                    {{ tx("dbHint.text") }}
                </div>
            </div>
        </transition>
    </article>
</template>

<script setup>
const props = defineProps({
    tx: { type: Function, required: true },
    rule: { type: Object, required: true },
    config: { type: Object, required: true },
    courses: { type: Array, default: () => [] },
    categories: { type: Array, default: () => [] },
    divisions: { type: Array, default: () => [] },
});

const open = ref(false);
const draftCourseId = ref(null);

const pillCls = computed(() => ({
    "pill-salmon": props.config.pillColor === "salmon",
    "pill-red": props.config.pillColor === "red",
    "pill-green": props.config.pillColor === "green",
}));

// ── Parameter helpers ──
const findParam = (key) => props.rule.parameters.find((p) => p.parameterKey === key);
const ensureParam = (key, defaultValue) => {
    let p = findParam(key);
    if (!p) {
        p = { uid: `p-${Math.random().toString(36).slice(2, 8)}`, id: null, parameterKey: key, parameterValue: defaultValue, courseId: null, courseCategoryId: null, lookupCourseDegreeDevisionId: null, gradeScaleId: null };
        props.rule.parameters.push(p);
    }
    return p;
};

// Reactive parameter accessors
const paramValues = reactive(
    new Proxy(
        {},
        {
            get(_, key) {
                const p = ensureParam(key, null);
                const v = p.parameterValue;
                return v === null || v === undefined || v === "" ? null : isNaN(Number(v)) ? v : Number(v);
            },
            set(_, key, value) {
                const p = ensureParam(key, null);
                p.parameterValue = value === null || value === undefined ? null : String(value);
                return true;
            },
        }
    )
);

// ── Course scope (Rule 2) ──
const courseParams = computed(() => props.rule.parameters.filter((p) => p.courseId));
const selectedCourses = computed(() =>
    courseParams.value.map((p) => {
        const c = props.courses.find((x) => x.id === p.courseId);
        return { id: p.courseId, label: c?.label || String(p.courseId), uid: p.uid };
    })
);
const availableCourses = computed(() => {
    const used = new Set(courseParams.value.map((p) => p.courseId));
    return props.courses.filter((c) => !used.has(c.id));
});

const addCourse = () => {
    if (!draftCourseId.value) return;
    props.rule.parameters.push({
        uid: `p-${Math.random().toString(36).slice(2, 8)}`,
        id: null,
        parameterKey: null,
        parameterValue: null,
        courseId: draftCourseId.value,
        courseCategoryId: null,
        lookupCourseDegreeDevisionId: null,
        gradeScaleId: null,
    });
    draftCourseId.value = null;
};

const removeCourse = (courseId) => {
    const i = props.rule.parameters.findIndex((p) => p.courseId === courseId);
    if (i >= 0) props.rule.parameters.splice(i, 1);
};
</script>

<style scoped>
.rc {
    border: 1px solid var(--surface-border, #e2e8f0);
    border-radius: 0.65rem;
    overflow: hidden;
    transition: border-color 0.2s, box-shadow 0.2s;
    background: var(--surface-card, #fff);
}

.rc.expanded {
    border-color: #93b4f5;
}

.rc.inactive {
    opacity: 0.55;
}

/* ── HEADER ── */
.rc-head {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    padding: 0.65rem 1rem;
    cursor: pointer;
    user-select: none;
    background: #f8fafc;
    transition: background 0.15s;
}

:global(.dark) .rc-head {
    background: #1e293b;
}

.rc-head:hover {
    background: #f1f5f9;
}

:global(.dark) .rc-head:hover {
    background: #334155;
}

.rc-chevron {
    width: 1.1rem;
    height: 1.1rem;
    color: #64748b;
    flex-shrink: 0;
    transition: transform 0.25s;
}

.rc-chevron.rotated {
    transform: rotate(180deg);
}

.rc-info {
    display: flex;
    flex-direction: column;
    margin-inline-start: auto;
    text-align: end;
    min-width: 0;
}

.rc-title {
    font-size: 0.88rem;
    font-weight: 700;
    color: var(--text-color, #0f172a);
    line-height: 1.3;
}

.rc-sort {
    font-size: 0.7rem;
    color: #94a3b8;
    font-weight: 500;
}

.rc-toggle {
    flex-shrink: 0;
}

/* ── PILLS ── */
.rc-pill {
    border-radius: 0.4rem;
    padding: 0.2rem 0.65rem;
    font-size: 0.72rem;
    font-weight: 700;
    white-space: nowrap;
    flex-shrink: 0;
}

.pill-salmon {
    background: #ffe4d6;
    color: #c2410c;
}

.pill-red {
    background: #fee2e2;
    color: #b91c1c;
}

.pill-green {
    background: #dcfce7;
    color: #15803d;
}

/* ── BODY ── */
.rc-body {
    padding: 1rem;
    border-top: 1px solid var(--surface-border, #e2e8f0);
}

.rc-section-label {
    margin: 0 0 0.75rem;
    font-size: 0.82rem;
    font-weight: 700;
    color: #334155;
}

:global(.dark) .rc-section-label {
    color: #e2e8f0;
}

/* ── FIELDS ── */
.rc-fields {
    margin-bottom: 0.75rem;
}

.rc-field {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    margin-bottom: 0.5rem;
}

.rc-field label {
    font-size: 0.75rem;
    font-weight: 600;
    color: #64748b;
    text-align: end;
}

.rc-field-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.75rem;
}

.rc-input-row {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    justify-content: flex-end;
}

.rc-input-row :deep(.p-inputnumber) {
    max-width: 6rem;
}

.rc-unit {
    font-size: 0.78rem;
    color: #94a3b8;
    font-weight: 600;
}

/* ── CHIPS (Rule 2) ── */
.rc-chips-area {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-bottom: 0.5rem;
}

.rc-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    border: 1px solid #cbd5e1;
    border-radius: 0.4rem;
    padding: 0.22rem 0.55rem;
    font-size: 0.78rem;
    font-weight: 600;
    background: #f1f5f9;
    color: #334155;
}

:global(.dark) .rc-chip {
    background: #1e293b;
    color: #e2e8f0;
    border-color: #475569;
}

.rc-chip button {
    border: none;
    background: transparent;
    color: #ef4444;
    cursor: pointer;
    font-size: 1rem;
    line-height: 1;
    padding: 0;
    margin-inline-start: 0.1rem;
}

.rc-scope-add {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.rc-scope-add :deep(.p-select) {
    flex: 1;
    min-width: 0;
}

.rc-add-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    border: 1px dashed #cbd5e1;
    border-radius: 0.4rem;
    padding: 0.3rem 0.6rem;
    font-size: 0.75rem;
    font-weight: 600;
    color: #135bec;
    background: transparent;
    cursor: pointer;
    white-space: nowrap;
}

.rc-add-btn:hover {
    background: #eff6ff;
}

/* ── DB HINT ── */
.rc-db-hint {
    margin-top: 0.6rem;
    padding: 0.5rem 0.75rem;
    border-radius: 0.4rem;
    background: #e0f7fa;
    color: #00695c;
    font-size: 0.72rem;
    font-weight: 600;
    text-align: center;
    direction: rtl;
}

:global(.dark) .rc-db-hint {
    background: #0d3331;
    color: #4fd1c5;
}

/* ── TRANSITION ── */
.slide-enter-active,
.slide-leave-active {
    transition: all 0.25s ease;
    overflow: hidden;
}

.slide-enter-from,
.slide-leave-to {
    max-height: 0;
    opacity: 0;
    padding-top: 0;
    padding-bottom: 0;
}

@media (max-width: 860px) {
    .rc-field-row {
        grid-template-columns: 1fr;
    }
}
</style>
