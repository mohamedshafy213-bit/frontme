import { defineStore } from "pinia";

export const UsePagesStore = defineStore("UsePagesStore", {
    state: () => ({
        SecPages: [],
        servicesForModule: [],
        secPage:[]
    }),
    getters: {
        getPagesData() {
            return this.SecPages;
        },
    },
    actions: {
        async getPages() {
            try {
                await apiGet("sec_api/SecPage").then((response) => {
                    this.SecPages = response.data.objects;
                });
            } catch (error) {
                console.error("Error fetching Pages:", error);
            }
        },
        async getPagesById(id) {debugger
            try {
                await apiGet(`sec_api/SecPage/${id}`).then((response) => {
                    this.secPage = response.data.singleObject;
                });
            } catch (error) {
                console.error("Error fetching Pages:", error);
            }
        },
        async addPage(newPage) {debugger
            try {
                await apiPost("sec_api/SecPage", newPage).then((response) => {
                    const addedPageId = response.data.singleObject;
                    this.getPages();
                    return addedPageId;
                })
            } catch (error) {
                console.error("Error adding module:", error);
                return false;
            }
        },
        
        async deletePage(delPageId) {
            debugger
            try {
                await apiDelete(`sec_api/SecPage/${delPageId}`)
                return true;
            } catch (error) {
                console.error("Error Delete module:", error);
                return false;
            }
        },
        
        async editPage(editedPageObject) {
            try {
                await apiPut("sec_api/SecPage", editedPageObject)
                this.getPages()
            } catch (error) {
                console.error("Error Edited module:", error);
                return false;
            }
        },
        async addControl(newControl) {
            debugger
            try {
                await apiPost("sec_api/SecPage/CreateControlForPage", newControl).then((response) => {
                    const addedControl = response.data.singleObject;
                    return addedControl;
                })
            } catch (error) {
                console.error("Error adding module:", error);
                return false;
            }
        },

        async deleteControl(delControlId) {
            try {
                await apiDelete(`sec_api/SecPage/DeleteSpecificControlForPage/${delControlId}`)
                return true;
            } catch (error) {
                console.error("Error Delete control:", error);
                return false;
            }
        },
},
});
