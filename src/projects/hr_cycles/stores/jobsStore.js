import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";
export const UseJobsStore = defineStore("Jobs", {
  state: () => ({
    jobs: [],
    jobTypes: [],
  }),
  actions: {
    async getJobs() {
      try {
        const response = await apiGet("hrcycles_api/Job");
        this.jobs = response.data.listOfObjects ?? response.data;
      } catch (error) {
        console.error("Error fetching jobs:", error);
      }
    },
    async getJobTypes() {
      try {
        const response = await apiGet("hrcycles_api/JobType");
        this.jobTypes = response.data.listOfObjects ?? response.data;
      } catch (error) {
        console.error("Error fetching job types:", error);
      }
    },
    async addJob(payload) {
      try {
        const response = await apiPost("hrcycles_api/Job", payload);
        if (response?.data?.singleObject) this.jobs.push(response.data.singleObject);
      } catch (error) {
        console.error("Error adding job:", error);
      }
    },
    async editJob(payload) {
      try {
        await apiPut("hrcycles_api/Job", payload);
        const job = this.jobs.find((x) => x.id == payload.id);
        if (job) {
          job.name = payload.name;
          job.jobTypeId = payload.jobTypeId;
          job.isManager = payload.isManager;
        }
      } catch (error) {
        console.error("Error editing job:", error);
        return false;
      }
    },
    async deleteJob(id) {
      try {
        await apiDelete(`hrcycles_api/Job/${id}`);
        this.jobs = this.jobs.filter((job) => job.id !== id);
      } catch (error) {
        console.error("Error deleting job:", error);
      }
    },
  },
});
