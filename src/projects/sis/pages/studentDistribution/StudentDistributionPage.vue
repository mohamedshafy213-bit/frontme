<template>
    <div class="student-distribution-page">
        <div class="page-shell">
            <header class="page-header">
                <h1 class="page-title">{{ t("sis.studentDistribution.title") }}</h1>
                <p class="page-subtitle">{{ t("sis.studentDistribution.subtitle") }}</p>
            </header>

            <section class="config-card">
                <div class="field-group">
                    <label class="field-label">{{ t("sis.studentDistribution.fields.academicLevel") }}</label>
                    <select
                        v-model.number="selectedAcademicLevelId"
                        class="field-select"
                        :disabled="distributionStore.loadingAcademicLevels || loadingFlag"
                        @change="handleAcademicLevelChange"
                    >
                        <option value="" disabled>
                            {{ t("sis.studentDistribution.fields.selectAcademicLevel") }}
                        </option>
                        <option
                            v-for="option in academicLevelOptions"
                            :key="option.value"
                            :value="option.value"
                        >
                            {{ option.label }}
                        </option>
                    </select>
                </div>
                <div class="stats-grid">
                    <article class="stat-box">
                        <p class="stat-value">{{ totalStudents }}</p>
                        <p class="stat-label">{{ t("sis.studentDistribution.stats.totalStudents") }}</p>
                    </article>
                    <article class="stat-box">
                        <p class="stat-value">{{ groupsCount }}</p>
                        <p class="stat-label">{{ t("sis.studentDistribution.stats.groupsCount") }}</p>
                    </article>
                </div>
            </section>

            <section class="methods-grid">
                <button
                    v-for="method in methodCards"
                    :key="method.id"
                    type="button"
                    class="method-card"
                    :class="{ 'method-card--active': selectedMethod === method.id }"
                    @click="onSelectMethod(method.id)"
                >
                    <h3 class="method-title">{{ method.title }}</h3>
                    <p class="method-description">{{ method.description }}</p>
                </button>
            </section>

            <section class="simulation-card">
                <div class="simulation-header">
                    <h2 class="simulation-title">{{ t("sis.studentDistribution.simulation.title") }}</h2>
                    <span class="simulation-badge" :class="{ 'simulation-badge--active': isSimulating }">
                        {{ simulationStatusText }}
                    </span>
                </div>

                <div class="simulation-note">
                    {{ selectedMethodInfo.simulationNote }}
                </div>

                <p v-if="isManualMode" class="manual-hint">
                    {{ t("sis.studentDistribution.simulation.manualHint") }}
                </p>

                <div ref="boardRef" class="simulation-board">
                    <aside class="source-column">
                        <template v-for="section in sourceSections" :key="section.key">
                            <h3 class="source-title">{{ section.title }}</h3>
                            <div class="source-list">
                                <div
                                    v-for="slot in section.slots"
                                    :key="slot.slotId"
                                    :ref="(el) => setSourceSlotRef(el, slot.slotId)"
                                    class="source-slot"
                                >
                                    <div
                                        v-if="slot.state === SLOT_STATES.ready || slot.state === SLOT_STATES.animating"
                                        class="student-card"
                                        :class="{ 'student-card--ghost': slot.state === SLOT_STATES.animating }"
                                        :draggable="isManualMode"
                                        @dragstart="onSourceDragStart($event, slot)"
                                    >
                                        <span class="student-number">{{ formatStudentNumber(slot.student.seniority) }}</span>
                                        <span class="student-name">{{ slot.student.name }}</span>
                                    </div>
                                    <div v-else class="slot-placeholder" />
                                </div>
                            </div>
                        </template>
                    </aside>

                    <div class="groups-grid" :style="groupGridStyle">
                        <article
                            v-for="group in groups"
                            :key="group.id"
                            class="group-lane"
                            :class="`group-lane--${group.id}`"
                        >
                            <div class="group-pill">
                                {{ t("sis.studentDistribution.teamName", { number: group.id }) }}
                            </div>
                            <div
                                :ref="(el) => setGroupBodyRef(el, group.id)"
                                class="group-body"
                                @dragover="onGroupDragOver"
                                @drop="onDropToGroup($event, group.id)"
                            >
                                <div
                                    v-for="member in group.members"
                                    :key="`group-${group.id}-member-${member.id}`"
                                    class="group-member"
                                    :draggable="isManualMode"
                                    @dragstart="onGroupDragStart($event, group.id, member.id)"
                                >
                                    <span class="student-number">{{ formatStudentNumber(member.seniority) }}</span>
                                    <span class="student-name">{{ member.name }}</span>
                                </div>
                            </div>
                        </article>
                    </div>

                    <div
                        v-if="movingOverlay.visible && movingOverlay.student"
                        class="moving-card"
                        :style="movingCardStyle"
                    >
                        <span class="student-number">{{ formatStudentNumber(movingOverlay.student.seniority) }}</span>
                        <span class="student-name">{{ movingOverlay.student.name }}</span>
                    </div>
                </div>

                <p v-if="allDistributed" class="distribution-done">
                    {{ t("sis.studentDistribution.simulation.allDistributed") }}
                </p>
            </section>

            <footer class="actions-row">
                <button type="button" class="btn btn-primary" @click="executeDistribution">
                    {{ t("sis.studentDistribution.actions.execute") }}
                </button>
                <button type="button" class="btn btn-secondary" @click="replaySimulation">
                    {{ t("sis.studentDistribution.actions.replay") }}
                </button>
            </footer>
        </div>
    </div>
