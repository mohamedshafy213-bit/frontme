import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";
export const UseRequirementsStore = defineStore("Requirements", {
  state: () => ({
    requirements: [],
  }),
  actions: {
    async getRequirements() {
      try {
        const response = await apiGet("hrcycles_api/Requirement");
        this.requirements = response.data.listOfObjects ?? response.data;
      } catch (error) {
        console.error("Error fetching requirements:", error);
      }
    },
    async addRequirement(payload) {
      try {
        const response = await apiPost("hrcycles_api/Requirement", payload);
        if (response?.data?.singleObject) this.requirements.push(response.data.singleObject);
      } catch (error) {
        console.error("Error adding requirement:", error);
      }
    },
    async editRequirement(payload) {
      try {
        await apiPut("hrcycles_api/Requirement", payload);
        const requirement = this.requirements.find((x) => x.id == payload.id);
        if (requirement) {
          requirement.requirmentName = payload.requirmentName;
          requirement.coloumnName = payload.coloumnName;
          requirement.requireDropdown = payload.requireDropdown;
        }
      } catch (error) {
        console.error("Error editing requirement:", error);
        return false;
      }
    },
    async deleteRequirement(id) {
      try {
        await apiDelete(`hrcycles_api/Requirement/${id}`);
        this.requirements = this.requirements.filter((req) => req.id !== id);
      } catch (error) {
        console.error("Error deleting requirement:", error);
      }
    },
  },
}); 
