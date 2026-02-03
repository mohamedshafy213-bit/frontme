import { defineStore } from "pinia";

export const useAcademicYearStore = defineStore("academicYear", {
    state: () => ({
        academicYears: [],
        loading: false,
        currentAcademicYear: null,
        academicCalendar: null,
    }),
    actions: {
        async getAcademicYears() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/AcademicYear");
                this.academicYears = response.data.objects || [];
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
        async getCurrentAcademicYear(universityId = 2) {
            try {
                const response = await apiGet(`/sis_api/AcademicYear/Current/${universityId}`);
                const academicYear = response.data.singleObject || response.data;
                this.currentAcademicYear = academicYear;
                return academicYear;
            } catch (error) {
                console.error("Error fetching current academic year:", error);
                throw error;
            }
        },
        async createAcademicYear(academicYear) {
            try {
                const response = await apiPost("/sis_api/AcademicYear", academicYear);
                await this.getAcademicYears();
                return response.data;
            } catch (error) {
                console.error("Error creating academic year:", error);
                throw error;
            }
        },
        async updateAcademicYear(academicYear) {
            try {
                const response = await apiPut("/sis_api/AcademicYear", academicYear);
                await this.getAcademicYears();
                return response.data;
            } catch (error) {
                console.error("Error updating academic year:", error);
                throw error;
            }
        },
        async deleteAcademicYear(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/AcademicYear/${id}`);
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
                const response = await apiGet(`/sis_api/AcademicCalendar/ByAcademicYear/${academicYearId}`);
                const calendar = response.data.singleObject;
                this.academicCalendar = calendar;
                return calendar;
            } catch (error) {
                console.error("Error fetching academic calendar:", error);
                throw error;
            }
        },
        async createAcademicCalendar(calendar) {
            try {
                const response = await apiPost("/sis_api/AcademicCalendar", calendar);
                return response.data;
            } catch (error) {
                console.error("Error creating academic calendar:", error);
                throw error;
            }
        },
        async updateAcademicCalendar(calendar) {
            try {
                const response = await apiPut("/sis_api/AcademicCalendar", calendar);
                return response.data;
            } catch (error) {
                console.error("Error updating academic calendar:", error);
                throw error;
            }
        },
        async deleteAcademicCalendar(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/AcademicCalendar/${id}?softDelete=${softDelete}`);
                return response.data;
            } catch (error) {
                console.error("Error deleting academic calendar:", error);
                throw error;
            }
        },
        // Academic Calendar Detail CRUD operations
        async createRecurringVacations(data) {
            try {
                const response = await apiPost("/sis_api/AcademicCalendarDetail/CreateRecurringVacations", data);
                return response.data;
            } catch (error) {
                console.error("Error creating recurring vacations:", error);
                throw error;
            }
        },
        async addCalendarDetail(detail) {
            try {
                const response = await apiPost("/sis_api/AcademicCalendarDetail", detail);
                return response.data;
            } catch (error) {
                console.error("Error adding calendar detail:", error);
                throw error;
            }
        },
        async deleteCalendarDetail(id) {
            try {
                const response = await apiDelete(`/sis_api/AcademicCalendarDetail/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error deleting calendar detail:", error);
                throw error;
            }
        },
    },
});