</template>

<script setup>
import { useStudentDistributionStore } from "@/projects/sis/stores/studentDistributionStore";

const METHODS = Object.freeze({
    manual: 1,
    seniority: 2,
    collegeThenSeniority: 3,
});

const SLOT_STATES = Object.freeze({
    ready: "ready",
    animating: "animating",
    moving: "moving",
    moved: "moved",
});

const COLLEGE_ORDER = ["war", "navy", "air"];
const GROUP_COUNT = 3;
const MOVE_DURATION_MS = 800;
const STEP_DELAY_MS = 120;
const GROUP_CARD_HEIGHT = 52;
const GROUP_CARD_GAP = 10;

const SAMPLE_STUDENTS = [
    { id: 1, name: "أحمد السيد", seniority: 1, collegeKey: "war" },
    { id: 2, name: "محمد مصطفى", seniority: 2, collegeKey: "war" },
    { id: 3, name: "محمود عبد الله", seniority: 3, collegeKey: "war" },
    { id: 4, name: "عمر إبراهيم", seniority: 4, collegeKey: "war" },
    { id: 5, name: "يوسف حسن", seniority: 5, collegeKey: "war" },
    { id: 6, name: "كريم طارق", seniority: 6, collegeKey: "war" },

    { id: 7, name: "عبد الرحمن جمال", seniority: 7, collegeKey: "navy" },
    { id: 8, name: "مصطفى علي", seniority: 8, collegeKey: "navy" },
    { id: 9, name: "زياد أشرف", seniority: 9, collegeKey: "navy" },
    { id: 10, name: "أحمد سامح", seniority: 10, collegeKey: "navy" },
    { id: 11, name: "شريف ناصر", seniority: 11, collegeKey: "navy" },
    { id: 12, name: "إسلام فوزي", seniority: 12, collegeKey: "navy" },

    { id: 13, name: "مروان حسام", seniority: 13, collegeKey: "air" },
    { id: 14, name: "كريم حمدي", seniority: 14, collegeKey: "air" },
    { id: 15, name: "محمود ياسر", seniority: 15, collegeKey: "air" },
    { id: 16, name: "عمرو شوقي", seniority: 16, collegeKey: "air" },
    { id: 17, name: "طه رمضان", seniority: 17, collegeKey: "air" },
    { id: 18, name: "شادي مجدي", seniority: 18, collegeKey: "air" },
];

const distributionStore = useStudentDistributionStore();
const { t } = useI18n();
const toast = useToast();

const selectedAcademicLevelId = ref(null);
const selectedMethod = ref(METHODS.seniority);
const loadingFlag = ref(false);
const isSimulating = ref(false);

const groups = ref([]);
const sourceSlots = ref([]);

const boardRef = ref(null);
const sourceSlotRefs = ref(new Map());
const groupBodyRefs = ref(new Map());
const dragPayload = ref(null);
const runToken = ref(0);

const movingOverlay = reactive({
    visible: false,
    student: null,
    top: 0,
    left: 0,
    width: 0,
    x: 0,
    y: 0,
});

