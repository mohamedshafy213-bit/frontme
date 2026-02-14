<template>
    <div class="space-y-6 p-4">
        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">
                    {{ t('sis.instituteDashboard.title') }}
                </h1>
                <p class="text-surface-500 dark:text-surface-400 text-sm">
                    {{ t('sis.instituteDashboard.subtitle') }}
                </p>
            </div>
            <!-- Global filters -->
        </div>

        <!-- Row 1: Attendance & Funnel -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AttendanceRateWidget :data="store.attendanceRate" v-if="!store.loading.attendanceRate" />
             <Skeleton height="20rem" class="rounded-xl w-full" v-else />

            <IncidentFunnelChart :data="store.incidentFunnel" v-if="!store.loading.incidentFunnel" />
             <Skeleton height="20rem" class="rounded-xl w-full" v-else />
        </div>

        <!-- Row 2: At-Risk Students -->
        <AtRiskStudentsTable 
            :students="store.atRiskStudents.students" 
            :totalRecords="store.atRiskStudents.meta.totalCount"
            :loading="store.loading.atRiskStudents"
            @page-change="onAtRiskPageChange"
        />

        <!-- Row 3: Top Courses & Recent Incidents -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TopCoursesChart :data="store.topCourses" v-if="!store.loading.topCourses" />
             <Skeleton height="20rem" class="rounded-xl w-full" v-else />

            <RecentIncidentsTimeline 
                :incidents="store.recentIncidents.incidents"
                :totalRecords="store.recentIncidents.meta.totalCount"
                :totalPages="store.recentIncidents.meta.totalPages"
                :currentPage="store.recentIncidents.meta.currentPage"
                :pageSize="store.recentIncidents.meta.pageSize"
                @page-change="onRecentIncidentsPageChange"
                v-if="!store.loading.recentIncidents"
            />
             <Skeleton height="20rem" class="rounded-xl w-full" v-else />
        </div>
    </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useInstituteDashboardStore } from '../../stores/useInstituteDashboardStore';
import AttendanceRateWidget from '../../components/dashboards/institute/AttendanceRateWidget.vue';
import IncidentFunnelChart from '../../components/dashboards/institute/IncidentFunnelChart.vue';
import AtRiskStudentsTable from '../../components/dashboards/institute/AtRiskStudentsTable.vue';
import TopCoursesChart from '../../components/dashboards/institute/TopCoursesChart.vue';
import RecentIncidentsTimeline from '../../components/dashboards/institute/RecentIncidentsTimeline.vue';

const { t } = useI18n();
const store = useInstituteDashboardStore();

const onAtRiskPageChange = (event) => {
    store.fetchAtRiskStudents(event);
};

const onRecentIncidentsPageChange = (event) => {
    store.fetchRecentIncidents(event);
};

onMounted(() => {
    store.fetchAttendanceRate();
    store.fetchIncidentFunnel();
    store.fetchAtRiskStudents({ page: 1, pageSize: 20 });
    // TODO: get current semester ID properly
    store.fetchTopCourses({ semesterId: 1 }); 
    store.fetchRecentIncidents({ page: 1, pageSize: 15 });
});
</script>
