<template>
    <header class="pft-bar">
        <div class="pft-title-group">
            <div class="pft-icon">
                <ScrollText class="h-5 w-5" />
            </div>
            <h1>{{ tx("pageTitle") }}</h1>
        </div>

        <div class="pft-actions">
            <div class="pft-select-wrap">
                <Select
                    :modelValue="selectedId"
                    :options="options"
                    optionLabel="label"
                    optionValue="id"
                    :placeholder="tx('toolbar.selectRegulationPlaceholder')"
                    :disabled="loading"
                    @update:modelValue="$emit('update:selected-id', $event)"
                    @change="$emit('select')"
                />
                <button type="button" class="pft-search-btn" @click="$emit('refresh')">
                    <Search class="h-4 w-4" />
                </button>
            </div>

            <Button class="pft-add-btn gap-2" @click="$emit('add')">
                <Plus class="h-4 w-4" />
                <span>{{ tx("toolbar.addRegulation") }}</span>
            </Button>
        </div>
    </header>
</template>

<script setup>
defineProps({
    tx: { type: Function, required: true },
    selectedId: { type: Number, default: null },
    options: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
});

defineEmits(["update:selected-id", "select", "add", "refresh"]);
</script>

<style scoped>
.pft-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.75rem 1.25rem;
    background: var(--surface-card, #fff);
    border: 1px solid var(--surface-border, #e2e8f0);
    border-radius: 0.75rem;
}

.pft-title-group {
    display: flex;
    align-items: center;
    gap: 0.6rem;
}

.pft-icon {
    width: 2.25rem;
    height: 2.25rem;
    display: grid;
    place-items: center;
    border-radius: 0.5rem;
    background: #135bec;
    color: #fff;
    flex-shrink: 0;
}

h1 {
    margin: 0;
    font-size: 1.15rem;
    font-weight: 800;
    white-space: nowrap;
}

.pft-actions {
    display: flex;
    align-items: center;
    gap: 0.6rem;
}

.pft-select-wrap {
    position: relative;
    display: flex;
    align-items: center;
}

.pft-select-wrap :deep(.p-select) {
    min-width: 14rem;
    border-radius: 0.5rem;
    padding-inline-end: 2.2rem;
}

.pft-search-btn {
    position: absolute;
    inset-inline-start: 0.5rem;
    top: 50%;
    transform: translateY(-50%);
    border: none;
    background: transparent;
    color: #64748b;
    cursor: pointer;
    padding: 0.25rem;
    display: grid;
    place-items: center;
}

.pft-add-btn {
    white-space: nowrap;
}

@media (max-width: 860px) {
    .pft-bar {
        flex-direction: column;
        align-items: stretch;
    }

    .pft-actions {
        flex-direction: column;
    }

    .pft-select-wrap :deep(.p-select),
    .pft-add-btn {
        width: 100%;
    }
}
</style>
