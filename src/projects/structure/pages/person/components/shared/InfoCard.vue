<template>
    <div
        class="flex flex-col bg-surface-0 dark:bg-surface-900 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border border-surface-200 dark:border-surface-700 h-full group hover:-translate-y-0.5">
        <!-- Header -->
        <div
            class="px-6 py-4 border-b border-surface-100 dark:border-surface-800 flex items-center justify-between gap-2 bg-surface-50/50 dark:bg-surface-800/30 rounded-t-xl backdrop-blur-sm">
            <div class="flex items-center gap-3">
                <div class="p-1.5 rounded-lg bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400">
                    <component :is="icon" class="w-5 h-5" />
                </div>
                <h3 class="text-surface-900 dark:text-surface-100 text-base font-bold tracking-tight">{{ title }}</h3>
            </div>
            <Button v-if="showEdit && !loading" @click="$emit('edit')" variant="text" size="small" rounded
                class="w-8 h-8 !p-0 opacity-0 group-hover:opacity-100 transition-opacity bg-surface-0 dark:bg-surface-700 shadow-sm border border-surface-200 dark:border-surface-600 text-surface-500 hover:text-primary-600"
                v-tooltip.top="$t('edit')">
                <Pencil class="w-4 h-4" />
            </Button>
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
import { Pencil } from 'lucide-vue-next';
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
    showEdit: {
        type: Boolean,
        default: false,
    },
    loading: {
        type: Boolean,
        default: false
    }
});

defineEmits(['edit']);
</script>
