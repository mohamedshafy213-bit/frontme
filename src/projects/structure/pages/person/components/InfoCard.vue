<template>
    <div
        class="flex flex-col bg-surface-0 dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 h-full">
        <!-- Header -->
        <div
            class="px-6 py-4 border-b border-surface-100 dark:border-surface-800 flex items-center gap-2 bg-surface-50/50 dark:bg-surface-800/30 rounded-t-xl">
            <component :is="icon" class="w-5 h-5 text-primary-500" />
            <h3 class="text-surface-900 dark:text-surface-100 text-base font-bold">{{ title }}</h3>
        </div>
        <!-- Content -->
        <div class="p-6 flex flex-col gap-5 flex-1">
            <slot></slot>
        </div>
    </div>
</template>

<script setup>
defineProps({
    title: {
        type: String,
        required: true,
    },
    icon: {
        type: [String, Object],
        default: 'User',
    },
});
</script>
