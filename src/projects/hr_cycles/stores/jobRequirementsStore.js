import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";
export const UseJobRequirementsStore = defineStore("JobRequirements", {
  state: () => ({
    jobs: [],
    jobRequirements: [],
    requirements: [],
  }),
  actions: {
    async getJobs() {
      try {
        const response = await apiGet("hrcycles_api/HiringJob/GetAllJobs");
        this.jobs = response.data.objects ?? response.data.listOfObjects ?? response.data;
      } catch (error) {
        console.error("Error fetching jobs:", error);
      }
    },
    async getJobRequirements(jobId) {
      try {
        const response = await apiGet(`hrcycles_api/JobRequirement/GetByJobId/${jobId}`);
        this.jobRequirements = response.data.listOfObjects ?? response.data;
      } catch (error) {
        console.error("Error fetching job requirements:", error);
      }
    },
    async getAllRequirements() {
      try {
        const response = await apiGet("hrcycles_api/Requirement");
        this.requirements = response.data.listOfObjects ?? response.data;
      } catch (error) {
        console.error("Error fetching requirements:", error);
      }
    },
    async addJobRequirement(payload) {
      try {
        const response = await apiPost("hrcycles_api/JobRequirement", payload);
        if (response?.data?.singleObject) this.jobRequirements.push(response.data.singleObject);
      } catch (error) {
        console.error("Error adding job requirement:", error);
      }
    },
    async deleteJobRequirement(id) {
      try {
        await apiDelete(`hrcycles_api/JobRequirement/${id}`);
        this.jobRequirements = this.jobRequirements.filter((req) => req.id !== id);
      } catch (error) {
        console.error("Error deleting job requirement:", error);
      }
    },
  },
}); 
