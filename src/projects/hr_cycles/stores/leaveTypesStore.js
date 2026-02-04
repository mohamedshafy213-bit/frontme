
import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

const BASE_URL = import.meta.env.VITE_ROOT_URL + "hrcycles_api" + "hrcycles_api";

export const useLeaveTypesStore = defineStore("leaveTypesStore", {
  state: () => ({
    raseedSqls: [],
    selectedRaseedSql: {},
    raseedTypes: [],
    agazaTypes: [],
    agazaStats: [], // Added agaza stats
    isLoadingAgazaStats: false, // Added loading state
    agazaStepsTypes: [], // Added agaza steps types lookup
    jobs: [], // Added jobs lookup
    clinics: [], // Added clinics for category 3
  }),
  actions: {
    setRaseedSqlSelected(raseedSql) {
      try {
        this.selectedRaseedSql = raseedSql;
      } catch (error) {
        console.error("Error creating raseedSql:", error);
        throw error;
      }
    },
   

    // New method to get approval steps
    async getApprovalSteps(workCatId, categoryId) {
      try {
        const response = await apiGet(`${BASE_URL}/HrAgazaStep/GetAllHrAgazaStepByWorkCatId`, {
          params: { 
            workCatId: workCatId,
            categoryId: categoryId 
          }
        });
        return response.data;
      } catch (error) {
        console.error("Error getting Approval Steps:", error);
        throw error;
      }
    },
    getRaseedSqlSelected() {
      try {
        return this.selectedRaseedSql;
      } catch (error) {
        console.error("Error creating raseedSql:", error);
        throw error;
      }
    },

    async createRaseedSql(payload) {
      try {
        const response = await apiPost(`${BASE_URL}/HrRaseedSql/AddHrRaseedSql`, payload);
        this.getRaseedSqls();
      } catch (error) {
        console.error("Error getting Band :", error);
        throw error;
      }
    },
    async getRaseedSqls() {
      try {
        const response = await apiGet(`${BASE_URL}/HrRaseedSql/GetAllHrRaseedSql`);
        this.raseedSqls = response.data;
      } catch (error) {
        console.error("Error getting RaseedSql :", error);
        throw error;
      }
    },

    async deleteRaseedSql(RaseedSqlId) {
      try {
        const response = await apiDelete(`${BASE_URL}/HrRaseedSql/DeleteHrRaseedSql/${RaseedSqlId}`);
        this.getRaseedSqls();
        return response.data;
      } catch (error) {
        console.error("Error deleting user:", error);
        throw error;
      }
    },

    async updateRaseedSql(Id, payload) {
      try {
        const response = await apiPut(`${BASE_URL}/HrRaseedSql/UpdateHrRaseedSql/${Id}`, payload);
        this.getRaseedSqls();
      } catch (error) {
        console.error("Error in registerAdmin action:", error);
        throw error;
      }
    },
    async addHrAgazaRaseedType(payload) {
      try {
        const response = await apiPost(`${BASE_URL}/HrAgazaRaseedType/AddHrAgazaRaseedType`, payload);
        // this.raseedTypes.push(response.data) //best
        this.getAgazaRaseedTypesByAgazaRaseedId(this.selectedRaseedSql.RASEED_ID);
        this.getRaseedSqls()
      } catch (error) {
        console.error("Error getting Band :", error);
        throw error;
      }
    },
    async deleteHrAgazaRaseedType(id) {
      try {
        
        const response = await apiDelete(`${BASE_URL}/HrAgazaRaseedType/DeleteHrAgazaRaseedType/${id}`);
        this.getAgazaRaseedTypesByAgazaRaseedId(this.selectedRaseedSql.RASEED_ID);
        this.getRaseedSqls()

        return response.data;
      } catch (error) {
        console.error("Error deleting user:", error);
        throw error;
      }
    },

    async updateHrAgazaRaseedType(Id, payload) {
      try {
        const response = await apiPut(
          `${BASE_URL}/HrAgazaRaseedType/UpdateHrAgazaRaseedType/${Id}`,
          payload
        );
        this.getAgazaRaseedTypesByAgazaRaseedId(this.selectedRaseedSql.RASEED_ID);
      } catch (error) {
        console.error("Error in registerAdmin action:", error);
        throw error;
      }
    },

    async getAgazaRaseedTypesByAgazaRaseedId(Id) {
      try {
        const response = await apiGet(`${BASE_URL}/HrAgazaRaseedType/GetAgazaRaseedTypesByAgazaRaseedId/${Id}`);
        this.raseedTypes = response.data;
      } catch (error) {
        console.error("Error in SubraseedSqls action:", error);
        throw error;
      }
    },

    // Updated method to use the correct API endpoint
    async fetchLeaveTypes() {
      try {
        const response = await apiGet(`${BASE_URL}/AGAZA_TYPE/GetAGAZA_TYPE`);
        this.agazaTypes = response.data;
      } catch (error) {
        console.warn("Error getting Agaza Types:", error);
        this.agazaTypes = [];
      }
    },

    // New method to get agaza stats
    async fetchLeaveStatuses() {
      this.isLoadingAgazaStats = true;
      try {
          const response = await apiGet(`${BASE_URL}/AGAZA_STAT/GetAGAZA_STAT`);
        this.agazaStats = response.data;
      } catch (error) {
        console.warn("Error getting Agaza Stats:", error);
        this.agazaStats = [];
      } finally {
        this.isLoadingAgazaStats = false;
      }
    },

    // New method to get departments as tree structure
    async fetchDeptsAsTree() {
      try {
        const response = await apiGet(`${BASE_URL}/HR_ABS_EMPLOYEES/GetDeptsAsTree`);
        this.departments = response.data;
        return response.data;
      } catch (error) {
        console.warn("Error getting Departments as Tree:", error);
        this.departments = [];
        return [];
      }
    },

    // Method to get inside departments as tree structure
    async fetchInsideDeptsAsTree() {
      try {
        const response = await apiGet(`${BASE_URL}/HR_ABS_EMPLOYEES/GetInsideDeptsAsTree`);
        this.departments = response.data;
        return response.data;
      } catch (error) {
        console.warn("Error getting Inside Departments as Tree:", error);
        this.departments = [];
        return [];
      }
    },

    // Method to get outside departments as tree structure
    async fetchOutsideDeptsAsTree() {
      try {
        const response = await apiGet(`${BASE_URL}/HR_ABS_EMPLOYEES/GetOutsideDeptsAsTree`);
        this.departments = response.data;
        return response.data;
      } catch (error) {
        console.warn("Error getting Outside Departments as Tree:", error);
        this.departments = [];
        return [];
      }
    },

    // Method to get AgazaStepsTypes and Jobs lookup data
    async fetchAgazaStepsLookupData() {
      try {
        const response = await apiGet(`${BASE_URL}/HrAgazaStep/GetLookupData`);
        this.agazaStepsTypes = response.data.AgazaStepsTypes || [];
        this.jobs = response.data.Jobs?.Jobs || [];
        return response.data;
      } catch (error) {
        console.error("Error getting AgazaSteps Lookup Data:", error);
        throw error;
      }
    },

    // Method to get clinics for category 3
    async fetchClinics() {
      try {
        const response = await apiGet(`${BASE_URL}/CLINIC/GetClinics`);
        this.clinics = response.data;
        return response.data;
      } catch (error) {
        console.error("Error getting Clinics:", error);
        throw error;
      }
    },
  },
});
