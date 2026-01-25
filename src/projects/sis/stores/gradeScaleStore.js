import { defineStore } from "pinia";

export const useGradeScaleStore = defineStore("gradeScale", {
    state: () => ({
        gradeScales: [],
        universities: [],
        academicYears: [],
        loading: false,
    }),
    actions: {
        async getGradeScales() {
            this.loading = true;
            try {
                const response = await apiGet("/GradeScale");
                this.gradeScales = response.data.data || response.data || [];
            } catch (error) {
                console.error("Error fetching grade scales:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getGradeScale(id) {
            try {
                const response = await apiGet(`/GradeScale/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching grade scale:", error);
                throw error;
            }
        },
        async createGradeScale(gradeScale) {
            try {
                const response = await apiPost("/GradeScale", gradeScale);
                await this.getGradeScales();
                return response.data;
            } catch (error) {
                console.error("Error creating grade scale:", error);
                throw error;
            }
        },
        async updateGradeScale(gradeScale) {
            try {
                const response = await apiPut("/GradeScale", gradeScale);
                await this.getGradeScales();
                return response.data;
            } catch (error) {
                console.error("Error updating grade scale:", error);
                throw error;
            }
        },
        async deleteGradeScale(id, softDelete = true) {
            try {
                const response = await apiDelete(`/GradeScale/${id}?softDelete=${softDelete}`);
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
                const response = await apiGet(`/GradeScaleItem/ByGradeScale/${gradeScaleId}`);
                return response.data.data || response.data || [];
            } catch (error) {
                console.error("Error fetching grade scale items:", error);
                throw error;
            }
        },
        async createGradeScaleItem(gradeScaleItem) {
            try {
                const response = await apiPost("/GradeScaleItem", gradeScaleItem);
                return response.data;
            } catch (error) {
                console.error("Error creating grade scale item:", error);
                throw error;
            }
        },
        async updateGradeScaleItem(gradeScaleItem) {
            try {
                const response = await apiPut("/GradeScaleItem", gradeScaleItem);
                return response.data;
            } catch (error) {
                console.error("Error updating grade scale item:", error);
                throw error;
            }
        },
        async deleteGradeScaleItem(id, softDelete = true) {
            try {
                const response = await apiDelete(`/GradeScaleItem/${id}?softDelete=${softDelete}`);
                return response.data;
            } catch (error) {
                console.error("Error deleting grade scale item:", error);
                throw error;
            }
        },
        // Fetch dropdown data
        async getUniversities() {
            try {
                const response = await apiGet("/University");
                this.universities = response.data.data || response.data || [];
            } catch (error) {
                console.error("Error fetching universities:", error);
            }
        },
        async getAcademicYears() {
            try {
                const response = await apiGet("/AcadmicYear");
                this.academicYears = response.data.data || response.data || [];
            } catch (error) {
                console.error("Error fetching academic years:", error);
            }
        },
        async fetchDropdownData() {
            await Promise.all([
                this.getUniversities(),
                this.getAcademicYears(),
            ]);
        },
    },
});
