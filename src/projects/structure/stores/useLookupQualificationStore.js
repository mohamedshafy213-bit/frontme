import { defineStore } from "pinia";

export const useLookupQualificationStore = defineStore("lookupQualification", {
    state: () => ({
        lookupQualifications: [],
        loading: false,
    }),
    actions: {
        async getLookupQualifications() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/LookupQualification", {
                    params: {
                        universityId: 2
                    }
                });
                this.lookupQualifications = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching qualifications:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getLookupQualification(id) {
            try {
                const response = await apiGet(`/sis_api/LookupQualification/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching qualification:", error);
                throw error;
            }
        },
        async createLookupQualification(qualification) {
            try {
                const response = await apiPost("/sis_api/LookupQualification", qualification);
                await this.getLookupQualifications();
                return response.data;
            } catch (error) {
                console.error("Error creating qualification:", error);
                throw error;
            }
        },
        async updateLookupQualification(qualification) {
            try {
                const response = await apiPut("/sis_api/LookupQualification", qualification);
                await this.getLookupQualifications();
                return response.data;
            } catch (error) {
                console.error("Error updating qualification:", error);
                throw error;
            }
        },
        async deleteLookupQualification(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/LookupQualification/${id}`);
                await this.getLookupQualifications();
                return response.data;
            } catch (error) {
                console.error("Error deleting qualification:", error);
                throw error;
            }
        },
    },
});
