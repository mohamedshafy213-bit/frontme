import { defineStore } from "pinia";

export const UsePagesPermissionsStore = defineStore("UsePagesPermissionsStore", {
    state: () => ({
        SecModules: [],
        secGroups: [],
        secGroupPages:[]
    }),
    getters: {
        getPagesData() {
            return this.SecModules;
        },
    },
    actions: {
        async getSecGroupModules() {
            try {
                await apiGet("sec_api/SecGroupPage/GetLookupsForCreatePage").then((response) => {
                    this.SecModules = response.data.singleObject.modules;
                    this.secGroups = response.data.singleObject.groups;
                });
            } catch (error) {
                console.error("Error fetching Pages:", error);
            }
        },
        async getSecPagesByGroupId(id) {
            try {
                await apiGet(`sec_api/SecGroupPage/FindPagesBasedOnGroupId/${id}` ).then((response) => {
                    this.secGroupPages = response.data.objects;
                });
            } catch (error) {
                console.error("Error fetching Pages:", error);
            }
        },
        async addPageControl(pageControl) {debugger
            try {
                await apiPost("sec_api/SecGroupPage/AssignControlsToPageInGroup", pageControl).then((response) => {
                })
            } catch (error) {
                console.error("Error adding controls:", error);
                return false;
            }
        },
        async addGroupPage(groupPage) {debugger
            try {
                await apiPost("sec_api/SecGroupPage/AssignDeletePageFromGroup", groupPage).then((response) => {;
                })
            } catch (error) {
                console.error("Error adding controls:", error);
                return false;
            }
        },
        
        // async deletePage(delPageId) {
        //     try {
        //         await apiDelete(`sec_api/SecPage/${delPageId}`)
        //         return true;
        //     } catch (error) {
        //         console.error("Error Delete module:", error);
        //         return false;
        //     }
        // },
        
        // async editModule(editedPageObject) {
        //     try {
        //         await apiPut("sec_api/SecModule", editedPageObject)
        //     } catch (error) {
        //         console.error("Error Edited module:", error);
        //         return false;
        //     }
        // },
},
});
