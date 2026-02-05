import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

export const useDistrictStore = defineStore("district", {
    state: () => ({
        districts: [],
        loading: false,
    }),
    actions: {
        async getDistrictsByGovernate(governateId) {
            if (!governateId) {
                this.districts = [];
                return;
            }
            this.loading = true;
            try {
                const response = await apiGet(`/sis_api/LookupDistrict/ByGovernate/${governateId}`);
                this.districts = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching districts:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async createDistrict(district) {
            try {
                const response = await apiPost("/sis_api/LookupDistrict", district);
                // Refresh list if governateId is present
                if (district.governateId) {
                    await this.getDistrictsByGovernate(district.governateId);
                }
                return response.data;
            } catch (error) {
                console.error("Error creating district:", error);
                throw error;
            }
        },
        async updateDistrict(district) {
            try {
                const response = await apiPut("/sis_api/LookupDistrict", district);
                 // Refresh list if governateId is present
                 if (district.governateId) {
                    await this.getDistrictsByGovernate(district.governateId);
                }
                return response.data;
            } catch (error) {
                console.error("Error updating district:", error);
                throw error;
            }
        },
        async deleteDistrict(id, governateId, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/LookupDistrict/${id}?softDelete=${softDelete}`);
                 if (governateId) {
                    await this.getDistrictsByGovernate(governateId);
                }
                return response.data;
            } catch (error) {
                console.error("Error deleting district:", error);
                throw error;
            }
        },
    },
});
