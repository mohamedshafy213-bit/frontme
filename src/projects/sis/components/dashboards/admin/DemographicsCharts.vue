<template>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Gender Distribution -->
        <div
            class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
            <div class="flex items-center justify-between mb-4">
                <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{
                    t("sis.adminDashboard.charts.genderDistribution") }}</h3>
            </div>
            <div class="relative h-64 w-full flex justify-center">
                <Chart type="doughnut" :data="genderComputedData" :options="chartOptions" class="h-full" />
            </div>
        </div>

        <!-- Military Distribution -->
        <div
            class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
            <div class="flex items-center justify-between mb-4">
                <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{
                    t("sis.adminDashboard.charts.militaryDistribution") }}</h3>
            </div>
            <div class="relative h-64 w-full flex justify-center">
                <Chart type="pie" :data="militaryComputedData" :options="chartOptions" class="h-full" />
            </div>
        </div>
    </div>
</template>

<script setup>
import Chart from 'primevue/chart';
import { useDark } from "@vueuse/core";
import { computed } from 'vue';

const props = defineProps({
    data: {
        type: Object,
        default: () => ({ genderDistribution: [], militaryDistribution: [] })
    }
});

const { t } = useI18n();
const isDark = useDark();

const genderComputedData = computed(() => {
    const labels = props.data?.genderDistribution?.map(d => d.label) || [];
    const data = props.data?.genderDistribution?.map(d => d.count) || [];

    return {
        labels: labels,
        datasets: [
            {
                data: data,
                backgroundColor: ['#3b82f6', '#ec4899', '#10b981'],
                hoverBackgroundColor: ['#2563eb', '#db2777', '#059669']
            }
        ]
    };
});

const militaryComputedData = computed(() => {
    const labels = props.data?.militaryDistribution?.map(d => d.label) || [];
    const data = props.data?.militaryDistribution?.map(d => d.count) || [];

    return {
        labels: labels,
        datasets: [
            {
                data: data,
                backgroundColor: ['#f59e0b', '#6366f1', '#8b5cf6'],
                hoverBackgroundColor: ['#d97706', '#4f46e5', '#7c3aed']
            }
        ]
    };
});


const chartOptions = computed(() => {
    const textColor = isDark.value ? '#e2e8f0' : '#475569';

    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: textColor
                },
                position: 'bottom'
            }
        }
    };
});
</script>
