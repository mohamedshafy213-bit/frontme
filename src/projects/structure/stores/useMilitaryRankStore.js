import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

export const useMilitaryRankStore = defineStore("militaryRank", {
    state: () => ({
        militaryRanks: [],
        loading: false,
    }),
    actions: {
        async getMilitaryRanks() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/LookupMilitaryRank");
                this.militaryRanks = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching military ranks:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getMilitaryRank(id) {
            try {
                const response = await apiGet(`/sis_api/LookupMilitaryRank/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching military rank:", error);
                throw error;
            }
        },
        async createMilitaryRank(militaryRank) {
            try {
                const response = await apiPost("/sis_api/LookupMilitaryRank", militaryRank);
                await this.getMilitaryRanks();
                return response.data;
            } catch (error) {
                console.error("Error creating military rank:", error);
                throw error;
            }
        },
        async updateMilitaryRank(militaryRank) {
            try {
                const response = await apiPut("/sis_api/LookupMilitaryRank", militaryRank);
                await this.getMilitaryRanks();
                return response.data;
            } catch (error) {
                console.error("Error updating military rank:", error);
                throw error;
            }
        },
        async deleteMilitaryRank(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/LookupMilitaryRank/${id}?softDelete=${softDelete}`);
                await this.getMilitaryRanks();
                return response.data;
            } catch (error) {
                console.error("Error deleting military rank:", error);
                throw error;
            }
        },
    },
});