const methodCards = computed(() => [
    {
        id: METHODS.manual,
        title: t("sis.studentDistribution.methods.manual.title"),
        description: t("sis.studentDistribution.methods.manual.description"),
        simulationNote: t("sis.studentDistribution.methods.manual.simulationNote"),
    },
    {
        id: METHODS.seniority,
        title: t("sis.studentDistribution.methods.seniority.title"),
        description: t("sis.studentDistribution.methods.seniority.description"),
        simulationNote: t("sis.studentDistribution.methods.seniority.simulationNote"),
    },
    {
        id: METHODS.collegeThenSeniority,
        title: t("sis.studentDistribution.methods.collegeThenSeniority.title"),
        description: t("sis.studentDistribution.methods.collegeThenSeniority.description"),
        simulationNote: t("sis.studentDistribution.methods.collegeThenSeniority.simulationNote"),
    },
]);

const academicLevelOptions = computed(() => flattenAcademicLevels(distributionStore.academicLevels || []));
const selectedMethodInfo = computed(
    () => methodCards.value.find((method) => method.id === selectedMethod.value) || methodCards.value[0],
);

const isManualMode = computed(() => selectedMethod.value === METHODS.manual);
const isCollegeMode = computed(() => selectedMethod.value === METHODS.collegeThenSeniority);
const totalStudents = computed(() => sourceSlots.value.length);
const groupsCount = computed(() => groups.value.length);
const allDistributed = computed(() =>
    sourceSlots.value.length > 0 &&
    sourceSlots.value.every((slot) => slot.state !== SLOT_STATES.ready && slot.state !== SLOT_STATES.animating),
);
const simulationStatusText = computed(() =>
    isSimulating.value ? t("sis.studentDistribution.simulation.active") : t("sis.studentDistribution.simulation.ready"),
);

const sourceSections = computed(() => {
    if (!isCollegeMode.value) {
        return [{ key: "seniority", title: t("sis.studentDistribution.simulation.seniorityQueue"), slots: sourceSlots.value }];
    }

    return COLLEGE_ORDER.map((collegeKey) => ({
        key: collegeKey,
        title: t(`sis.studentDistribution.colleges.${collegeKey}`),
        slots: sourceSlots.value.filter((slot) => slot.collegeKey === collegeKey),
    }));
});

