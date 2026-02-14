<template>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Overall Attendance (Knob) -->
        <div
            class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5 flex flex-col items-center justify-center">
            <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0 mb-4">{{
                t("sis.instituteDashboard.charts.overallAttendance") }}</h3>
            <Knob v-model="overallRate" :size="150" valueTemplate="{value}%" readonly />
        </div>

        <!-- Attendance Breakdown (Pie) -->
        <div
            class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
            <div class="flex items-center justify-between mb-4">
                <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{
                    t("sis.instituteDashboard.charts.attendanceBreakdown") }}</h3>
            </div>
            <div class="relative h-64 w-full flex justify-center">
                <Chart type="pie" :data="chartData" :options="chartOptions" class="h-full" />
            </div>
        </div>
    </div>
</template>

<script setup>
import Chart from 'primevue/chart';
import Knob from 'primevue/knob';
import { computed } from 'vue';
import { useDark } from "@vueuse/core";

const props = defineProps({
    data: {
        type: Object,
        default: () => ({ overallAttendanceRate: 0, breakdown: [] })
    }
});

const { t } = useI18n();
const isDark = useDark();

const overallRate = computed(() => Math.round(props.data?.overallAttendanceRate || 0));

const chartData = computed(() => {
    const labels = props.data?.breakdown?.map(d => d.attendanceType) || [];
    const data = props.data?.breakdown?.map(d => d.percentage) || [];

    return {
        labels: labels,
        datasets: [
            {
                data: data,
                backgroundColor: ['#22c55e', '#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6'],
                hoverBackgroundColor: ['#16a34a', '#dc2626', '#d97706', '#2563eb', '#7c3aed']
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
                position: 'right'
            }
        }
    };
});
</script>
