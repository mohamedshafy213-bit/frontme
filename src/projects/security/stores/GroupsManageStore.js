import { all } from "axios";
import { defineStore } from "pinia";
export const UseGroupsManageStore = defineStore("UseGroupsManageStore", {
    state: () => ({
        groupsByModule: [],
        allJobs: [],
        allEmployees: [],
        currentModuleId: 0,
    }),
    getters: {
        GetterGroupsByModule() {
            return this.groupsByModule;
        },
        GetterAllJobs() {
            return this.allJobs;
        },
        GetterAllEmployees() {
            return this.allEmployees;
        },
    },
    actions: {
       async getGroupsByModule(id) {
            await apiGet(`sec_api/SecGroup/GetGroupsWithEmployeesAndJobsBasedOnModule/${id}`).then((response) => {
                this.groupsByModule = response.data.objects;
            });
        },
        async getJobsAndEmployees() {
            await apiGet(`sec_api/SecGroup/GetGroupsWithEmployeesAndJobs`).then((response) => {
                this.allEmployees = response.data.singleObject.employees;
                this.allJobs = response.data.singleObject.jobs;
            });
        },
        async assignJobsEmployeesToGroup(data){
            await apiPost(`sec_api/SecGroup/AssignJobsEmployeesToGroup`, data).then(() => {
                this.getGroupsByModule(this.currentModuleId);
            });
        },
        async deleteEmployeeOrJobFromGroup(data){
            await apiPost(`sec_api/SecGroup/DeleteEmployeeOrJobFromGroup`, data).then(() => {
                this.getGroupsByModule(this.currentModuleId);
            });
        }
      
    },
});
