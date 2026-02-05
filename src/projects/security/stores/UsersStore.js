import { defineStore } from "pinia";
export const UseUsersStore = defineStore("UseUsersStore", {
    state: () => ({
        users: [],
        servicesForModule: [],
        secPage:[],
        loading: false,
    }),
    getters: {
        getPagesData() {
            return this.SecPages;
        },
    },
    actions: {
        async getUsers() {
            this.loading = true;
            try {
                await apiGet("sec_api/User/GetUsers").then((response) => {
                    this.users = response.data.singleObject.employees;
                });
            } catch (error) {
                console.error("Error fetching Pages:", error);
            } finally {
                this.loading = false;
            }
        },
        async addUser(newUser) {
            try {
                await apiPost("sec_api/User", newUser).then((response) => {
                    this.getUsers();
                })
            } catch (error) {
                console.error("Error adding module:", error);
                return false;
            }
        },
        async editUser(editedPageObject) {
            try {
                await apiPut("sec_api/User", editedPageObject)
                this.getUsers()
            } catch (error) {
                console.error("Error Edited module:", error);
                return false;
            }
        },
        async deleteUser(delPageId) {
            try {
                await apiDelete(`sec_api/User/${delPageId}`)
                this.getUsers()
            } catch (error) {
                console.error("Error Delete module:", error);
            }
        },
},
});
