<template>
    <div
        class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{
                t("sis.instituteDashboard.charts.topCourses") }}</h3>
            <div class="flex items-center gap-2">
                <Select v-model="selectedSemester" :options="academicLevelStore.semesters" optionLabel="title"
                    placeholder="Select Semester" class="w-full md:w-56"
                    :loading="academicLevelStore.semestersLoading" />
            </div>
        </div>
        <div class="relative h-64 w-full">
            <Chart v-if="!isLoading" type="bar" :data="chartData" :options="chartOptions" class="h-full w-full" />
            <Skeleton v-else height="100%" width="100%" class="rounded-lg" />
        </div>
    </div>
</template>

<script setup>
import Chart from 'primevue/chart';
import { useDark } from "@vueuse/core";
import { computed, ref, watch, onMounted } from 'vue';
import { useInstituteDashboardStore } from '../../../stores/useInstituteDashboardStore';
import { useAcademicLevelStore } from '../../../stores/academicLevelStore';

const { t } = useI18n();
const isDark = useDark();
const store = useInstituteDashboardStore();
const academicLevelStore = useAcademicLevelStore();
const selectedSemester = ref(null);

const isLoading = computed(() => store.loading.topCourses || !selectedSemester.value);

const chartData = computed(() => {
    return {
        labels: store.topCourses.map(d => d.courseName),
        datasets: [
            {
                label: t('sis.instituteDashboard.charts.enrollmentCount'),
                data: store.topCourses.map(d => d.enrollmentCount),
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

watch(selectedSemester, (newSemester) => {
    if (newSemester) {
        store.fetchTopCourses(newSemester.id);
    }
});

onMounted(async () => {
    if (academicLevelStore.semesters.length === 0) {
        await academicLevelStore.getSemesters();
    }

    if (academicLevelStore.semesters.length > 0) {
        selectedSemester.value = academicLevelStore.semesters[0];
    }
});
</script>
