<template>
    <Dialog
        v-model:visible="dialogVisible"
        modal
        :header="$t('sis.academicLevel.iterationDetails')"
        class="w-full max-w-2xl"
    >
        <!-- Empty dialog content - to be implemented -->
        <div class="flex flex-col gap-4 p-4">
            <div class="flex items-center justify-center h-40">
                <p class="text-surface-500 dark:text-surface-400">
                    {{ $t("sis.academicLevel.detailsComingSoon") }}
                </p>
            </div>
        </div>
    </Dialog>
</template>

<script setup>
const props = defineProps({
    visible: {
        type: Boolean,
        default: false,
    },
    iteration: {
        type: Object,
        default: null,
    },
});

const emit = defineEmits(["update:visible"]);

const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit("update:visible", value),
});
</script>

