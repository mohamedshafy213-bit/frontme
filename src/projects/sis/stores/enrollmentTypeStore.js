import { defineStore } from "pinia";

export const useEnrollmentTypeStore = defineStore("enrollmentType", {
    state: () => ({
        enrollmentTypes: [],
        loading: false,
    }),
    actions: {
        async getEnrollmentTypes() {
            this.loading = true;
            try {
                const response = await apiGet("/EnrollmentType");
                this.enrollmentTypes = response.data.data || response.data || [];
            } catch (error) {
                console.error("Error fetching enrollment types:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getEnrollmentType(id) {
            try {
                const response = await apiGet(`/EnrollmentType/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching enrollment type:", error);
                throw error;
            }
        },
        async createEnrollmentType(enrollmentType) {
            try {
                const response = await apiPost("/EnrollmentType", enrollmentType);
                await this.getEnrollmentTypes();
                return response.data;
            } catch (error) {
                console.error("Error creating enrollment type:", error);
                throw error;
            }
        },
        async updateEnrollmentType(enrollmentType) {
            try {
                const response = await apiPut("/EnrollmentType", enrollmentType);
                await this.getEnrollmentTypes();
                return response.data;
            } catch (error) {
                console.error("Error updating enrollment type:", error);
                throw error;
            }
        },
        async deleteEnrollmentType(id, softDelete = true) {
            try {
                const response = await apiDelete(`/EnrollmentType/${id}?softDelete=${softDelete}`);
                await this.getEnrollmentTypes();
                return response.data;
            } catch (error) {
                console.error("Error deleting enrollment type:", error);
                throw error;
            }
        },
        getEnrollmentTypeName(enrollmentType, locale = 'en') {
            return locale === 'ar' ? enrollmentType.nameAr : enrollmentType.nameEn;
        },
    },
});

