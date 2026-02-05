import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi.js";

export const usePersonQualificationStore = defineStore("personQualification", {
    state: () => ({
        qualifications: [],
        loading: false,
    }),
    actions: {
        async getQualificationsByPerson(personId) {
            this.loading = true;
            try {
                // Using universityId = 2 as requested
                const response = await apiPost(`/sis_api/PersonUniversityQualification/GetByPersonAndUniversity`, { personId });
                this.qualifications = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching qualifications:", error);
                this.qualifications = []; // Reset on error
                throw error;
            } finally {
                this.loading = false;
            }
        },

        async createQualification(qualification) {
            try {
                const response = await apiPost("/sis_api/PersonUniversityQualification", {
                    collegeId: qualification.collegeId,
                    qualificationId: qualification.qualificationId,
                    qualificationDate: qualification.qualificationDate,
                    isCurrent: qualification.isCurrent,
                    notes: qualification.notes,
                    personId: qualification.personId,
                    personType: qualification.personType,
                    universityId: qualification.universityId
                });
                await this.getQualificationsByPerson(qualification.personId);
                return response.data;
            } catch (error) {
                console.error("Error creating qualification:", error);
                throw error;
            }
        },

        async updateQualification(qualification) {
            try {
                const response = await apiPut("/sis_api/PersonUniversityQualification", qualification);
                // We need personId to refresh the list. It should be in the qualification object.
                // If the API allows, we might need to fetch it separately or pass it in.
                // Assuming qualification object has personId or we can get it from the store state if needed,
                // but passing it in the calling component is safer.
                if (qualification.personId) {
                    await this.getQualificationsByPerson(qualification.personId);
                }
                return response.data;
            } catch (error) {
                console.error("Error updating qualification:", error);
                throw error;
            }
        },

        async deleteQualification(id, personId) {
            try {
                const response = await apiDelete(`/sis_api/PersonUniversityQualification/${id}`);
                if (personId) {
                    await this.getQualificationsByPerson(personId);
                }
                return response.data;
            } catch (error) {
                console.error("Error deleting qualification:", error);
                throw error;
            }
        },

        clearQualifications() {
            this.qualifications = [];
        }
    },
});
