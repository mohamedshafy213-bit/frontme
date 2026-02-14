import { defineStore } from "pinia";
import { apiGet } from "@/utilities/fetchApi.js";

export const useAuditDashboardStore = defineStore("auditDashboard", {
    state: () => ({
        activityHeatmap: [],
        integrityAlerts: { alerts: [] },
        auditActivity: [],
        userActivity: {
            activities: [], // Guide says "UserActivityDto" inside but paginated response usually has a list
            // Re-checking guide: 3.4 Response Data Structure
            // interface UserActivityDto { ... }
            // interface UserActivityResponseDto { activities: UserActivityDto[]; meta: PaginationMetaDto; }
            // So it should be an object with activities and meta
            meta: {
                currentPage: 1,
                pageSize: 20,
                totalCount: 0,
                totalPages: 0
            }
        },
        loading: {
            activityHeatmap: false,
            integrityAlerts: false,
            auditActivity: false,
            userActivity: false,
        },
    }),
    actions: {
        async fetchActivityHeatmap(params = {}) {
            this.loading.activityHeatmap = true;
            try {
                const response = await apiGet("/AuditDashboard/ActivityHeatmap", params);
                if (response.isDone && response.singleObject) {
                    this.activityHeatmap = response.singleObject;
                }
            } finally {
                this.loading.activityHeatmap = false;
            }
        },
        async fetchIntegrityAlerts(params = {}) {
            this.loading.integrityAlerts = true;
            try {
                const response = await apiGet("/AuditDashboard/IntegrityAlerts", params);
                if (response.isDone && response.singleObject) {
                    this.integrityAlerts = response.singleObject;
                }
            } finally {
                this.loading.integrityAlerts = false;
            }
        },
        async fetchAuditActivity(params = {}) {
            this.loading.auditActivity = true;
            try {
                const response = await apiGet("/AuditDashboard/AuditActivity", params);
                if (response.isDone && response.singleObject) {
                    this.auditActivity = response.singleObject;
                }
            } finally {
                this.loading.auditActivity = false;
            }
        },
        async fetchUserActivity(params = {}) {
            this.loading.userActivity = true;
            try {
                const response = await apiGet("/AuditDashboard/UserActivity", params);
                if (response.isDone && response.singleObject) {
                    this.userActivity = response.singleObject;
                }
            } finally {
                this.loading.userActivity = false;
            }
        }
    },
});
