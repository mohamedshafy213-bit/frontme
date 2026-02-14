<template>
    <div
        class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 overflow-hidden">
        <div class="p-5 border-b border-surface-200 dark:border-surface-700 flex items-center justify-between">
            <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{
                t("sis.instituteDashboard.tables.atRiskStudents") }}</h3>
        </div>

        <DataTable :value="students" :lazy="true" :paginator="true" :rows="rows" :totalRecords="totalRecords"
            :loading="loading" @page="onPage" v-model:first="first"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            :rowsPerPageOptions="[10, 20, 50]" currentPageReportTemplate="Showing {first} to {last} of {totalRecords}"
            responsiveLayout="scroll" class="p-datatable-sm">
            <Column field="studentName" :header="t('sis.instituteDashboard.columns.studentName')">
                <template #body="{ data }">
                    <span class="font-medium text-primary-600 hover:underline cursor-pointer">{{ data.studentName
                        }}</span>
                    <div class="text-xs text-surface-500">{{ data.nationalId }}</div>
                </template>
            </Column>
            <Column field="academicLevel" :header="t('sis.instituteDashboard.columns.level')"></Column>
            <Column field="cumulativeGpa" :header="t('sis.instituteDashboard.columns.gpa')">
                <template #body="{ data }">
                    <span :class="{ 'text-red-500 font-bold': data.cumulativeGpa < 2.0 }">
                        {{ data.cumulativeGpa?.toFixed(2) }}
                    </span>
                </template>
            </Column>
            <Column field="absenceCount" :header="t('sis.instituteDashboard.columns.absences')"></Column>
            <Column field="riskLevel" :header="t('sis.instituteDashboard.columns.riskLevel')">
                <template #body="{ data }">
                    <Tag :value="t('sis.instituteDashboard.riskLevels.' + data.riskLevel.toLowerCase())"
                        :severity="getRiskSeverity(data.riskLevel)" />
                </template>
            </Column>
        </DataTable>
    </div>
</template>

<script setup>
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Tag from 'primevue/tag';
import { ref, watch } from 'vue';

const props = defineProps({
    students: {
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

const getRiskSeverity = (level) => {
    switch (level) {
        case 'Critical': return 'danger';
        case 'Warning': return 'warning';
        case 'Monitor': return 'info';
        default: return 'secondary';
    }
};
</script>
