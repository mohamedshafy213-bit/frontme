import { defineStore } from "pinia";
import { apiGet } from "@/utilities/fetchApi";

export const useMilitaryRankStore = defineStore("militaryRank", {
    state: () => ({
        militaryRanks: [],
        loading: false,
    }),
    getters: {
        getMilitaryRanks: (state) => state.militaryRanks,
    },
    actions: {
        async fetchMilitaryRanks() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/LookupMilitaryRank");
                if (response) {
                    this.militaryRanks = response.data.objects || [];
                }
            } catch (error) {
                console.error("Error fetching military ranks:", error);
            } finally {
                this.loading = false;
            }
        },
    },
});
