<template>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <!-- Total Active Students -->
        <div
            class="bg-white dark:bg-surface-900 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700 hover:shadow-md transition-shadow">
            <div class="flex items-center justify-between mb-4">
                <div
                    class="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-500">
                    <GraduationCap class="w-6 h-6" />
                </div>
                <div v-if="kpis?.percentChangeFromLastSemester" class="flex items-center gap-1 text-sm font-medium"
                    :class="kpis.percentChangeFromLastSemester >= 0 ? 'text-green-500' : 'text-red-500'">
                    <ArrowUp v-if="kpis.percentChangeFromLastSemester >= 0" class="w-4 h-4" />
                    <ArrowDown v-else class="w-4 h-4" />
                    {{ Math.abs(kpis.percentChangeFromLastSemester) }}%
                </div>
            </div>
            <div>
                <span class="text-3xl font-bold text-surface-900 dark:text-surface-0 block mb-1">
                    {{ formatNumber(kpis?.totalActiveStudents || 0) }}
                </span>
                <span class="text-surface-500 dark:text-surface-400 text-sm font-medium">
                    {{ t("sis.adminDashboard.stats.totalStudents") }}
                </span>
            </div>
        </div>

        <!-- Total Staff -->
        <div
            class="bg-white dark:bg-surface-900 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700 hover:shadow-md transition-shadow">
            <div class="flex items-center justify-between mb-4">
                <div
                    class="w-12 h-12 rounded-full bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-orange-500">
                    <Users class="w-6 h-6" />
                </div>
            </div>
            <div>
                <span class="text-3xl font-bold text-surface-900 dark:text-surface-0 block mb-1">
                    {{ formatNumber(kpis?.totalStaff || 0) }}
                </span>
                <span class="text-surface-500 dark:text-surface-400 text-sm font-medium">
                    {{ t("sis.adminDashboard.stats.totalStaff") }}
                </span>
            </div>
        </div>

        <!-- Total Instructors -->
        <div
            class="bg-white dark:bg-surface-900 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700 hover:shadow-md transition-shadow">
            <div class="flex items-center justify-between mb-4">
                <div
                    class="w-12 h-12 rounded-full bg-cyan-50 dark:bg-cyan-900/20 flex items-center justify-center text-cyan-500">
                    <UserCheck class="w-6 h-6" />
                </div>
            </div>
            <div>
                <span class="text-3xl font-bold text-surface-900 dark:text-surface-0 block mb-1">
                    {{ formatNumber(kpis?.totalInstructors || 0) }}
                </span>
                <span class="text-surface-500 dark:text-surface-400 text-sm font-medium">
                    {{ t("sis.adminDashboard.stats.totalInstructors") }}
                </span>
            </div>
        </div>

        <!-- Average GPA -->
        <!-- <div
            class="bg-white dark:bg-surface-900 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700 hover:shadow-md transition-shadow">
            <div class="flex items-center justify-between mb-4">
                <div
                    class="w-12 h-12 rounded-full bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center text-purple-500">
                    <Award class="w-6 h-6" />
                </div>
            </div>
            <div>
                <span class="text-3xl font-bold text-surface-900 dark:text-surface-0 block mb-1">
                    {{ kpis?.averageGpa?.toFixed(2) || '0.00' }}
                </span>
                <span class="text-surface-500 dark:text-surface-400 text-sm font-medium">
                    {{ t("sis.adminDashboard.stats.averageGpa") }}
                </span>
            </div>
        </div> -->

        <!-- Current Enrollments -->
        <div
            class="bg-white dark:bg-surface-900 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700 hover:shadow-md transition-shadow">
            <div class="flex items-center justify-between mb-4">
                <div
                    class="w-12 h-12 rounded-full bg-green-50 dark:bg-green-900/20 flex items-center justify-center text-green-500">
                    <BookOpen class="w-6 h-6" />
                </div>
            </div>
            <div>
                <span class="text-3xl font-bold text-surface-900 dark:text-surface-0 block mb-1">
                    {{ formatNumber(kpis?.currentSemesterEnrollments || 0) }}
                </span>
                <span class="text-surface-500 dark:text-surface-400 text-sm font-medium">
                    {{ t("sis.adminDashboard.stats.currentEnrollments") }}
                </span>
            </div>
        </div>

        <!-- Discipline Incidents -->
        <!-- <div
            class="bg-white dark:bg-surface-900 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700 hover:shadow-md transition-shadow">
            <div class="flex items-center justify-between mb-4">
                <div
                    class="w-12 h-12 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-red-500">
                    <AlertTriangle class="w-6 h-6" />
                </div>
            </div>
            <div>
                <span class="text-3xl font-bold text-surface-900 dark:text-surface-0 block mb-1">
                    {{ formatNumber(kpis?.activeDisciplineIncidents || 0) }}
                </span>
                <span class="text-surface-500 dark:text-surface-400 text-sm font-medium">
                    {{ t("sis.adminDashboard.stats.disciplineIncidents") }}
                </span>
            </div>
        </div> -->
    </div>
</template>

<script setup>
import { formatNumber } from "@/utilities/functions";

const props = defineProps({
    kpis: {
        type: Object,
        default: () => ({})
    }
});

const { t } = useI18n();
</script>
