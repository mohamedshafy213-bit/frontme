import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";
export const UseHiringJobsStore = defineStore("HiringJobs", {
  state: () => ({
    hiringJobs: [],
    jobs: [],
  }),
  actions: {
    async getJobs() {
      try {
        const response = await apiGet("hrcycles_api/HiringJob/GetAllJobs");
        this.jobs = response.data.listOfObjects ?? response.data;
      } catch (error) {
        console.error("Error fetching jobs:", error);
      }
    },
    async getHiringJobs() {
        try {
          const response = await apiGet("hrcycles_api/HiringJob");
          this.jobs = response.data.listOfObjects ?? response.data;
        } catch (error) {
          console.error("Error fetching hiring jobs:", error);
        }
      },
    async addHiringJob(payload) {
      try {
        const response = await apiPost("hrcycles_api/HiringJob", payload);
        if (response?.data?.singleObject) this.jobs.push(response.data.singleObject);
      } catch (error) {
        console.error("Error adding hiring job:", error);
      }
    },
    async editHiringJob(payload) {
      try {
        await apiPut("hrcycles_api/HiringJob", payload);
        const job = this.jobs.find((x) => x.id == payload.id);
        if (job) {
          job.name = payload.name;
          job.jobTypeId = payload.jobTypeId;
          job.isManager = payload.isManager;
        }
      } catch (error) {
        console.error("Error editing hiring job:", error);
        return false;
      }
    },
    async deleteHiringJob(id) {
      try {
        await apiDelete(`hrcycles_api/HiringJob/${id}`);
        this.jobs = this.jobs.filter((job) => job.id !== id);
      } catch (error) {
        console.error("Error deleting hiring job:", error);
      }
    },
  },
});
