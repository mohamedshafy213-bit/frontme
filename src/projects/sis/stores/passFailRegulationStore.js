import { defineStore } from "pinia";

export const usePassFailRegulationStore = defineStore("passFailRegulation", {
    state: () => ({
        regulations: [],
        selectedRegulation: null,
        loading: false,
    }),
    getters: {
        sortedRegulations: (state) => {
            return [...state.regulations].sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));
        },
    },
    actions: {
        async getRegulations() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/api/PassFail/GetRegulationBasedOnUniversityId");
                this.regulations = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching pass/fail regulations:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getRegulation(id) {
            this.selectedRegulation = null;
            try {
                const response = await apiGet(`/sis_api/api/PassFail/${id}/WithRules`);
                this.selectedRegulation = response.data.singleObject || response.data;
                return this.selectedRegulation;
            } catch (error) {
                console.error("Error fetching pass/fail regulation:", error);
                throw error;
            }
        },
        async createRegulation(payload) {
            try {
                const response = await apiPost("/sis_api/api/PassFail", payload, false);
                await this.getRegulations();
                return response.data.singleObject || response.data;
            } catch (error) {
                console.error("Error creating pass/fail regulation:", error);
                throw error;
            }
        },
        async updateRegulation(payload) {
            try {
                const response = await apiPut("/sis_api/api/PassFail", payload, false);
                await this.getRegulations();
                return response.data;
            } catch (error) {
                console.error("Error updating pass/fail regulation:", error);
                throw error;
            }
        },
        async deleteRegulation(id) {
            try {
                const response = await apiDelete(`/sis_api/api/PassFail/${id}`, null, false);
                await this.getRegulations();
                return response.data;
            } catch (error) {
                console.error("Error deleting pass/fail regulation:", error);
                throw error;
            }
        },
        async createRule(payload) {
            try {
                const response = await apiPost("/sis_api/api/PassFail/Rules", payload, false);
                return response.data.singleObject || response.data;
            } catch (error) {
                console.error("Error creating rule:", error);
                throw error;
            }
        },
        async updateRule(payload) {
            try {
                const response = await apiPut("/sis_api/api/PassFail/Rules", payload, false);
                return response.data;
            } catch (error) {
                console.error("Error updating rule:", error);
                throw error;
            }
        },
        async createParameter(payload) {
            try {
                const response = await apiPost("/sis_api/api/PassFail/Parameters", payload, false);
                return response.data.singleObject || response.data;
            } catch (error) {
                console.error("Error creating parameter:", error);
                throw error;
            }
        },
        async updateParameter(payload) {
            try {
                const response = await apiPut("/sis_api/api/PassFail/Parameters", payload, false);
                return response.data;
            } catch (error) {
                console.error("Error updating parameter:", error);
                throw error;
            }
        },
        async simulate(payload) {
            try {
                const response = await apiPost("/sis_api/api/PassFail/Simulate", payload, false);
                return response.data.singleObject || response.data;
            } catch (error) {
                console.error("Error simulating pass/fail:", error);
                throw error;
            }
        },
        async getLookups() {
            try {
                const [u, y, l, s, c, cat, div, gs] = await Promise.all([
                    // apiGet("/sis_api/University"),
                    // apiGet("/sis_api/AcademicYear"),
                    // apiGet("/sis_api/AcademicLevel"),
                    // apiGet("/sis_api/Semester"),
                    // apiGet("/sis_api/Course"),
                    // apiGet("/sis_api/CourseCategory"),
                    // apiGet("/sis_api/LookupCourseDegreeDevision"),
                    // apiGet("/sis_api/GradeScale"),
                ]);
                return {
                    // universities: u?.data?.objects || u?.data || [],
                    // academicYears: y?.data?.objects || y?.data || [],
                    // academicLevels: l?.data?.objects || l?.data || [],
                    // semesters: s?.data?.objects || s?.data || [],
                    // courses: c?.data?.objects || c?.data || [],
                    // courseCategories: cat?.data?.objects || cat?.data || [],
                    // degreeDivisions: div?.data?.objects || div?.data || [],
                    // gradeScales: gs?.data?.objects || gs?.data || [],
                };
            } catch (error) {
                console.error("Error fetching pass/fail lookups:", error);
                throw error;
            }
        },
    },
});
