<template>
    <div class="space-y-6 p-4">
        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">
                    {{ t('sis.auditDashboard.title') }}
                </h1>
                <p class="text-surface-500 dark:text-surface-400 text-sm">
                    {{ t('sis.auditDashboard.subtitle') }}
                </p>
            </div>
            <!-- Global filters -->
        </div>

        <!-- Row 1: Heatmap (Full Width) -->
        <ActivityHeatmap :data="store.activityHeatmap" v-if="!store.loading.activityHeatmap" />
        <Skeleton height="15rem" class="rounded-xl w-full" v-else />

        <!-- Row 2: Alerts & Activity Chart -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <IntegrityAlerts :alerts="store.integrityAlerts.alerts" v-if="!store.loading.integrityAlerts" />
             <Skeleton height="20rem" class="rounded-xl w-full" v-else />

            <AuditActivityChart :data="store.auditActivity" v-if="!store.loading.auditActivity" />
             <Skeleton height="20rem" class="rounded-xl w-full" v-else />
        </div>

        <!-- Row 3: User Activity Table -->
        <UserActivityTable 
            :activities="store.userActivity.activities || []"
            :totalRecords="store.userActivity.meta.totalCount"
            :loading="store.loading.userActivity"
            @page-change="onUserActivityPageChange"
        />
    </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useAuditDashboardStore } from '../../stores/useAuditDashboardStore';
import ActivityHeatmap from '../../components/dashboards/audit/ActivityHeatmap.vue';
import IntegrityAlerts from '../../components/dashboards/audit/IntegrityAlerts.vue';
import AuditActivityChart from '../../components/dashboards/audit/AuditActivityChart.vue';
import UserActivityTable from '../../components/dashboards/audit/UserActivityTable.vue';

const { t } = useI18n();
const store = useAuditDashboardStore();

const onUserActivityPageChange = (event) => {
    store.fetchUserActivity(event);
};

onMounted(() => {
    store.fetchActivityHeatmap();
    store.fetchIntegrityAlerts();
    store.fetchAuditActivity();
    store.fetchUserActivity({ page: 1, pageSize: 20 });
});
</script>
