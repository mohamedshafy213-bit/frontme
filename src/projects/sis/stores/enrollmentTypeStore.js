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
                const response = await apiGet("/sis_api/LookupEnrollmentCode");
                this.enrollmentTypes = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching enrollment types:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async createEnrollmentType(enrollmentType) {
            try {
                const response = await apiPost("/sis_api/LookupEnrollmentCode", enrollmentType);
                await this.getEnrollmentTypes();
                return response.data;
            } catch (error) {
                console.error("Error creating enrollment type:", error);
                throw error;
            }
        },
        async updateEnrollmentType(enrollmentType) {
            try {
                const response = await apiPut("/sis_api/LookupEnrollmentCode", enrollmentType);
                await this.getEnrollmentTypes();
                return response.data;
            } catch (error) {
                console.error("Error updating enrollment type:", error);
                throw error;
            }
        },
        async deleteEnrollmentType(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/LookupEnrollmentCode/${id}`);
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

