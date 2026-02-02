import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut } from "@/utilities/fetchApi";

export const usePersonUniversityJobStore = defineStore("personUniversityJob", {
    state: () => ({
        jobs: [],
        loading: false,
    }),
    actions: {
        /**
         * Get job history for a person by personId and personType
         * @param {number} personId - The person ID
         * @param {number} personType - The person type (1=Employee, 2=Student, 3=Instructor)
         */
        async getJobsByPerson(personId, personType) {
            this.loading = true;
            try {
                const response = await apiPost(
                    "sis_api/PersonUniversityJob/GetByPersonAndUniversity",
                    {
                        personId,
                        universityId: 2,
                        personType,
                    },
                    false
                );
                this.jobs = response.data.objects || [];
                return this.jobs;
            } catch (error) {
                console.error("Error fetching person jobs:", error);
                this.jobs = [];
                return [];
            } finally {
                this.loading = false;
            }
        },

        /**
         * Add a new job for a person
         * @param {Object} payload - Job data (personId, personType, jobId, startDate, endDate, isCurrent)
         */
        async addJob(payload) {
            this.loading = true;
            try {
                const response = await apiPost(
                    "sis_api/PersonUniversityJob",
                    {
                        ...payload,
                        universityId: 2,
                    },
                    true
                );
                // Refresh job list
                if (payload.personId && payload.personType) {
                    await this.getJobsByPerson(payload.personId, payload.personType);
                }
                return response;
            } catch (error) {
                console.error("Error adding job:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Update an existing job (only last job can be edited)
         * @param {Object} payload - Job data with id
         */
        async updateJob(payload) {
            this.loading = true;
            try {
                const response = await apiPut("sis_api/PersonUniversityJob", payload, true);
                // Refresh job list
                if (payload.personId && payload.personType) {
                    await this.getJobsByPerson(payload.personId, payload.personType);
                }
                return response;
            } catch (error) {
                console.error("Error updating job:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Clear jobs state
         */
        clearJobs() {
            this.jobs = [];
        },
    },
});
