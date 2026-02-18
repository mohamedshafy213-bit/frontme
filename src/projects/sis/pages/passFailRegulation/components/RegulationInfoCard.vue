<template>
    <section class="ric-card">
        <header class="ric-header">
            <div class="ric-title-group">
                <Info class="h-4 w-4 ric-info-icon" />
                <h2>{{ tx("regulationCard.title") }}</h2>
            </div>
            <span class="ric-pill" :class="draft.isActive ? 'active' : 'inactive'">
                {{ draft.isActive ? tx("status.active") : tx("status.inactive") }}
            </span>
        </header>

        <div class="ric-grid">
            <div class="ric-cell ric-span-2">
                <span class="ric-label required">{{ tx("fields.title") }}</span>
                <InputText v-model="draft.title" class="ric-input" :placeholder="tx('placeholders.regulationTitle')" />
            </div>

            <div class="ric-cell">
                <span class="ric-label required">{{ tx("fields.university") }}</span>
                <Select v-model="draft.universityId" :options="universities" optionLabel="label" optionValue="id" class="ric-select" />
            </div>

            <div class="ric-cell">
                <span class="ric-label">{{ tx("fields.academicYear") }}</span>
                <Select v-model="draft.academicYearId" :options="years" optionLabel="label" optionValue="id" showClear class="ric-select" />
            </div>

            <div class="ric-cell">
                <span class="ric-label">{{ tx("fields.academicLevel") }}</span>
                <Select v-model="draft.academicLevelId" :options="levels" optionLabel="label" optionValue="id" showClear class="ric-select" />
            </div>

            <div class="ric-cell">
                <span class="ric-label">{{ tx("fields.priority") }}</span>
                <InputNumber
                    :modelValue="draft.priority"
                    :min="0"
                    class="ric-input"
                    @update:modelValue="(v) => (draft.priority = toNullableNumber(v, 10))"
                />
            </div>

            <div class="ric-cell">
                <span class="ric-label">{{ tx("fields.semester") }}</span>
                <Select v-model="draft.semesterId" :options="semesters" optionLabel="label" optionValue="id" showClear class="ric-select" />
            </div>

            <div class="ric-cell">
                <span class="ric-label">{{ tx("fields.isActive") }}</span>
                <div class="ric-toggle">
                    <ToggleSwitch v-model="draft.isActive" />
                    <span class="ric-toggle-label">{{ draft.isActive ? tx("status.active") : tx("status.inactive") }}</span>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup>
defineProps({
    tx: { type: Function, required: true },
    draft: { type: Object, required: true },
    universities: { type: Array, default: () => [] },
    years: { type: Array, default: () => [] },
    levels: { type: Array, default: () => [] },
    semesters: { type: Array, default: () => [] },
    toNullableNumber: { type: Function, required: true },
});
</script>

<style scoped>
.ric-card {
    background: var(--surface-card, #fff);
    border: 1px solid var(--surface-border, #e2e8f0);
    border-radius: 0.75rem;
    padding: 1.25rem;
}

.ric-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1.15rem;
}

.ric-title-group {
    display: flex;
    align-items: center;
    gap: 0.45rem;
}

.ric-info-icon {
    color: #135bec;
    flex-shrink: 0;
}

h2 {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 800;
}

.ric-pill {
    border-radius: 999px;
    padding: 0.18rem 0.7rem;
    font-size: 0.72rem;
    font-weight: 700;
    white-space: nowrap;
}

.ric-pill.active {
    background: #dcfce7;
    color: #15803d;
}

.ric-pill.inactive {
    background: #fee2e2;
    color: #b91c1c;
}

.ric-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1rem 1.25rem;
}

.ric-span-2 {
    grid-column: span 2;
}

.ric-cell {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
}

.ric-label {
    font-size: 0.75rem;
    font-weight: 600;
    color: #64748b;
}

.ric-input,
.ric-select {
    font-weight: 700;
    font-size: 0.88rem;
}

.ric-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding-top: 0.2rem;
}

.ric-toggle-label {
    font-size: 0.82rem;
    font-weight: 600;
    color: #334155;
}

@media (max-width: 1100px) {
    .ric-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .ric-span-2 {
        grid-column: span 2;
    }
}

@media (max-width: 860px) {
    .ric-grid {
        grid-template-columns: 1fr;
    }

    .ric-span-2 {
        grid-column: span 1;
    }
}
</style>
