import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

export const useBatchStore = defineStore("batch", {
    state: () => ({
        batches: [],
        loading: false,
    }),
    actions: {
        async getBatches() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/LookupBatch");
                this.batches = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching batches:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getBatch(id) {
            try {
                const response = await apiGet(`/sis_api/LookupBatch/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching batch:", error);
                throw error;
            }
        },
        async createBatch(batch) {
            try {
                const response = await apiPost("/sis_api/LookupBatch", batch);
                await this.getBatches();
                return response.data;
            } catch (error) {
                console.error("Error creating batch:", error);
                throw error;
            }
        },
        async updateBatch(batch) {
            try {
                const response = await apiPut("/sis_api/LookupBatch", batch);
                await this.getBatches();
                return response.data;
            } catch (error) {
                console.error("Error updating batch:", error);
                throw error;
            }
        },
        async deleteBatch(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/LookupBatch/${id}?softDelete=${softDelete}`);
                await this.getBatches();
                return response.data;
            } catch (error) {
                console.error("Error deleting batch:", error);
                throw error;
            }
        },
    },
});
