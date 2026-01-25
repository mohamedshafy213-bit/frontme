import { defineStore } from "pinia";

export const useRoomStore = defineStore("room", {
    state: () => ({
        rooms: [],
        universities: [],
        loading: false,
        // Room type enum options (0-5)
        roomTypes: [
            { id: 0, name: "Lecture Hall", nameAr: "قاعة محاضرات" },
            { id: 1, name: "Lab", nameAr: "معمل" },
            { id: 2, name: "Office", nameAr: "مكتب" },
            { id: 3, name: "Meeting Room", nameAr: "غرفة اجتماعات" },
            { id: 4, name: "Library", nameAr: "مكتبة" },
            { id: 5, name: "Other", nameAr: "أخرى" },
        ],
    }),
    actions: {
        async getRooms() {
            this.loading = true;
            try {
                const response = await apiGet("/Room");
                this.rooms = response.data.data || response.data || [];
            } catch (error) {
                console.error("Error fetching rooms:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getRoom(id) {
            try {
                const response = await apiGet(`/Room/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching room:", error);
                throw error;
            }
        },
        async createRoom(room) {
            try {
                const response = await apiPost("/Room", room);
                await this.getRooms();
                return response.data;
            } catch (error) {
                console.error("Error creating room:", error);
                throw error;
            }
        },
        async updateRoom(room) {
            try {
                const response = await apiPut("/Room", room);
                await this.getRooms();
                return response.data;
            } catch (error) {
                console.error("Error updating room:", error);
                throw error;
            }
        },
        async deleteRoom(id, softDelete = true) {
            try {
                const response = await apiDelete(`/Room/${id}?softDelete=${softDelete}`);
                await this.getRooms();
                return response.data;
            } catch (error) {
                console.error("Error deleting room:", error);
                throw error;
            }
        },
        // Fetch dropdown data
        async getUniversities() {
            try {
                const response = await apiGet("/University");
                this.universities = response.data.data || response.data || [];
            } catch (error) {
                console.error("Error fetching universities:", error);
            }
        },
        getRoomTypeName(roomType, locale = 'en') {
            const type = this.roomTypes.find(t => t.id === roomType);
            return type ? (locale === 'ar' ? type.nameAr : type.name) : '';
        },
    },
});
