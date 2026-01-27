import { defineStore } from "pinia";
;
export const UseModulesStore = defineStore("UseModulesStore", {
    state: () => ({
        modulesData: [],
        modulesDataWithServices: [],
        servicesForModule: [],

    }),
    getters: {
        getModulesData() {
            return this.modulesData;
        },
        
        getModulesWithSerData() {
            return this.modulesDataWithServices;
        },
    },
    actions: {
        async getModules() {
            try {
                const response = await apiGet("sec_api/SecModule");
                this.modulesData = response.data.objects;
            } catch (error) {
                console.error("Error fetching modules:", error);
            }
        },
        async getModuleswithSer() {
            try {
                const response = await apiGet("sec_api/SecModule/GetModulesWithTakenServices");
                this.modulesDataWithServices = response.data.objects;
            } catch (error) {
                console.error("Error fetching modulesWithSer:", error);
            }
        },
        async assignTakenWithServices(moduleIdandListOfSer) {
            try {
                const response = await apiPost("sec_api/SecModule/AssignTakenToServiceInModule",moduleIdandListOfSer);
                if (response.data && response.data.isDone) {
                    console.log("Successfully:",moduleIdandListOfSer);
                    return true;
                } else {
                    console.error("Failed :", response.data.returnMessage);
                    return false;
                }            } catch (error) {
                console.error("Error :", error);
            }
        },
        async addModule(newModule) {
            try {
                const response = await apiPost("sec_api/SecModule", newModule);
        
                if (response.data && response.data.isDone) {
                    const addedModule = response.data.singleObject; 
                    this.modulesData.push(addedModule);
        
                    console.log("Module Added Successfully:", addedModule);
                    return true;
                } else {
                    console.error("Failed to add module:", response.data.returnMessage);
                    return false;
                }
            } catch (error) {
                console.error("Error adding module:", error);
                return false;
            }
        },
        
        async deleteModule(delModuleId) {
            try {
                const response = await apiDelete(`sec_api/SecModule/${delModuleId}`);        
                if (response.data && response.data.isDone) {
                    console.log("Module Deleted Successfully:", delModuleId);
                    return true;
                } else {
                    console.error("Failed to Delete module:", response.data.returnMessage);
                    return false;
                }
            } catch (error) {
                console.error("Error Delete module:", error);
                return false;
            }
        },
        
        async editModule(editedModuleObject) {
            try {
                const response = await apiPut("sec_api/SecModule", editedModuleObject); 
                if (response.data && response.data.isDone) {
                    console.log("Module Edited Successfully:", editedModuleObject);
                    return true;
                } else {
                    console.error("Failed to Edited module:", response.data.returnMessage);
                    return false;
                }
            } catch (error) {
                console.error("Error Edited module:", error);
                return false;
            }
        },
        //////////////////////////////////////////// services in modules //////////////////////////////////////////////////////
        async getServicesFromModules(moduleId) {
            try {
                const response = await apiGet(`sec_api/SecModule/GetServicesBasedOnModule/${moduleId}`);
                
                if (response.data.objects) {
                    this.servicesForModule = response.data.objects;
                    console.log("Services fetched successfully:", this.servicesForModule);
                    return this.servicesForModule;  // ✅ Return data
                } else {
                    console.warn("No services found for module:", moduleId);
                    return [];
                }
            } catch (error) {
                console.error("Error fetching services:", error);
                return [];
            }
        },

        async addServiceModule(newService) {
            try {
                const response = await apiPost("sec_api/SecModule/CreateServicesForModules", newService);
        
                if (response.data && response.data.isDone) {

                    const addedService = response.data.singleObject; 
                    this.servicesForModule.push(addedService);
                    console.log("Service for Module Added Successfully:", addedService);
                    return true;
                } else {
                    console.error("Failed to add Service for module:", response.data.returnMessage);
                    return false;
                }
            } catch (error) {
                console.error("Error adding Service for module:", error);
                return false;
            }
        },
        async deleteService(delModuleId) {
            try {
                const response = await apiDelete(`sec_api/SecModule/DeleteSpecificServiceInModule/${delModuleId}`);        
                if (response.data && response.data.isDone) {
                    console.log("SpecificServiceInModule Deleted Successfully:", delModuleId);
                    return true;
                } else {
                    console.error("Failed to Delete SpecificServiceInModule:", response.data.returnMessage);
                    return false;
                }
            } catch (error) {
                console.error("Error Delete SpecificServiceInModule:", error);
                return false;
            }
        },

    },
});
