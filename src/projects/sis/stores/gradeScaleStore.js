import { defineStore } from "pinia";

export const useGradeScaleStore = defineStore("gradeScale", {
    state: () => ({
        gradeScales: [],
        academicYears: [],
        loading: false,
    }),
    actions: {
        async getGradeScales() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/GradeScale");
                this.gradeScales = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching grade scales:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getGradeScale(id) {
            try {
                const response = await apiGet(`/sis_api/GradeScale/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching grade scale:", error);
                throw error;
            }
        },
        async createGradeScale(gradeScale) {
            try {
                const response = await apiPost("/sis_api/GradeScale", gradeScale);
                await this.getGradeScales();
                return response.data;
            } catch (error) {
                console.error("Error creating grade scale:", error);
                throw error;
            }
        },
        async updateGradeScale(gradeScale) {
            try {
                const response = await apiPut("/sis_api/GradeScale", gradeScale);
                await this.getGradeScales();
                return response.data;
            } catch (error) {
                console.error("Error updating grade scale:", error);
                throw error;
            }
        },
        async deleteGradeScale(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/GradeScale/${id}`);
                await this.getGradeScales();
                return response.data;
            } catch (error) {
                console.error("Error deleting grade scale:", error);
                throw error;
            }
        },
        // GradeScaleItem CRUD operations
        async getGradeScaleItems(gradeScaleId) {
            try {
                const response = await apiGet(`/sis_api/GradeScaleItem/ByGradeScale/${gradeScaleId}`);
                return response.data.data || response.data || [];
            } catch (error) {
                console.error("Error fetching grade scale items:", error);
                throw error;
            }
        },
        async createGradeScaleItem(gradeScaleItem) {
            try {
                const response = await apiPost("/sis_api/GradeScaleItem", gradeScaleItem);
                return response.data;
            } catch (error) {
                console.error("Error creating grade scale item:", error);
                throw error;
            }
        },
        async updateGradeScaleItem(gradeScaleItem) {
            try {
                const response = await apiPut("/sis_api/GradeScaleItem", gradeScaleItem);
                return response.data;
            } catch (error) {
                console.error("Error updating grade scale item:", error);
                throw error;
            }
        },
        async deleteGradeScaleItem(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/GradeScaleItem/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error deleting grade scale item:", error);
                throw error;
            }
        },
        async getAcademicYears() {
            try {
                const response = await apiGet("/sis_api/AcademicYear");
                this.academicYears = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching academic years:", error);
            }
        },
        async fetchDropdownData() {
            await Promise.all([
                this.getAcademicYears(),
            ]);
        },
    },
});
