import { defineStore } from "pinia";

export const useRoomStore = defineStore("room", {
    state: () => ({
        rooms: [],
        loading: false,
    }),
    actions: {
        async getRooms() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/Hall");
                this.rooms = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching rooms:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getRoom(id) {
            try {
                const response = await apiGet(`/sis_api/Hall/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching room:", error);
                throw error;
            }
        },
        async createRoom(room) {
            try {
                const response = await apiPost("/sis_api/Hall", room);
                await this.getRooms();
                return response.data;
            } catch (error) {
                console.error("Error creating room:", error);
                throw error;
            }
        },
        async updateRoom(room) {
            try {
                const response = await apiPut("/sis_api/Hall", room);
                await this.getRooms();
                return response.data;
            } catch (error) {
                console.error("Error updating room:", error);
                throw error;
            }
        },
        async deleteRoom(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/Hall/${id}`);
                await this.getRooms();
                return response.data;
            } catch (error) {
                console.error("Error deleting room:", error);
                throw error;
            }
        },
    },
});
