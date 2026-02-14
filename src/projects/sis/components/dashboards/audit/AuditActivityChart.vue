<template>
    <div
        class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
        <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{
                t("sis.auditDashboard.charts.auditActivity") }}</h3>
        </div>
        <div class="relative h-80 w-full">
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
    // Group by weekNumber
    const weeks = [...new Set(props.data.map(d => d.weekNumber))].sort((a, b) => a - b);

    // Possible actions
    const actions = [...new Set(props.data.map(d => d.action))];

    // Colors for actions
    const actionColors = {
        'Create': '#22c55e',
        'Update': '#3b82f6',
        'Delete': '#ef4444'
    };

    const datasets = actions.map(action => ({
        label: t('sis.auditDashboard.activityTypes.' + action.toLowerCase()),
        data: weeks.map(week => {
            // Sum changeCount for this action in this week
            return props.data
                .filter(d => d.weekNumber === week && d.action === action)
                .reduce((sum, item) => sum + item.changeCount, 0);
        }),
        backgroundColor: actionColors[action] || '#64748b',
        stack: 'Stack 0'
    }));

    return {
        labels: weeks.map(w => `Week ${w}`),
        datasets: datasets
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
                stacked: true,
                ticks: {
                    color: textColorSecondary
                },
                grid: {
                    color: surfaceBorder,
                    drawBorder: false
                }
            },
            y: {
                stacked: true,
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
