import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

export const useCycleCategoryStore = defineStore("cycleCategory", {
    state: () => ({
        cycleCategories: [],
        courses: [],
        loading: false,
        coursesLoading: false,
    }),
    actions: {
        async getCycleCategories() {
            this.loading = true;
            try {
                const response = await apiGet("hrcycles_api/hrcycles_api/CycleCategory");
                this.cycleCategories = response.data.listOfObjects || response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching cycle categories:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getCycleCategory(id) {
            try {
                const response = await apiGet(`hrcycles_api/hrcycles_api/CycleCategory/${id}`);
                return response.data.singleObject || response.data;
            } catch (error) {
                console.error("Error fetching cycle category:", error);
                throw error;
            }
        },
        async createCycleCategory(cycleCategory) {
            try {
                const response = await apiPost("hrcycles_api/hrcycles_api/CycleCategory/AddCycleCategory", cycleCategory);
                await this.getCycleCategories();
                return response.data;
            } catch (error) {
                console.error("Error creating cycle category:", error);
                throw error;
            }
        },
        async updateCycleCategory(cycleCategory) {
            try {
                const response = await apiPut("hrcycles_api/hrcycles_api/CycleCategory/UpdateCycleCategory", cycleCategory);
                await this.getCycleCategories();
                return response.data;
            } catch (error) {
                console.error("Error updating cycle category:", error);
                throw error;
            }
        },
        async deleteCycleCategory(id) {
            try {
                const response = await apiDelete(`hrcycles_api/hrcycles_api/CycleCategory/DeleteCycleCategory/${id}`);
                await this.getCycleCategories();
                return response.data;
            } catch (error) {
                console.error("Error deleting cycle category:", error);
                throw error;
            }
        },
        async getCourses() {
            this.coursesLoading = true;
            try {
                const response = await apiPost("sis_api/Course/ByTypeFlags", {
                    isAttendance: true,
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

