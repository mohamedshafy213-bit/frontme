import { defineStore } from "pinia";

export const useSisStore = defineStore("sis", {
    state: () => ({
        items: [],
        selectedItem: null,
        loading: false,
    }),
    actions: {
        async getItems() {
            this.loading = true;
            try {
                const response = await apiGet("/sis/items");
                this.items = response.data.data.items;
            } catch (error) {
                console.error("Error fetching items:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async createItem(item) {
            try {
                const data = { item };
                const response = await apiPost("/sis/items", data);
                await this.getItems();
                return response.data;
            } catch (error) {
                console.error("Error creating item:", error);
                throw error;
            }
        },
        async updateItem(id, item) {
            try {
                const data = { item };
                const response = await apiPut(`/sis/items/${id}`, data);
                await this.getItems();
                this.selectedItem = null;
                return response.data;
            } catch (error) {
                console.error("Error updating item:", error);
                throw error;
            }
        },
        async deleteItem(id) {
            try {
                const response = await apiDelete(`/sis/items/${id}`);
                await this.getItems();
                return response.data;
            } catch (error) {
                console.error("Error deleting item:", error);
                throw error;
            }
        },
    },
});

