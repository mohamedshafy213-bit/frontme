import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

const BASE_URL = import.meta.env.VITE_ROOT_URL + "hrcycles_api" + "hrcycles_api";

export const usehrGroupItemsStore = defineStore("hrGroupItemsStore", {
    state: () => ({
        groupItemsGrid: [],
        hrKfaiaGroupItemsAdd: [],
    }),
    actions: {
        async getGroupItems(Id) {
            try {
                const response = await apiGet(`${BASE_URL}/HrKfaiaItemsClass/GetGroupItems/${Id}`);
                this.hrKfaiaGroupItemsAdd = response.data;
             
            } catch (error) {
                console.error("Error in SubCatagories action:", error);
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
        async getGroupItemsGrid(agazaId) {
            try {
                const response = await apiGet(`${BASE_URL}/HrKfaiaItemsClass/GetGroupItemsForGrid/${agazaId}`);
                
                this.groupItemsGrid = response.data;
                this.groupItemsGrid.forEach((item) => {
                    item.CHECKED_ITEM = item.CHECKED_ITEM == 1 ? true : false;
                });
            } catch (error) {
                console.error("Error getting Category :", error);
                throw error;
            }
        },

        async editRowItemGroup(payload) {
            try {
                await apiPost(`${BASE_URL}/HrKfaiaItemsClass/EditRowItemGroup`, payload);   
            } catch (error) {
                console.error("Error getting :", error);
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
    },
});
