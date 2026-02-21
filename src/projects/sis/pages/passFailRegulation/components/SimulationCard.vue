<template>
    <Dialog v-model:visible="visible" modal :header="tx('simulate.title')" :style="{ width: '36rem' }" :closable="true">
        <p class="sc-subtitle">{{ tx("simulate.subtitle") }}</p>

        <div class="sc-grid">
            <div class="sc-field">
                <label class="required">{{ tx("simulate.personUniversityId") }}</label>
                <InputNumber v-model="form.personUniversityId" :useGrouping="false" />
            </div>

            <div class="sc-field">
                <label class="required">{{ tx("simulate.academicLevelIterationId") }}</label>
                <InputNumber v-model="form.academicLevelIterationId" :useGrouping="false" />
            </div>

            <div class="sc-field">
                <label>{{ tx("simulate.semester") }}</label>
                <Select v-model="form.semesterId" :options="semesters" optionLabel="title" optionValue="id" showClear />
            </div>
        </div>

        <div v-if="result" class="sc-result">
            <h3>{{ tx("simulate.resultTitle") }}</h3>
            <div class="sc-stats">
                <div class="sc-stat">
                    <label>{{ tx("simulate.finalStatus") }}</label>
                    <strong>{{ result.finalStatusName || result.FinalStatusName || "-" }}</strong>
                </div>
                <div class="sc-stat">
                    <label>{{ tx("simulate.passedRules") }}</label>
                    <strong>{{ result.passedRulesCount ?? result.PassedRulesCount ?? 0 }}</strong>
                </div>
                <div class="sc-stat">
                    <label>{{ tx("simulate.failedRules") }}</label>
                    <strong>{{ result.failedRulesCount ?? result.FailedRulesCount ?? 0 }}</strong>
                </div>
            </div>
            <p class="sc-message">{{ result.finalMessage || result.FinalMessage || "-" }}</p>
        </div>

        <template #footer>
            <SecondaryButton @click="visible = false">{{ tx("ruleActions.cancelRule") }}</SecondaryButton>
            <Button class="gap-2" :loading="loading" @click="$emit('run')">
                <Play class="h-4 w-4" />
                <span>{{ tx("footer.simulate") }}</span>
            </Button>
        </template>
    </Dialog>
</template>

<script setup>
const visible = defineModel("visible", { type: Boolean, default: false });

defineProps({
    tx: { type: Function, required: true },
    form: { type: Object, required: true },
    result: { type: Object, default: null },
    semesters: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
});

defineEmits(["run"]);
</script>

<style scoped>
.sc-subtitle {
    margin: 0 0 0.9rem;
    color: #64748b;
    font-size: 0.84rem;
}

.sc-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.8rem;
}

.sc-field {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
}

.sc-field:last-child {
    grid-column: span 2;
}

.sc-field label {
    font-size: 0.75rem;
    font-weight: 600;
    color: #64748b;
}

.sc-result {
    margin-top: 1rem;
    border-top: 1px solid var(--surface-border, #e2e8f0);
    padding-top: 0.85rem;
}

.sc-result h3 {
    margin: 0 0 0.5rem;
    font-size: 0.92rem;
    font-weight: 800;
}

.sc-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.55rem;
}

.sc-stat {
    border: 1px solid var(--surface-border, #e2e8f0);
    border-radius: 0.5rem;
    padding: 0.45rem 0.55rem;
}

.sc-stat label {
    display: block;
    font-size: 0.7rem;
    color: #64748b;
}

.sc-stat strong {
    font-size: 0.88rem;
}

.sc-message {
    margin: 0.65rem 0 0;
    font-size: 0.82rem;
}
</style>
