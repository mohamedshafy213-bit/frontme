import { defineStore } from "pinia";

export const useDegreeDivisionStore = defineStore("degreeDivision", {
    state: () => ({
        degreeDivisions: [],
        loading: false,
    }),
    actions: {
        async getDegreeDivisions() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/LookupCourseDegreeDevision");
                this.degreeDivisions = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching degree divisions:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async createDegreeDivision(degreeDivision) {
            try {
                const response = await apiPost("/sis_api/LookupCourseDegreeDevision", degreeDivision);
                await this.getDegreeDivisions();
                return response.data;
            } catch (error) {
                console.error("Error creating degree division:", error);
                throw error;
            }
        },
        async updateDegreeDivision(degreeDivision) {
            try {
                const response = await apiPut("/sis_api/LookupCourseDegreeDevision", degreeDivision);
                await this.getDegreeDivisions();
                return response.data;
            } catch (error) {
                console.error("Error updating degree division:", error);
                throw error;
            }
        },
        async deleteDegreeDivision(id) {
            try {
                const response = await apiDelete(`/sis_api/LookupCourseDegreeDevision/${id}`);
                await this.getDegreeDivisions();
                return response.data;
            } catch (error) {
                console.error("Error deleting degree division:", error);
                throw error;
            }
        },
    },
});

