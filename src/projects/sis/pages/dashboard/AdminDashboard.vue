<template>
    <div class="space-y-6 p-4">
        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">
                    {{ t('sis.adminDashboard.title') }}
                </h1>
                <p class="text-surface-500 dark:text-surface-400 text-sm">
                    {{ t('sis.adminDashboard.subtitle') }}
                </p>
            </div>
            <!-- Global Filters could go here (e.g. Semester ID) -->
        </div>

        <!-- KPIs -->
        <AdminKpiCards :kpis="store.getKpis" v-if="!store.loading.kpis" />
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Skeleton height="8rem" class="rounded-xl" v-for="i in 6" :key="i" />
        </div>

        <!-- Charts Row 1 -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <EnrollmentTrendChart :data="store.enrollmentTrend" v-if="!store.loading.enrollmentTrend" />
            <Skeleton height="20rem" class="rounded-xl" v-else />

            <GpaDistributionChart :data="store.gpaDistribution" v-if="!store.loading.gpaDistribution" />
            <Skeleton height="20rem" class="rounded-xl" v-else />
        </div>

        <!-- Charts Row 2 -->
        <DemographicsCharts :data="store.demographics" v-if="!store.loading.demographics" />
        <Skeleton height="20rem" class="rounded-xl w-full" v-else />

        <!-- Charts Row 3 -->
        <LevelPerformanceChart :data="store.levelPerformance" />
        <!-- <Skeleton height="20rem" class="rounded-xl w-full" v-else /> -->
    </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useAdminDashboardStore } from '../../stores/useAdminDashboardStore';
import AdminKpiCards from '../../components/dashboards/admin/AdminKpiCards.vue';
import EnrollmentTrendChart from '../../components/dashboards/admin/EnrollmentTrendChart.vue';
import GpaDistributionChart from '../../components/dashboards/admin/GpaDistributionChart.vue';
import DemographicsCharts from '../../components/dashboards/admin/DemographicsCharts.vue';
import LevelPerformanceChart from '../../components/dashboards/admin/LevelPerformanceChart.vue';

const { t } = useI18n();
const store = useAdminDashboardStore();

onMounted(() => {
    store.fetchKpis();
    store.fetchEnrollmentTrend();
    store.fetchGpaDistribution();
    store.fetchDemographics();
});
</script>
