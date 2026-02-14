<template>
    <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
        <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.instituteDashboard.tables.recentIncidents") }}</h3>
        </div>
        
         <Timeline :value="incidents" class="w-full customize-timeline">
            <template #opposite="slotProps">
                <small class="text-surface-500 dark:text-surface-400">{{ slotProps.item.incidentDate }}</small>
            </template>
            <template #content="slotProps">
                <div class="mb-4">
                    <div class="flex items-center gap-2 mb-1">
                        <span class="font-bold text-surface-900 dark:text-surface-0">{{ slotProps.item.incidentType }}</span>
                        <Tag :value="slotProps.item.status" :severity="getStatusSeverity(slotProps.item.status)" class="text-xs py-0 px-2" />
                    </div>
                    <p class="text-sm text-surface-600 dark:text-surface-300">
                        {{ slotProps.item.location }} • {{ slotProps.item.involvedStudentsCount }} students
                    </p>
                </div>
            </template>
        </Timeline>
        
        <!-- Simple Pagination Controls for Timeline -->
        <div class="flex justify-center gap-2 mt-4">
            <Button icon="pi pi-chevron-left" text rounded :disabled="currentPage === 1" @click="changePage(currentPage - 1)" />
            <span class="flex items-center text-sm text-surface-600 dark:text-surface-300">
                {{ currentPage }} / {{ totalPages }}
            </span>
            <Button icon="pi pi-chevron-right" text rounded :disabled="currentPage === totalPages" @click="changePage(currentPage + 1)" />
        </div>
    </div>
</template>

<script setup>
import Timeline from 'primevue/timeline';
import Tag from 'primevue/tag';
import Button from 'primevue/button';
import { ref } from 'vue';

const props = defineProps({
    incidents: {
        type: Array,
        default: () => []
    },
    totalRecords: {
        type: Number,
        default: 0
    },
    totalPages: {
        type: Number,
        default: 1
    },
    currentPage: {
        type: Number,
        default: 1
    },
    pageSize: {
        type: Number,
        default: 15
    }
});

const emit = defineEmits(['page-change']);
const { t } = useI18n();

const changePage = (page) => {
    if (page >= 1 && page <= props.totalPages) {
        emit('page-change', { page, pageSize: props.pageSize });
    }
};

const getStatusSeverity = (status) => {
    switch(status) {
        case 'Open': return 'danger';
        case 'InProgress': return 'warning';
        case 'Resolved': return 'success';
        case 'Closed': return 'secondary';
        default: return 'info';
    }
};
</script>

<style>
.customize-timeline .p-timeline-event-opposite {
    flex: 0.2;
    padding-right: 1rem;
}
</style>
