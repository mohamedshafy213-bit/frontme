import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

export const useJobStore = defineStore("job", {
    state: () => ({
        jobs: [],
        loading: false,
    }),
    actions: {
        async getJobs() {
            this.loading = true;
            try {
                const response = await apiGet("sis_api/Job");
                this.jobs = response.data.objects || [];
            } catch (error) {
                console.error("Error fetching jobs:", error);
            } finally {
                this.loading = false;
            }
        },
        async createJob(payload) {
            this.loading = true;
            try {
                await apiPost("sis_api/Job", payload, true);
                await this.getJobs();
            } catch (error) {
                console.error("Error creating job:", error);
            } finally {
                this.loading = false;
            }
        },
        async updateJob(payload) {
            this.loading = true;
            try {
                await apiPut("sis_api/Job", payload, true);
                await this.getJobs();
            } catch (error) {
                console.error("Error updating job:", error);
            } finally {
                this.loading = false;
            }
        },
        async deleteJob(id) {
            this.loading = true;
            try {
                await apiDelete(`sis_api/Job/${id}`, { softDelete: true }, true);
                await this.getJobs();
            } catch (error) {
                console.error("Error deleting job:", error);
            } finally {
                this.loading = false;
            }
        },
    },
});
