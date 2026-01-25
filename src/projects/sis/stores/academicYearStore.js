import { defineStore } from "pinia";

export const useAcademicYearStore = defineStore("academicYear", {
    state: () => ({
        academicYears: [],
        universities: [],
        loading: false,
    }),
    actions: {
        async getAcademicYears() {
            this.loading = true;
            try {
                const response = await apiGet("/AcadmicYear");
                this.academicYears = response.data.data || response.data || [];
            } catch (error) {
                console.error("Error fetching academic years:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getAcademicYear(id) {
            try {
                const response = await apiGet(`/AcadmicYear/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching academic year:", error);
                throw error;
            }
        },
        async createAcademicYear(academicYear) {
            try {
                const response = await apiPost("/AcadmicYear", academicYear);
                await this.getAcademicYears();
                return response.data;
            } catch (error) {
                console.error("Error creating academic year:", error);
                throw error;
            }
        },
        async updateAcademicYear(academicYear) {
            try {
                const response = await apiPut("/AcadmicYear", academicYear);
                await this.getAcademicYears();
                return response.data;
            } catch (error) {
                console.error("Error updating academic year:", error);
                throw error;
            }
        },
        async deleteAcademicYear(id, softDelete = true) {
            try {
                const response = await apiDelete(`/AcadmicYear/${id}?softDelete=${softDelete}`);
                await this.getAcademicYears();
                return response.data;
            } catch (error) {
                console.error("Error deleting academic year:", error);
                throw error;
            }
        },
        // Academic Calendar CRUD operations
        async getAcademicCalendar(academicYearId) {
            try {
                const response = await apiGet(`/AcademicCalendar/ByAcademicYear/${academicYearId}`);
                return response.data.data || response.data || null;
            } catch (error) {
                console.error("Error fetching academic calendar:", error);
                throw error;
            }
        },
        async createAcademicCalendar(calendar) {
            try {
                const response = await apiPost("/AcademicCalendar", calendar);
                return response.data;
            } catch (error) {
                console.error("Error creating academic calendar:", error);
                throw error;
            }
        },
        async updateAcademicCalendar(calendar) {
            try {
                const response = await apiPut("/AcademicCalendar", calendar);
                return response.data;
            } catch (error) {
                console.error("Error updating academic calendar:", error);
                throw error;
            }
        },
        async deleteAcademicCalendar(id, softDelete = true) {
            try {
                const response = await apiDelete(`/AcademicCalendar/${id}?softDelete=${softDelete}`);
                return response.data;
            } catch (error) {
                console.error("Error deleting academic calendar:", error);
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
    },
});
