<template>
    <div
        class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
        <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{
                t("sis.adminDashboard.charts.enrollmentTrend") }}</h3>
        </div>
        <div class="relative h-64 w-full">
            <Chart type="line" :data="chartData" :options="chartOptions" class="h-full w-full" />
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
    return {
        labels: props.data.map(d => d.monthLabel),
        datasets: [
            {
                label: t('sis.adminDashboard.charts.students'),
                data: props.data.map(d => d.studentCount),
                fill: true,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4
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
        plugins: {
            legend: {
                labels: {
                    color: textColor
                }
            }
        },
        scales: {
            x: {
                ticks: {
                    color: textColorSecondary
                },
                grid: {
                    color: surfaceBorder
                }
            },
            y: {
                ticks: {
                    color: textColorSecondary
                },
                grid: {
                    color: surfaceBorder
                }
            }
        }
    };
});
</script>
