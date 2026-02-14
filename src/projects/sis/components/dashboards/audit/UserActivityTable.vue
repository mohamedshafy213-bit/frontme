<template>
    <div
        class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 overflow-hidden">
        <div class="p-5 border-b border-surface-200 dark:border-surface-700 flex items-center justify-between">
            <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{
                t("sis.auditDashboard.tables.userActivity") }}</h3>
        </div>

        <DataTable :value="activities" :lazy="true" :paginator="true" :rows="rows" :totalRecords="totalRecords"
            :loading="loading" @page="onPage" v-model:first="first"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            :rowsPerPageOptions="[10, 20, 50]" currentPageReportTemplate="Showing {first} to {last} of {totalRecords}"
            responsiveLayout="scroll" class="p-datatable-sm">
            <Column field="userId" :header="t('sis.auditDashboard.columns.user')"></Column>
            <Column field="activityType" :header="t('sis.auditDashboard.columns.type')">
                <template #body="{ data }">
                    <Tag :value="t('sis.auditDashboard.activityTypes.' + data.activityType.toLowerCase())"
                        :severity="getSeverity(data.activityType)" />
                </template>
            </Column>
            <Column field="description" :header="t('sis.auditDashboard.columns.description')"></Column>
            <Column field="timestamp" :header="t('sis.auditDashboard.columns.timestamp')"></Column>
            <Column field="ipAddress" :header="t('sis.auditDashboard.columns.ipAddress')"></Column>
        </DataTable>
    </div>
</template>

<script setup>
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Tag from 'primevue/tag';
import { ref } from 'vue';

const props = defineProps({
    activities: {
        type: Array,
        default: () => []
    },
    totalRecords: {
        type: Number,
        default: 0
    },
    loading: {
        type: Boolean,
        default: false
    }
});

const emit = defineEmits(['page-change']);
const { t } = useI18n();

const rows = ref(20);
const first = ref(0);

const onPage = (event) => {
    rows.value = event.rows;
    first.value = event.first;
    emit('page-change', { page: event.page + 1, pageSize: event.rows });
};

const getSeverity = (type) => {
    if (['Login', 'Logout'].includes(type)) return 'info';
    if (['Create', 'Update'].includes(type)) return 'success';
    if (['Delete'].includes(type)) return 'danger';
    return 'secondary';
};
</script>
