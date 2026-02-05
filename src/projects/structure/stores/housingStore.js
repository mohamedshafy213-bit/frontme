import { defineStore } from "pinia";

export const useBuildingStore = defineStore("building", {
    state: () => ({
        buildings: [],
       
        loading: false,
        
    }),
    actions: {
        async getBuildings() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/Building");
                this.buildings = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching buildings:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
       
        async createBuilding(building) {
            try {
                const response = await apiPost("/sis_api/Building", building);
                await this.getBuildings();
                return response.data;
            } catch (error) {
                console.error("Error creating building:", error);
                throw error;
            }
        },
        async updateBuilding(building) {
            try {
                const response = await apiPut("/sis_api/Building", building);
                await this.getBuildings();
                return response.data;
            } catch (error) {
                console.error("Error updating building:", error);
                throw error;
            }
        },
        async deleteBuilding(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/Building/${id}`);
                await this.getBuildings();
                return response.data;
            } catch (error) {
                console.error("Error deleting building:", error);
                throw error;
            }
        },
        // GradeScaleItem CRUD operations
        async getFloors(BuildingId) {
            try {
                const response = await apiGet(`/sis_api/Floor/GetByBuildingId/${BuildingId}`);
                return response.data.data || response.data || [];
            } catch (error) {
                console.error("Error fetching floors:", error);
                throw error;
            }
        },
        async createFloor(floor) {
            try {
                const response = await apiPost("/sis_api/Floor", floor);
                return response.data;
            } catch (error) {
                console.error("Error creating floor:", error);
                throw error;
            }
        },
        async updateFloor(floor) {
            try {
                const response = await apiPut("/sis_api/Floor", floor);
                return response.data;
            } catch (error) {
                console.error("Error updating floor:", error);
                throw error;
            }
        },
        async deleteFloor(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/Floor/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error deleting floor:", error);
                throw error;
            }
        },
        async getRooms(FloorId ) {
            try {
                const response = await apiGet(`/sis_api/Room/GetByFloorId/${FloorId}`);
                return response.data.data || response.data || [];
            } catch (error) {
                console.error("Error fetching rooms:", error);
                throw error;
            }
        },
          async createRoom(room) {
            try {
                const response = await apiPost("/sis_api/Room", room);
                return response.data;
            } catch (error) {
                console.error("Error creating room:", error);
                throw error;
            }
        },
        async updateRoom(room) {
            try {
                const response = await apiPut("/sis_api/Room", room);
                return response.data;
            } catch (error) {
                console.error("Error updating room:", error);
                throw error;
            }
        },
        async deleteRoom(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/Room/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error deleting room:", error);
                throw error;
            }
        },
        async fetchDropdownData() {
            await Promise.all([
                this.getRooms(),
            ]);
        },
    },
});
