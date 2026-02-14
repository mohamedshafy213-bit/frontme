<template>
    <div
        class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
        <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{
                t("sis.adminDashboard.charts.levelPerformance") }}</h3>
            <Select v-model="selectedSemester" :options="academicLevelStore.semesters" optionLabel="title"
                @change="getLevelPerformance" placeholder="Select Semester" class="w-full md:w-56"
                :loading="academicLevelStore.semestersLoading" />
        </div>
        <div class="relative h-80 w-full" v-if="!adminDashboardStore.loading.levelPerformance">
            <Chart type="bar" :data="chartData" :options="chartOptions" class="h-full w-full" />
        </div>
        <div v-else class="flex items-center justify-center h-80">
            <i class="pi pi-spin pi-spinner text-4xl text-surface-500"></i>
        </div>
    </div>
</template>

<script setup>
import Chart from 'primevue/chart';
import { computed, ref, onMounted, watch } from 'vue';
import { useDark } from "@vueuse/core";
import { useAcademicLevelStore } from "../../../stores/academicLevelStore";
import { useAdminDashboardStore } from '../../../stores/useAdminDashboardStore';

const props = defineProps({
    data: {
        type: Array,
        default: () => []
    }
});

const { t } = useI18n();
const isDark = useDark();
const academicLevelStore = useAcademicLevelStore();
const adminDashboardStore = useAdminDashboardStore();
const selectedSemester = ref(null);

onMounted(async () => {
    if (academicLevelStore.semesters.length === 0) {
        await academicLevelStore.getSemesters().then(() => {
            selectedSemester.value = academicLevelStore.semesters[0];
        });
    } else if (academicLevelStore.semesters.length > 0) {
        selectedSemester.value = academicLevelStore.semesters[0];
    }
    getLevelPerformance();
});



const getLevelPerformance = () => {
    adminDashboardStore.fetchLevelPerformance({ semesterId: selectedSemester.value.id });
}
const chartData = computed(() => {
    return {
        labels: props.data.map(d => d.levelName),
        datasets: [
            {
                label: t('sis.adminDashboard.stats.averageGpa'),
                data: props.data.map(d => d.averageGpa),
                backgroundColor: '#10b981',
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
