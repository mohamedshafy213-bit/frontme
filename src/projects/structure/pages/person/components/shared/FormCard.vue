<template>
    <div
        class="flex flex-col bg-surface-0 dark:bg-surface-900 rounded-xl shadow-md ring-2 ring-primary-500/10 border border-primary-100 dark:border-primary-900/30 h-full transition-shadow duration-300">
        <!-- Header -->
        <div
            class="px-6 py-4 border-b border-primary-100 dark:border-primary-900/30 flex items-center justify-between gap-2 bg-primary-50/30 dark:bg-primary-900/10 rounded-t-xl">
            <div class="flex items-center gap-3">
                <div class="p-1.5 rounded-lg bg-primary-500 text-white shadow-sm">
                    <component :is="icon" class="w-5 h-5" />
                </div>
                <h3 class="text-primary-700 dark:text-primary-300 text-base font-bold tracking-tight">{{ title }}</h3>
            </div>
            <!-- Optional: Status indicator/badge -->
            <span class="text-xs font-medium text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 px-2 py-0.5 rounded-md border border-primary-100 dark:border-primary-800">
                {{ $t('common.editing') }}
            </span>
        </div>
        <!-- Content -->
        <div class="p-6 flex flex-col gap-5 flex-1 relative">
             <div v-if="loading" class="absolute inset-0 z-10 flex items-center justify-center bg-surface-0/50 dark:bg-surface-900/50 backdrop-blur-sm rounded-b-xl">
                 <LoadingSpinner />
            </div>
            <slot></slot>
        </div>
    </div>
</template>

<script setup>
import LoadingSpinner from '@/components/LoadingSpinner.vue';

defineProps({
    title: {
        type: String,
        required: true,
    },
    icon: {
        type: [String, Object, Function],
        default: 'User',
    },
    loading: {
        type: Boolean,
        default: false
    }
});
</script>
