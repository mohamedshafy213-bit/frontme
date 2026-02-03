import { defineStore } from "pinia";

export const useBloodTypeStore = defineStore("bloodType", {
    state: () => ({
        bloodTypes: [],
        loading: false,
    }),
    actions: {
        async getBloodTypes() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/BloodType");
                this.bloodTypes = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching blood types:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getBloodType(id) {
            try {
                const response = await apiGet(`/sis_api/BloodType/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching blood type:", error);
                throw error;
            }
        },
        async createBloodType(bloodType) {
            try {
                const response = await apiPost("/sis_api/BloodType", bloodType);
                await this.getBloodTypes();
                return response.data;
            } catch (error) {
                console.error("Error creating blood type:", error);
                throw error;
            }
        },
        async updateBloodType(bloodType) {
            try {
                const response = await apiPut("/sis_api/BloodType", bloodType);
                await this.getBloodTypes();
                return response.data;
            } catch (error) {
                console.error("Error updating blood type:", error);
                throw error;
            }
        },
        async deleteBloodType(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/BloodType/${id}`);
                await this.getBloodTypes();
                return response.data;
            } catch (error) {
                console.error("Error deleting blood type:", error);
                throw error;
            }
        },
    },
});
