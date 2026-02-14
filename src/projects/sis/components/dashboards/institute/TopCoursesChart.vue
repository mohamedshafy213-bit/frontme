<template>
    <div
        class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
        <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{
                t("sis.instituteDashboard.charts.topCourses") }}</h3>
        </div>
        <div class="relative h-64 w-full">
            <Chart type="bar" :data="chartData" :options="chartOptions" class="h-full w-full" />
        </div>
    </div>
</template>

<script setup>
import Chart from 'primevue/chart';
import { useDark } from "@vueuse/core";
import { computed } from 'vue';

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
        labels: props.data.map(d => d.courseName),
        datasets: [
            {
                label: t('sis.instituteDashboard.charts.enrollmentCount'),
                data: props.data.map(d => d.enrollmentCount),
                backgroundColor: '#3b82f6',
                borderRadius: 4,
                indexAxis: 'y'
            }
        ]
    };
});

const chartOptions = computed(() => {
    const textColor = isDark.value ? '#e2e8f0' : '#475569';
    const textColorSecondary = isDark.value ? '#94a3b8' : '#64748b';
    const surfaceBorder = isDark.value ? '#334155' : '#e2e8f0';

    return {
        indexAxis: 'y',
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
