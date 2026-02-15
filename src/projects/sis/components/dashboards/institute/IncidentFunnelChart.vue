<template>
    <div
        class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
        <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{
                t("sis.instituteDashboard.charts.incidentFunnel") }}</h3>
        </div>
        <!-- Using Bar chart to simulate funnel by sorting -->
        <div class="relative h-80 w-full">
            <Chart type="bar" :data="chartData" :options="chartOptions" class="h-full w-full" />
        </div>
    </div>
</template>

<script setup>
import Chart from 'primevue/chart';
import { computed } from 'vue';
import { useDark } from "@vueuse/core";

const props = defineProps({
    data: {
        type: Array,
        default: () => []
    }
});

const { t } = useI18n();
const isDark = useDark();

const chartData = computed(() => {
    // Sort by stageOrder to ensure funnel flow
    const sortedData = [...props.data].sort((a, b) => a.stageOrder - b.stageOrder);

    return {
        labels: sortedData.map(d => d.status),
        datasets: [
            {
                label: t('sis.instituteDashboard.charts.incidentCount'),
                data: sortedData.map(d => d.count),
                backgroundColor: [
                    'rgba(255, 99, 132, 0.2)',
                    'rgba(255, 159, 64, 0.2)',
                    'rgba(255, 205, 86, 0.2)',
                    'rgba(75, 192, 192, 0.2)'
                ],
                borderColor: [
                    'rgb(255, 99, 132)',
                    'rgb(255, 159, 64)',
                    'rgb(255, 205, 86)',
                    'rgb(75, 192, 192)'
                ],
                borderWidth: 1,
                barPercentage: 0.8
            }
        ]
    };
});

const chartOptions = computed(() => {
    const textColor = isDark.value ? '#e2e8f0' : '#475569';
    const textColorSecondary = isDark.value ? '#94a3b8' : '#64748b';
    const surfaceBorder = isDark.value ? '#334155' : '#e2e8f0';

    return {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y', // Horizontal bars look more like a funnel
        plugins: {
            legend: {
                display: false
            }
        },
        scales: {
            x: {
                ticks: {
                    color: textColorSecondary
                },
                grid: {
                    color: surfaceBorder,
                    drawBorder: false
                }
            },
            y: {
                ticks: {
                    color: textColorSecondary
                },
                grid: {
                    color: surfaceBorder,
                    drawBorder: false
                }
            }
        }
    };
});
</script>