const movingCardStyle = computed(() => ({
    top: `${movingOverlay.top}px`,
    left: `${movingOverlay.left}px`,
    width: `${movingOverlay.width}px`,
    transform: `translate3d(${movingOverlay.x}px, ${movingOverlay.y}px, 0)`,
    transition: `transform ${MOVE_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1), width ${MOVE_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
}));

const groupGridStyle = computed(() => ({
    gridTemplateColumns: `repeat(${groups.value.length}, minmax(0, 1fr))`,
}));

onMounted(async () => {
    await loadAcademicLevels();
    if (selectedAcademicLevelId.value) {
        await fetchDistributionFlag(selectedAcademicLevelId.value);
    }
    await replaySimulation();
});

const flattenAcademicLevels = (levels, depth = 0, acc = []) => {
    levels.forEach((level) => {
        const value = Number(level.some_id ?? level.id ?? level.academicLevelId);
        const baseLabel = level.label || level.Title || level.title;
        if (!Number.isNaN(value) && baseLabel) {
            const prefix = depth > 0 ? `${"- ".repeat(depth)} ` : "";
            acc.push({ value, label: `${prefix}${baseLabel}`.trim() });
        }
        if (Array.isArray(level.children) && level.children.length) {
            flattenAcademicLevels(level.children, depth + 1, acc);
        }
    });
    return acc;
};

const createGroups = () =>
    Array.from({ length: GROUP_COUNT }, (_, index) => ({
        id: index + 1,
        members: [],
    }));

const createSourceSlots = (methodId) => {
    const bySeniority = [...SAMPLE_STUDENTS].sort((a, b) => a.seniority - b.seniority);
    const orderedStudents =
        methodId === METHODS.collegeThenSeniority
            ? COLLEGE_ORDER.flatMap((collegeKey) => bySeniority.filter((student) => student.collegeKey === collegeKey))
            : bySeniority;

    return orderedStudents.map((student, index) => ({
        slotId: `slot-${student.id}-${index + 1}`,
        student,
        collegeKey: student.collegeKey,
        state: SLOT_STATES.ready,
    }));
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const resetMovingOverlay = () => {
    movingOverlay.visible = false;
    movingOverlay.student = null;
    movingOverlay.top = 0;
    movingOverlay.left = 0;
    movingOverlay.width = 0;
    movingOverlay.x = 0;
    movingOverlay.y = 0;
};

const resetSimulationState = () => {
    runToken.value += 1;
    isSimulating.value = false;
    resetMovingOverlay();
    groups.value = createGroups();
    sourceSlots.value = createSourceSlots(selectedMethod.value);
};

const getSlotById = (slotId) => sourceSlots.value.find((slot) => slot.slotId === slotId);

const buildSenioritySteps = () =>
    sourceSlots.value.map((slot, index) => ({
        slotId: slot.slotId,
        groupId: (index % GROUP_COUNT) + 1,
    }));

const buildCollegeThenSenioritySteps = () => {
    const buckets = Object.fromEntries(
        COLLEGE_ORDER.map((collegeKey) => [
            collegeKey,
            sourceSlots.value.filter((slot) => slot.collegeKey === collegeKey),
        ]),
    );

    const steps = [];
    let round = 0;
    let hasMore = true;

    while (hasMore) {
        hasMore = false;

        COLLEGE_ORDER.forEach((collegeKey) => {
            const start = round * GROUP_COUNT;
            const chunk = buckets[collegeKey].slice(start, start + GROUP_COUNT);
            if (chunk.length > 0) {
                hasMore = true;
            }
            chunk.forEach((slot, index) => {
                steps.push({
                    slotId: slot.slotId,
                    groupId: index + 1,
                });
            });
        });

        round += 1;
    }

    return steps;
};

const buildSimulationSteps = () => {
    if (selectedMethod.value === METHODS.collegeThenSeniority) {
        return buildCollegeThenSenioritySteps();
    }
    return buildSenioritySteps();
};

const getTargetPosition = (groupId) => {
    const groupBody = groupBodyRefs.value.get(groupId);
    const board = boardRef.value;
    if (!groupBody || !board) {
        return null;
    }

    const groupRect = groupBody.getBoundingClientRect();
    const boardRect = board.getBoundingClientRect();
    const currentCount = groups.value[groupId - 1]?.members?.length ?? 0;

    return {
        left: groupRect.left - boardRect.left + 8,
        top: groupRect.top - boardRect.top + 10 + currentCount * (GROUP_CARD_HEIGHT + GROUP_CARD_GAP),
        width: Math.max(groupRect.width - 16, 180),
    };
};

const animateSlotToGroup = async (slot, groupId) => {
    const sourceElement = sourceSlotRefs.value.get(slot.slotId);
    const board = boardRef.value;
    if (!sourceElement || !board) {
        return;
    }

    const sourceRect = sourceElement.getBoundingClientRect();
    const boardRect = board.getBoundingClientRect();
    const target = getTargetPosition(groupId);

    if (!target) {
        return;
    }

    const startLeft = sourceRect.left - boardRect.left;
    const startTop = sourceRect.top - boardRect.top;

    movingOverlay.visible = true;
    movingOverlay.student = slot.student;
    movingOverlay.top = startTop;
    movingOverlay.left = startLeft;
    movingOverlay.width = sourceRect.width;
    movingOverlay.x = 0;
    movingOverlay.y = 0;

    await nextTick();

    slot.state = SLOT_STATES.moving;

    movingOverlay.x = target.left - startLeft;
    movingOverlay.y = target.top - startTop;
    movingOverlay.width = target.width;

    await wait(MOVE_DURATION_MS);
    resetMovingOverlay();
};

const runAutoSimulation = async () => {
    if (isManualMode.value) {
        return;
    }

    const token = ++runToken.value;
    isSimulating.value = true;

    const steps = buildSimulationSteps();

    for (const step of steps) {
        if (token !== runToken.value) {
            return;
        }

        const slot = getSlotById(step.slotId);
        if (!slot || slot.state !== SLOT_STATES.ready) {
            continue;
        }

        slot.state = SLOT_STATES.animating;
        await nextTick();

        if (token !== runToken.value) {
            return;
        }

        await animateSlotToGroup(slot, step.groupId);

        if (token !== runToken.value) {
            return;
        }

        groups.value[step.groupId - 1].members.push(slot.student);
        slot.state = SLOT_STATES.moved;

        await wait(STEP_DELAY_MS);
    }

    if (token === runToken.value) {
        isSimulating.value = false;
    }
};

const replaySimulation = async () => {
    resetSimulationState();
    await nextTick();

    if (!isManualMode.value) {
        await runAutoSimulation();
    }
};

const formatStudentNumber = (value) => String(value).padStart(2, "0");

const setSourceSlotRef = (element, slotId) => {
    if (element) {
        sourceSlotRefs.value.set(slotId, element);
    } else {
        sourceSlotRefs.value.delete(slotId);
    }
};

const setGroupBodyRef = (element, groupId) => {
    if (element) {
        groupBodyRefs.value.set(groupId, element);
    } else {
        groupBodyRefs.value.delete(groupId);
    }
};

const parseDragPayload = (event) => {
    try {
        const data = event.dataTransfer.getData("application/json");
        if (!data) {
            return dragPayload.value;
        }
        return JSON.parse(data);
    } catch (error) {
        return dragPayload.value;
    }
};

const onSourceDragStart = (event, slot) => {
    if (!isManualMode.value || slot.state !== SLOT_STATES.ready) {
        event.preventDefault();
        return;
    }

    const payload = {
        type: "source",
        slotId: slot.slotId,
        studentId: slot.student.id,
    };

    dragPayload.value = payload;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("application/json", JSON.stringify(payload));
};

const onGroupDragStart = (event, groupId, studentId) => {
    if (!isManualMode.value) {
        event.preventDefault();
        return;
    }

    const payload = {
        type: "group",
        groupId,
        studentId,
    };

    dragPayload.value = payload;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("application/json", JSON.stringify(payload));
};

const onGroupDragOver = (event) => {
    if (!isManualMode.value) {
        return;
    }
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
};

const onDropToGroup = (event, targetGroupId) => {
    if (!isManualMode.value) {
        return;
    }

    event.preventDefault();
    const payload = parseDragPayload(event);
    if (!payload) {
        return;
    }

    if (payload.type === "source") {
        const slot = getSlotById(payload.slotId);
        if (!slot || slot.state !== SLOT_STATES.ready) {
            return;
        }

        groups.value[targetGroupId - 1].members.push(slot.student);
        slot.state = SLOT_STATES.moved;
        dragPayload.value = null;
        return;
    }

    if (payload.type === "group") {
        if (payload.groupId === targetGroupId) {
            return;
        }

        const fromGroup = groups.value[payload.groupId - 1];
        const studentIndex = fromGroup.members.findIndex((member) => member.id === payload.studentId);
        if (studentIndex === -1) {
            return;
        }

        const [student] = fromGroup.members.splice(studentIndex, 1);
        groups.value[targetGroupId - 1].members.push(student);
        dragPayload.value = null;
    }
};

const onSelectMethod = async (methodId) => {
    if (selectedMethod.value === methodId && sourceSlots.value.length > 0) {
        return;
    }

    selectedMethod.value = methodId;
    await replaySimulation();
};

const loadAcademicLevels = async () => {
    try {
        await distributionStore.getAcademicLevels();
        if (!selectedAcademicLevelId.value && academicLevelOptions.value.length > 0) {
            selectedAcademicLevelId.value = academicLevelOptions.value[0].value;
        }
    } catch (error) {
        selectedAcademicLevelId.value = null;
    }
};

const fetchDistributionFlag = async (academicLevelId) => {
    loadingFlag.value = true;

    try {
        const flagResponse = await distributionStore.getDistributionFlag(academicLevelId);
        const apiFlag = Number(flagResponse.distributionFlag ?? METHODS.seniority);

        if ([METHODS.manual, METHODS.seniority, METHODS.collegeThenSeniority].includes(apiFlag)) {
            selectedMethod.value = apiFlag;
        } else {
            selectedMethod.value = METHODS.seniority;
        }
    } catch (error) {
        selectedMethod.value = METHODS.seniority;
    } finally {
        loadingFlag.value = false;
    }
};

const handleAcademicLevelChange = async () => {
    if (!selectedAcademicLevelId.value) {
        return;
    }

    await fetchDistributionFlag(selectedAcademicLevelId.value);
    await replaySimulation();
};

const executeDistribution = async () => {
    if (!selectedAcademicLevelId.value) {
        toast.add({
            severity: "warn",
            summary: t("sis.studentDistribution.warnings.selectLevelFirst"),
            life: 2600,
        });
        return;
    }

    try {
        await distributionStore.updateDistributionFlag(selectedAcademicLevelId.value, selectedMethod.value);
    } catch (error) {
        toast.add({
            severity: "error",
            summary: t("sis.studentDistribution.errors.executeFailed"),
            life: 2600,
        });
    }
};
</script>

<style scoped>
.student-distribution-page {
    --page-bg: #f4f6fb;
    --card-bg: #ffffff;
    --border-color: #d8e0eb;
    --text-primary: #111827;
    --text-secondary: #6b7280;
    --accent: #0e58ec;
    --accent-soft: #eff6ff;
    --placeholder-border: #9fb3d6;
    --placeholder-bg: rgba(14, 88, 236, 0.06);

    min-height: 100%;
    background: var(--page-bg);
    color: var(--text-primary);
    padding: 1.5rem;
}

:global(.dark) .student-distribution-page {
    --page-bg: #0f172a;
    --card-bg: #111827;
    --border-color: #334155;
    --text-primary: #f8fafc;
    --text-secondary: #94a3b8;
    --accent: #60a5fa;
    --accent-soft: #1e293b;
    --placeholder-border: #64748b;
    --placeholder-bg: rgba(71, 85, 105, 0.22);
}

.page-shell {
    max-width: 1360px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.page-header {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
}

.page-title {
    margin: 0;
    font-size: 1.9rem;
    font-weight: 800;
    color: var(--text-primary);
}

.page-subtitle {
    margin: 0;
    font-size: 0.92rem;
    color: var(--text-secondary);
}

.config-card,
.simulation-card {
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    border-radius: 16px;
    padding: 1rem;
}

.config-card {
    display: grid;
    gap: 1rem;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
    align-items: end;
}

.field-group {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
}

.field-label {
    font-size: 0.9rem;
    color: var(--text-secondary);
    font-weight: 600;
}

.field-select {
    width: 100%;
    height: 44px;
    border-radius: 10px;
    border: 1px solid var(--border-color);
    background: var(--card-bg);
    color: var(--text-primary);
    padding: 0 0.75rem;
    outline: none;
}

.field-select:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 20%, transparent);
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
}

.stat-box {
    margin: 0;
    padding: 0.75rem;
    border-radius: 12px;
    background: color-mix(in srgb, var(--accent) 4%, var(--card-bg));
    border: 1px solid var(--border-color);
    text-align: center;
}

.stat-value {
    margin: 0;
    font-size: 1.45rem;
    line-height: 1;
    font-weight: 800;
    color: var(--accent);
}

.stat-label {
    margin: 0.3rem 0 0;
    font-size: 0.8rem;
    color: var(--text-secondary);
}

.methods-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.9rem;
}

.method-card {
    text-align: start;
    border-radius: 14px;
    border: 1px solid var(--border-color);
    background: var(--card-bg);
    padding: 1rem;
    min-height: 160px;
    cursor: pointer;
    transition: border-color 0.2s ease, background-color 0.2s ease;
}

.method-card:hover {
    border-color: color-mix(in srgb, var(--accent) 45%, var(--border-color));
}

.method-card--active {
    border-width: 2px;
    border-color: var(--accent);
    background: var(--accent-soft);
}

.method-title {
    margin: 0 0 0.5rem;
    font-size: 1.05rem;
    font-weight: 700;
    color: var(--text-primary);
}

.method-description {
    margin: 0;
    color: var(--text-secondary);
    line-height: 1.4;
    font-size: 0.9rem;
}

.simulation-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
}

.simulation-title {
    margin: 0;
    font-size: 1.3rem;
    font-weight: 700;
    color: var(--text-primary);
}

.simulation-badge {
    border-radius: 999px;
    border: 1px solid var(--border-color);
    padding: 0.25rem 0.75rem;
    color: var(--text-secondary);
    font-size: 0.82rem;
    font-weight: 600;
    background: var(--card-bg);
}

.simulation-badge--active {
    color: #047857;
    background: #dcfce7;
    border-color: #86efac;
}

.simulation-note {
    margin-top: 0.75rem;
    padding: 0.75rem;
    border-radius: 10px;
    background: color-mix(in srgb, var(--accent) 10%, var(--card-bg));
    color: var(--text-primary);
    border: 1px solid color-mix(in srgb, var(--accent) 25%, var(--border-color));
    line-height: 1.5;
    font-size: 0.9rem;
}

.manual-hint {
    margin: 0.7rem 0 0;
    color: var(--text-secondary);
    font-size: 0.85rem;
}

.simulation-board {
    margin-top: 1rem;
    border: 1px solid var(--border-color);
    border-radius: 14px;
    background: color-mix(in srgb, var(--accent) 4%, var(--card-bg));
    padding: 1rem;
    display: grid;
    grid-template-columns: minmax(260px, 330px) minmax(0, 1fr);
    gap: 0.9rem;
    align-items: start;
    position: relative;
}

.source-column {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
}

.source-title {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--text-primary);
}

.source-list {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
}

.source-slot {
    min-height: 52px;
}

.student-card,
.group-member,
.moving-card {
    min-height: 52px;
    border-radius: 12px;
    border: 1px solid var(--border-color);
    background: var(--card-bg);
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0 0.65rem;
    box-shadow: 0 6px 14px rgba(15, 23, 42, 0.06);
}

.student-card[draggable="true"],
.group-member[draggable="true"] {
    cursor: grab;
}

.student-card[draggable="true"]:active,
.group-member[draggable="true"]:active {
    cursor: grabbing;
}

.slot-placeholder {
    min-height: 52px;
    border-radius: 12px;
    border: 2px dashed var(--placeholder-border);
    background: var(--placeholder-bg);
}

.student-number {
    min-width: 34px;
    height: 30px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--accent) 16%, var(--card-bg));
    color: var(--accent);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    font-weight: 700;
}

.student-name {
    color: var(--text-primary);
    font-size: 0.9rem;
    font-weight: 600;
    line-height: 1.2;
}

.groups-grid {
    display: grid;
    gap: 0.75rem;
    direction: rtl;
}

.group-lane {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
}

.group-lane--1 {
    --lane-color: #3b82f6;
    --lane-soft: rgba(59, 130, 246, 0.24);
}

.group-lane--2 {
    --lane-color: #22c55e;
    --lane-soft: rgba(34, 197, 94, 0.24);
}

.group-lane--3 {
    --lane-color: #f97316;
    --lane-soft: rgba(249, 115, 22, 0.24);
}

.group-pill {
    min-height: 44px;
    border-radius: 10px;
    background: var(--lane-color);
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 0 0.4rem;
    font-size: 0.9rem;
    font-weight: 700;
}

.group-body {
    min-height: 390px;
    border-radius: 12px;
    border: 2px dashed var(--lane-soft);
    padding: 0.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    background: color-mix(in srgb, var(--lane-color) 5%, var(--card-bg));
}

.group-member {
    border-color: color-mix(in srgb, var(--lane-color) 35%, var(--border-color));
    box-shadow: none;
}

.distribution-done {
    margin: 0.85rem 0 0;
    color: #059669;
    font-size: 0.9rem;
    font-weight: 600;
}

.moving-card {
    position: absolute;
    z-index: 40;
    pointer-events: none;
}

.student-card--ghost {
    opacity: 0.3;
}

.actions-row {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
}

.btn {
    min-height: 42px;
    padding: 0 1rem;
    border-radius: 10px;
    border: 1px solid transparent;
    font-size: 0.9rem;
    font-weight: 700;
    cursor: pointer;
}

.btn-primary {
    color: #ffffff;
    background: var(--accent);
}

.btn-secondary {
    background: var(--card-bg);
    border-color: var(--border-color);
    color: var(--text-primary);
}

@media (max-width: 1180px) {
    .config-card {
        grid-template-columns: 1fr;
    }

    .methods-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .simulation-board {
        grid-template-columns: 1fr;
    }

    .groups-grid {
        grid-template-columns: repeat(3, minmax(210px, 1fr));
        overflow-x: auto;
        padding-bottom: 0.25rem;
    }
}

@media (max-width: 760px) {
    .student-distribution-page {
        padding: 0.9rem;
    }

    .methods-grid {
        grid-template-columns: 1fr;
    }

    .actions-row {
        flex-direction: column;
    }

    .btn {
        width: 100%;
    }
}
</style>
