import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

export const useNationalityStore = defineStore("nationality", {
    state: () => ({
        nationalities: [],
        loading: false,
    }),
    actions: {
        async getNationalities() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/LookupNationality");
                this.nationalities = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching nationalities:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getNationality(id) {
            try {
                const response = await apiGet(`/sis_api/LookupNationality/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching nationality:", error);
                throw error;
            }
        },
        async createNationality(nationality) {
            try {
                const response = await apiPost("/sis_api/LookupNationality", nationality);
                await this.getNationalities();
                return response.data;
            } catch (error) {
                console.error("Error creating nationality:", error);
                throw error;
            }
        },
        async updateNationality(nationality) {
            try {
                const response = await apiPut("/sis_api/LookupNationality", nationality);
                await this.getNationalities();
                return response.data;
            } catch (error) {
                console.error("Error updating nationality:", error);
                throw error;
            }
        },
        async deleteNationality(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/LookupNationality/${id}?softDelete=${softDelete}`);
                await this.getNationalities();
                return response.data;
            } catch (error) {
                console.error("Error deleting nationality:", error);
                throw error;
            }
        },
    },
});
