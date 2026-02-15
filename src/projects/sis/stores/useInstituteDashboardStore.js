import { defineStore } from "pinia";
import { apiGet } from "@/utilities/fetchApi.js";

export const useInstituteDashboardStore = defineStore("instituteDashboard", {
    state: () => ({
        attendanceRate: null,
        incidentFunnel: [],
        atRiskStudents: {
            students: [],
            meta: {
                currentPage: 1,
                pageSize: 20,
                totalCount: 0,
                totalPages: 0
            }
        },
        topCourses: [],
        recentIncidents: {
            incidents: [],
            meta: {
                currentPage: 1,
                pageSize: 15,
                totalCount: 0,
                totalPages: 0
            }
        },
        loading: {
            attendanceRate: false,
            incidentFunnel: false,
            atRiskStudents: false,
            topCourses: false,
            recentIncidents: false,
        },
    }),
    actions: {
        async fetchAttendanceRate(params = {}) {
            this.loading.attendanceRate = true;
            try {
                const response = await apiGet("/InstituteDashboard/AttendanceRate", params);
                if (response.isDone && response.singleObject) {
                    this.attendanceRate = response.singleObject;
                }
            } finally {
                this.loading.attendanceRate = false;
            }
        },
        async fetchIncidentFunnel(params = {}) {
            this.loading.incidentFunnel = true;
            try {
                const response = await apiGet("/InstituteDashboard/IncidentFunnel", params);
                if (response.isDone && response.singleObject) {
                    this.incidentFunnel = response.singleObject;
                }
            } finally {
                this.loading.incidentFunnel = false;
            }
        },
        async fetchAtRiskStudents(params = {}) {
            this.loading.atRiskStudents = true;
            try {
                const response = await apiGet("/InstituteDashboard/AtRiskStudents", params);
                if (response.isDone && response.singleObject) {
                    this.atRiskStudents = response.singleObject;
                }
            } finally {
                this.loading.atRiskStudents = false;
            }
        },
        async fetchTopCourses(semesterId) {
            // Requires semesterId
            if (!semesterId) return;

            this.loading.topCourses = true;
            try {
                const response = await apiGet(`/InstituteDashboard/TopCourses?semesterId=${semesterId}`);
                if (response.isDone && response.singleObject) {
                    this.topCourses = response.singleObject;
                }
            } finally {
                this.loading.topCourses = false;
            }
        },
        async fetchRecentIncidents(params = {}) {
            this.loading.recentIncidents = true;
            try {
                const response = await apiGet("/InstituteDashboard/RecentIncidents", params);
                if (response.isDone && response.singleObject) {
                    this.recentIncidents = response.singleObject;
                }
            } finally {
                this.loading.recentIncidents = false;
            }
        }
    },
});
