import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi.js";

export const useLookupCollegeStore = defineStore("lookupCollege", {
    state: () => ({
        lookupColleges: [],
        loading: false,
    }),
    actions: {
        async getLookupColleges() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/LookupCollege", {
                    params: {
                        universityId: 2
                    }
                });
                // Adjust this based on actual API response structure (e.g. response.data.objects or response.data)
                // Assuming simple array or object with list
                this.lookupColleges = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching lookup colleges:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getLookupCollege(id) {
            try {
                const response = await apiGet(`/sis_api/LookupCollege/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching lookup college:", error);
                throw error;
            }
        },
        async createLookupCollege(lookupCollege) {
            try {
                const response = await apiPost("/sis_api/LookupCollege", lookupCollege);
                await this.getLookupColleges();
                return response.data;
            } catch (error) {
                console.error("Error creating lookup college:", error);
                throw error;
            }
        },
        async updateLookupCollege(lookupCollege) {
            try {
                const response = await apiPut("/sis_api/LookupCollege", lookupCollege);
                await this.getLookupColleges();
                return response.data;
            } catch (error) {
                console.error("Error updating lookup college:", error);
                throw error;
            }
        },
        async deleteLookupCollege(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/LookupCollege/${id}?softDelete=${softDelete}`);
                await this.getLookupColleges();
                return response.data;
            } catch (error) {
                console.error("Error deleting lookup college:", error);
                throw error;
            }
        },
    },
});
