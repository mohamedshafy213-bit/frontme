import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

export const useReligionStore = defineStore("religion", {
    state: () => ({
        religions: [],
        loading: false,
    }),
    actions: {
        async getReligions() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/LookupReligion");
                this.religions = response.data.objects || response.data || [];
                this.religions = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching religions:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getReligion(id) {
            try {
                const response = await apiGet(`/sis_api/LookupReligion/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching religion:", error);
                throw error;
            }
        },
        async createReligion(religion) {
            try {
                const response = await apiPost("/sis_api/LookupReligion", religion);
                await this.getReligions();
                return response.data;
            } catch (error) {
                console.error("Error creating religion:", error);
                throw error;
            }
        },
        async updateReligion(religion) {
            try {
                const response = await apiPut("/sis_api/LookupReligion", religion);
                await this.getReligions();
                return response.data;
            } catch (error) {
                console.error("Error updating religion:", error);
                throw error;
            }
        },
        async deleteReligion(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/LookupReligion/${id}?softDelete=${softDelete}`);
                await this.getReligions();
                return response.data;
            } catch (error) {
                console.error("Error deleting religion:", error);
                throw error;
            }
        },
    },
});
