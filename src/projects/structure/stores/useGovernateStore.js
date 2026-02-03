import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

export const useGovernateStore = defineStore("governate", {
    state: () => ({
        governates: [],
        loading: false,
    }),
    actions: {
        async getGovernates() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/LookupGovernate");
                this.governates = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching governates:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async createGovernate(governate) {
            try {
                const response = await apiPost("/sis_api/LookupGovernate", governate);
                await this.getGovernates();
                return response.data;
            } catch (error) {
                console.error("Error creating governate:", error);
                throw error;
            }
        },
        async updateGovernate(governate) {
            try {
                const response = await apiPut("/sis_api/LookupGovernate", governate);
                await this.getGovernates();
                return response.data;
            } catch (error) {
                console.error("Error updating governate:", error);
                throw error;
            }
        },
        async deleteGovernate(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/LookupGovernate/${id}?softDelete=${softDelete}`);
                await this.getGovernates();
                return response.data;
            } catch (error) {
                console.error("Error deleting governate:", error);
                throw error;
            }
        },
    },
});
