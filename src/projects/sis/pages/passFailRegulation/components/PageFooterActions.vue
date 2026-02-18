<template>
    <footer class="pfa-footer">
        <Button class="pfa-save gap-2" :loading="saving" @click="$emit('save')">
            <Shield class="h-4 w-4" />
            <span>{{ tx("footer.save") }}</span>
        </Button>

        <ContrastButton class="pfa-simulate gap-2" @click="$emit('simulate')">
            <CircleDot class="h-4 w-4" />
            <span>{{ tx("footer.simulate") }}</span>
        </ContrastButton>

        <SecondaryButton class="pfa-reset gap-2" @click="$emit('reset')">
            <RotateCcw class="h-4 w-4" />
            <span>{{ tx("footer.reset") }}</span>
        </SecondaryButton>
    </footer>
</template>

<script setup>
defineProps({
    tx: { type: Function, required: true },
    saving: { type: Boolean, default: false },
});

defineEmits(["reset", "save", "simulate"]);
</script>

<style scoped>
.pfa-footer {
    position: sticky;
    bottom: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.85rem 1.25rem;
    background: var(--surface-card, #fff);
    border: 1px solid var(--surface-border, #e2e8f0);
    border-radius: 0.75rem;
    box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.06);
}

.pfa-save {
    white-space: nowrap;
}

.pfa-simulate {
    white-space: nowrap;
}

.pfa-reset {
    margin-inline-start: auto;
    white-space: nowrap;
}

@media (max-width: 640px) {
    .pfa-footer {
        flex-direction: column;
    }

    .pfa-reset {
        margin-inline-start: 0;
    }
}
</style>
