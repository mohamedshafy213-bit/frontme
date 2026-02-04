import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

const BASE_URL = import.meta.env.VITE_ROOT_URL + "hrcycles_api" + "hrcycles_api";

export const useHrKfaiaItemStore = defineStore("hrKfaiaItemStore", {
    state: () => ({
        kfaiaItemsClasses: [],
        hrKfaiaClassItems: [],
        selectedKfaiaItemsClass: {},
        hrKfaiaGroupItemsAdd: [],
        hrKfaiaGroupItemsGrid: [],
        ConfigData: [],
        kfaiaEmpsToMgr: [],
        kfaiaOldDeg: [],
        degrees: [],
        isDegreesLoading: false,
    }),

    getters: {
        getAllDegrees: (state) => state.degrees,
        getDegreesCount: (state) => state.degrees.length,
        getDegreeById: (state) => (id) =>
            state.degrees.find((degree) => degree.id === id),
    },

    actions: {
        async getAllEmps() {
            try {
                const response = await apiGet(`${BASE_URL}/Employee/getallEmployees`);
                return response.data;
            } catch (error) {
                console.error("Error getting SubCatagory :", error);
                throw error;
            }
        },

        async getEmployeeReports(id) {
            try {
                const response = await apiPost(`${BASE_URL}/HR_KFAIA_EMP/GET_HR_KFAIA_EMP_REPORTS/${id}`, {}, false);
                return response.data;
            } catch (error) {
                console.error("Error getting SubCatagory :", error);
                throw error;
            }
        },

        setKfaiaItemsClass(kfaiaItemClass) {
            try {
                this.selectedKfaiaItemsClass = kfaiaItemClass;
            } catch (error) {
                console.error("Error creating kfaiaItemClass:", error);
                throw error;
            }
        },

        getKfaiaItemsClass() {
            try {
                return this.selectedKfaiaItemsClass;
            } catch (error) {
                console.error("Error creating kfaiaItemClass:", error);
                throw error;
            }
        },

        async getManagersByIds(evaluatorIds) {
            try {
                const response = await apiPost(`${BASE_URL}/HR_KFAIA_EMP/GET_MANAGERS_BY_IDS`, evaluatorIds, false);
                return response.data;
            } catch (error) {
                console.error("Error fetching managers:", error);
                throw error;
            }
        },

        async createHrItemsClass(payload) {
            try {
                const response = await apiPost(`${BASE_URL}/HrKfaiaItemsClass/AddHrKfaiaItemsClass`, payload);
                this.getkfaiaItemsClasses();
            } catch (error) {
                console.error("Error getting Band :", error);
                throw error;
            }
        },

        async createDegreeType(payload) {
            try {
                this.isDegreesLoading = true;
                const response = await apiPost(
                    `${BASE_URL}/HrKfaiaDegree/AddHrKfaiaDegree`,
                    payload
                );
                await this.getAllDegreesTypes();
                return response.data;
            } catch (error) {
                console.error("Error creating degree type:", error);
                throw error;
            } finally {
                this.isDegreesLoading = false;
            }
        },

        async deleteDegreeType(id) {
            try {
                this.isDegreesLoading = true;
                const response = await apiDelete(
                    `${BASE_URL}/HrKfaiaDegree/DeleteHrKfaiaDegree/${id}`
                );
                await this.getAllDegreesTypes();
                return response.data;
            } catch (error) {
                console.error("Error deleting user:", error);
                throw error;
            } finally {
                this.isDegreesLoading = false;
            }
        },

        async updateDegreeType(id, payload) {
            try {
                this.isDegreesLoading = true;
                const response = await apiPut(
                    `${BASE_URL}/HrKfaiaDegree/UpdateHrKfaiaDegree/${id}`,
                    payload
                );
                await this.getAllDegreesTypes();
                return response.data;
            } catch (error) {
                console.error("Error updating degree type:", error);
                throw error;
            } finally {
                this.isDegreesLoading = false;
            }
        },

        async getAllDegreesTypes() {
            try {
                this.isDegreesLoading = true;
                const response = await apiGet(`${BASE_URL}/HrKfaiaDegree/GetHrKfaiaDegrees`);
                this.degrees = response.data;
                return response.data;
            } catch (error) {
                console.error("Error getting degrees:", error);
                throw error;
            } finally {
                this.isDegreesLoading = false;
            }
        },

        async handleLevelsUpdated() {
            try {
                return await this.getAllDegreesTypes();
            } catch (error) {
                console.error("Error updating levels:", error);
                throw error;
            }
        },

        async getkfaiaItemsClasses() {
            try {
                const response = await apiGet(`${BASE_URL}/HrKfaiaItemsClass/GetAllHrKfaiaItemsClass`);
                this.kfaiaItemsClasses = response.data;
            } catch (error) {
                console.error("Error getting Category :", error);
                throw error;
            }
        },

        async deleteHrKfaiaItemsClass(hrKfaiaItemsClass) {
            try {
                const response = await apiDelete(`${BASE_URL}/HrKfaiaItemsClass/DeleteHrKfaiaItemsClass/${hrKfaiaItemsClass}`);
                this.getkfaiaItemsClasses();
                return response.data;
            } catch (error) {
                console.error("Error deleting user:", error);
                throw error;
            }
        },

        async updateHrKfaiaItemsClass(Id, payload) {
            try {
                const response = await apiPut(`${BASE_URL}/HrKfaiaItemsClass/UpdateHrKfaiaItemsClass/${Id}`, payload);
                this.getkfaiaItemsClasses();
            } catch (error) {
                console.error("Error in registerAdmin action:", error);
                throw error;
            }
        },

        async getGroupItems(Id) {
            try {
                const response = await apiGet(`${BASE_URL}/HrKfaiaItemsClass/GetGroupItems/${Id}`);
                this.hrKfaiaGroupItemsAdd = response.data;
            } catch (error) {
                console.error("Error in SubCatagories action:", error);
                throw error;
            }
        },

        async addGroupItems(payload) {
            try {
                await apiPost(`${BASE_URL}/HrKfaiaItemsClass/AddGroupItems?agazaGroupId=${payload.agazaGroupId}`, payload.groupItems);
            } catch (error) {
                console.error("Error getting :", error);
                throw error;
            }
        },

        async GetConfigStat(groupId) {
            try {
                const response = await apiGet(`${BASE_URL}/HrKfaiaConfig/GetConfigStat/${groupId}`);
                this.ConfigData = response.data;
            } catch (error) {
                console.error("Error getting config:", error);
                throw error;
            }
        },

        async createHrKfaiaConfig(payload) {
            try {
                const response = await apiPost(`${BASE_URL}/HrKfaiaConfig/AddHrKfaiaConfig`, payload);
                return response.data;
            } catch (error) {
                console.error("Error creating config:", error);
                throw error;
            }
        },
    },
});



