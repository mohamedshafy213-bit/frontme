import { defineStore } from "pinia";
import api from "@/axios";

export const UseGroupsStore = defineStore("UseGroupsStore", {
    state: () => ({
        groupsData: [],
        filteredGroupsData: [],
        availableModulesWithGroup: [],
        modulesForLookups:[]
    }),
    getters: {
        getGroupsData() {
            return this.filteredGroupsData;
        },
        getAvailableModulesWithGroup() {
            return this.availableModulesWithGroup;
        },
        getModulesForLookups() {
            return this.modulesForLookups;
        }
    },
    actions: {
        async getGroups() {
            await apiGet("sec_api/SecGroup").then((response) => {
                this.groupsData = response.data.singleObject;
                this.filteredGroupsData = this.groupsData;
            });
        },
        async addGroup(data) {
            await apiPost("sec_api/SecGroup", data).then((response) => {
                this.getGroups();
            });
        },
        async updateGroup(data) {
            await apiPut("sec_api/SecGroup", data).then((response) => {
                this.getGroups();
            });
        },
        async deleteGroup(id) {
            await apiDelete(`sec_api/SecGroup/${id}`).then((response) => {
                this.getGroups();
            });
        },
        async AvailableModulesWithGroup(id) {
            let data = {};
            await apiGet(`sec_api/SecGroup/AvailableModulesWithGroup/${id}`).then((response) => {
                data = response.data.objects;
            });
            return data;
        },
        async GetModulesForLookups() {
            let data = {};
            await apiGet(`sec_api/SecGroup/GetModulesForLookups`).then((response) => {
                this.modulesForLookups = response.data.objects;
            });
           
        },
        search(text) {
            if (text === "") {
                this.filteredGroupsData = this.groupsData;
                return;
            } else {
                // Filter the groupsData based on the search text and groupsData is headers and rows so filter on rows and return 
                // the groupData as it was before
                const filteredRows = this.groupsData.rows.filter((row) => {
                    return row.groupName.toLowerCase().includes(text.toLowerCase());
                });
                this.filteredGroupsData = {
                    rows: filteredRows,
                    headers: this.groupsData.headers
                };
            }
        },
    },
});
