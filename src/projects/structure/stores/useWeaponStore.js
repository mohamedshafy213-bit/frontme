import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

export const useWeaponStore = defineStore("weapon", {
    state: () => ({
        weapons: [],
        loading: false,
    }),
    actions: {
        async getWeapons() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/LookupWeapon");
                this.weapons = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching weapons:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getWeapon(id) {
            try {
                const response = await apiGet(`/sis_api/LookupWeapon/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching weapon:", error);
                throw error;
            }
        },
        async createWeapon(weapon) {
            try {
                const response = await apiPost("/sis_api/LookupWeapon", weapon);
                await this.getWeapons();
                return response.data;
            } catch (error) {
                console.error("Error creating weapon:", error);
                throw error;
            }
        },
        async updateWeapon(weapon) {
            try {
                const response = await apiPut("/sis_api/LookupWeapon", weapon);
                await this.getWeapons();
                return response.data;
            } catch (error) {
                console.error("Error updating weapon:", error);
                throw error;
            }
        },
        async deleteWeapon(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/LookupWeapon/${id}?softDelete=${softDelete}`);
                await this.getWeapons();
                return response.data;
            } catch (error) {
                console.error("Error deleting weapon:", error);
                throw error;
            }
        },
    },
});
