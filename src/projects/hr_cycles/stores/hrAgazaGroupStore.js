import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

const BASE_URL = import.meta.env.VITE_ROOT_URL + "hrcycles_api" + "hrcycles_api";

// Helper function to build query string with emp_serial if available and numeric
const buildEmpSerialQuery = (empSerial) => {
    // Only include emp_serial if it's a valid number (not UUID/GUID)
    if (empSerial && !isNaN(Number(empSerial))) {
        return `?emp_serial=${empSerial}`;
    }
    return '';
};

export const useHrAgazaGroupStore = defineStore("hrAgazaGroupStore", {
    state: () => ({
        agazaRequestGruops: [],
        selectedAgazaRequestGroup: {},
        isRequestGroupHasDefualt: false,
        agazaSteps: [],
        agazaStepsTypes: [],
        workCycleCats: [],
        jobs: [],
        catId: null,
        emp_serial: null,
        BASE_URL: BASE_URL,
    }),
    actions: {
        setAgazaRequestGroupSelected(agazaRequestGroup) {
            try {
                this.selectedAgazaRequestGroup = agazaRequestGroup;
            } catch (error) {
                console.error("Error creating agazaRequestGroup:", error);
                throw error;
            }
        },
        getAgazaRequestGroupSelected() {
            try {
                return this.selectedAgazaRequestGroup;
            } catch (error) {
                console.error("Error creating agazaRequestGroup:", error);
                throw error;
            }
        },
        async isAgazaRequestGroupHasDefualt() {
            try {
                const response = await apiGet(`${BASE_URL}/HrAgazaRequestGroup/IsAgazaRequestGroupHasDefualt/${this.catId}`);
                this.isRequestGroupHasDefualt = response.data;
                return response.data;
            } catch (error) {
                console.error("Error getting agaza request :", error);
                // Return false instead of throwing to allow form submission to continue
                this.isRequestGroupHasDefualt = false;
                return false;
            }
        },

        async createAgazaRequestGroup(payload) {
            try {
                const url = `${BASE_URL}/HrAgazaRequestGroup/AddHrAgazaRequestGroup${buildEmpSerialQuery(this.emp_serial)}`;
                const response = await apiPost(url, payload);
                this.getAgazaRequestGroups();
            } catch (error) {
                console.error("Error getting agaza request :", error);
                throw error;
            }
        },
        async getAgazaRequestGroups() {
            try {
                const response = await apiGet(`${BASE_URL}/HrAgazaRequestGroup/GetAllHrAgazaRequestGroup/${this.catId}`);
                this.agazaRequestGruops = response.data;
            } catch (error) {
                console.error("Error getting AgazaRequestGroup :", error);
                throw error;
            }
        },
        async deleteAgazaRequestGroup(AgazaRequestGroupId) {
            try {
                const response = await apiDelete(`${BASE_URL}/HrAgazaRequestGroup/DeleteHrAgazaRequestGroup/${AgazaRequestGroupId}`);
                this.getAgazaRequestGroups();
                this.agazaSteps = null;
                this.selectedAgazaRequestGroup = {};

                return response.data;
            } catch (error) {
                console.error("Error deleting user:", error);
                throw error;
            }
        },
        async updateAgazaRequestGroup(Id, payload) {
            try {
                const url = `${BASE_URL}/HrAgazaRequestGroup/UpdateHrAgazaRequestGroup/${Id}${buildEmpSerialQuery(this.emp_serial)}`;
                const response = await apiPut(url, payload);
                this.getAgazaRequestGroups();
            } catch (error) {
                console.error("Error in registerAdmin action:", error);
                throw error;
            }
        },

        async getAllHrAgazaStepByAgazaGroupId(Id) {
            try {
                const response = await apiGet(`${BASE_URL}/HrAgazaStep/getAllHrAgazaStepByAgazaGroupId/${Id}`);

                let temp = response.data;
                this.agazaSteps = temp;
            } catch (error) {
                console.error("Error in SubraseedSqls action:", error);
                throw error;
            }
        },

        async GetLookupData() {
            try {
                const response = await apiGet(`${BASE_URL}/HrAgazaStep/GetLookupData/`);
                this.agazaStepsTypes = response.data.AgazaStepsTypes;
                this.workCycleCats = response.data.WorkCycleCats;
                this.jobs = response.data.Jobs;
            } catch (error) {
                console.error("Error in SubraseedSqls action:", error);
                throw error;
            }
        },

        async createAgazaSteps(payload) {
            try {
                const url = `${BASE_URL}/HrAgazaStep/AddHrAgazaSteps${buildEmpSerialQuery(this.emp_serial)}`;
                const response = await apiPost(url, payload);

                this.getAllHrAgazaStepByAgazaGroupId(this.selectedAgazaRequestGroup.ID);
            } catch (error) {
                console.error("Error getting agaza request :", error);
                throw error;
            }
        },

        async DeleteHrAgazaStepByGroupId(groupId) {
            try {
                const url = `${BASE_URL}/HrAgazaStep/DeleteHrAgazaStepByGroupId/${groupId}${buildEmpSerialQuery(this.emp_serial)}`;
                const response = await apiDelete(url);

                await this.getAllHrAgazaStepByAgazaGroupId(groupId);
                this.selectedAgazaRequestGroup.HR_AGAZA_STEPs = [];
                return response.data;
            } catch (error) {
                console.error("Error deleting user:", error);
                throw error;
            }
        },
        async DeleteHrAgazaStepById(Id, groupId) {
            try {
                const url = `${BASE_URL}/HrAgazaStep/DeleteHrAgazaStepById/${Id}${buildEmpSerialQuery(this.emp_serial)}`;
                const response = await apiDelete(url);

                await this.getAllHrAgazaStepByAgazaGroupId(groupId);
                this.agazaSteps.HR_AGAZA_STEPs = [];
                return response.data;
            } catch (error) {
                console.error("Error deleting user:", error);
                throw error;
            }
        },
        async saveHrAgazaStep(stepData) {
            try {
                let sendData = {
                    AGAZA_GROUP_ID: stepData.AGAZA_GROUP_ID,
                    ID: stepData.ID,
                    JOB_C:
                        stepData.AGAZA_STEPS_TYPES.ID == 2
                            ? stepData.JOBS.Id
                            : null,
                    AGAZA_STEPS_TYPES_ID: stepData.AGAZA_STEPS_TYPES.ID,
                    ORDER_ID: stepData.ORDER_ID,
                    APPROVAL_CYCLE_CAT_ID: null,
                };
                const url = `${BASE_URL}/HrAgazaStep/UpdateHrAgazaStep${buildEmpSerialQuery(this.emp_serial)}`;
                const response = await apiPut(url, sendData);

                return response.data;
            } catch (error) {
                console.error("Error saving agaza step:", error);
                throw error;
            }
        },

        async saveAllHrAgazaStep(steps) {
            const response = await apiPut(
                `${BASE_URL}/HrAgazaStep/UpdateAllHrAgazaSteps/`,
                steps
            );
            return response.data;
        },
    },
});
