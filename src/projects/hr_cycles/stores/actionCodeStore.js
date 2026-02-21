import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

export const useActionCodeStore = defineStore("actionCode", {
    state: () => ({
        actionCodes: [],
        courses: [],
        loading: false,
        coursesLoading: false,
    }),
    actions: {
        async getActionCodes() {
            this.loading = true;
            try {
                const response = await apiGet("hrcycles_api/hrcycles_api/ActionCode/GetActionCodes");
                this.actionCodes = response.data.listOfObjects || response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching action codes:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getActionCode(id) {
            try {
                const response = await apiGet(`hrcycles_api/hrcycles_api/ActionCode/GetActionCodeById/${id}`);
                return response.data.singleObject || response.data;
            } catch (error) {
                console.error("Error fetching action code:", error);
                throw error;
            }
        },
        async createActionCode(actionCode) {
            try {
                const response = await apiPost("hrcycles_api/hrcycles_api/ActionCode/AddActionCode", actionCode);
                await this.getActionCodes();
                return response.data;
            } catch (error) {
                console.error("Error creating action code:", error);
                throw error;
            }
        },
        async updateActionCode(actionCode) {
            try {
                const response = await apiPut("hrcycles_api/hrcycles_api/ActionCode/UpdateActionCode", actionCode);
                await this.getActionCodes();
                return response.data;
            } catch (error) {
                console.error("Error updating action code:", error);
                throw error;
            }
        },
        async deleteActionCode(id) {
            try {
                const response = await apiDelete(`hrcycles_api/hrcycles_api/ActionCode/DeleteActionCode/${id}`);
                await this.getActionCodes();
                return response.data;
            } catch (error) {
                console.error("Error deleting action code:", error);
                throw error;
            }
        },
        async getCourses() {
            this.coursesLoading = true;
            try {
                const response = await apiPost("sis_api/Course/ByTypeFlags", {
                    isDiscipline: true,
                });
                this.courses = response.data.listOfObjects || response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching courses:", error);
                this.courses = [];
                throw error;
            } finally {
                this.coursesLoading = false;
            }
        },
    },
});

