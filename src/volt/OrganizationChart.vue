<template>
    <OrganizationChart v-bind="$props" unstyled :pt="theme" :ptOptions="{
        mergeProps: ptViewMerge
    }">
        <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
            <slot :name="slotName" v-bind="slotProps ?? {}" />
        </template>
    </OrganizationChart>
</template>

<script setup lang="ts">
import OrganizationChart, { type OrganizationChartPassThroughOptions, type OrganizationChartProps } from 'primevue/organizationchart';
import { ref } from 'vue';
import { ptViewMerge } from './utils';

interface Props extends /* @vue-ignore */ OrganizationChartProps { }
defineProps<Props>();

const theme = ref<OrganizationChartPassThroughOptions>({
    root: ``,
    table: `border-spacing-0 border-separate mx-auto`,
    body: ``,
    row: ``,
    cell: `text-center align-top py-0 px-[0.75rem]`,
    node: `relative inline-block`,
    nodeContent: `p-3 border-2 rounded-lg cursor-pointer inline-flex items-center justify-center
        bg-surface-100 dark:bg-surface-700 
        border-surface-300 dark:border-surface-600
        text-surface-700 dark:text-surface-0
        transition-all duration-200
        hover:not-p-selected:bg-surface-200 dark:hover:not-p-selected:bg-surface-600
        p-selected:bg-primary-100 dark:p-selected:bg-primary-900/40
        p-selected:border-primary-500 dark:p-selected:border-primary-500`,
    nodeToggleButton: `absolute bottom-[-0.75rem] left-1/2 -translate-x-1/2 z-10
        cursor-pointer select-none
        inline-flex justify-center items-center
        w-6 h-6 rounded-full border-none
        bg-primary-500 text-white
        hover:bg-primary-600
        transition-colors duration-200`,
    nodeToggleButtonIcon: `w-4 h-4`,
    connectors: ``,
    lineCell: `p-0`,
    lineDown: `m-auto w-px h-5 bg-surface-300 dark:bg-surface-600`,
    lineLeft: `border-r border-surface-300 dark:border-surface-600 rounded-none`,
    lineRight: `border-r border-surface-300 dark:border-surface-600 rounded-none`,
    lineTop: `border-t border-surface-300 dark:border-surface-600`,
    nodes: ``
});
</script>
