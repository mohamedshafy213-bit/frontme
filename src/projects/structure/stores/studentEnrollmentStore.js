import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

export const useStudentEnrollmentStore = defineStore("studentEnrollment", {
    state: () => ({
        enrollments: [],
        availableAcademicLevels: [],
        iterations: [],
        sections: [],
        loading: false,
        levelsLoading: false,
        iterationsLoading: false,
        sectionsLoading: false,
    }),
    actions: {
        /**
         * Get enrollments by person and university
         * POST /StudentEnrollment/GetByPersonAndUniversityForStudents
         */
        async getEnrollmentsByPerson(personId, universityId = 2) {
            this.loading = true;
            try {
                const response = await apiPost(
                    "sis_api/StudentEnrollment/GetByPersonAndUniversityForStudents",
                    {
                        personId: personId,
                        universityId: universityId,
                    },
                    false
                );
                this.enrollments = response.data.objects || response.data || [];
                return this.enrollments;
            } catch (error) {
                console.error("Error fetching student enrollments:", error);
                this.enrollments = [];
                throw error;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Get available academic levels for a student (server-side filtering)
         * POST /StudentEnrollment/GetAvailableAcademicLevels
         */
        async getAvailableAcademicLevels(personId, universityId = 2) {
            this.levelsLoading = true;
            try {
                const response = await apiPost(
                    "sis_api/StudentEnrollment/GetAvailableAcademicLevels",
                    {
                        personId: personId,
                        universityId: universityId,
                    },
                    false
                );
                this.availableAcademicLevels = response.data.objects || response.data || [];
                return this.availableAcademicLevels;
            } catch (error) {
                console.error("Error fetching available academic levels:", error);
                this.availableAcademicLevels = [];
                throw error;
            } finally {
                this.levelsLoading = false;
            }
        },

        /**
         * Get iterations for an academic level
         * POST /AcademicLevelIteration/ByAcademicLevel
         */
        async getIterations(academicLevelId, universityId = 1) {
            this.iterationsLoading = true;
            this.iterations = [];
            this.sections = [];
            try {
                const response = await apiPost(
                    "sis_api/AcademicLevelIteration/ByAcademicLevel",
                    {
                        academicLevelId: parseInt(academicLevelId, 10),
                        universityId: universityId,
                    },
                    false
                );
                this.iterations = response.data.objects || response.data || [];
                return this.iterations;
            } catch (error) {
                console.error("Error fetching iterations:", error);
                this.iterations = [];
                throw error;
            } finally {
                this.iterationsLoading = false;
            }
        },

        /**
         * Get sections for an academic level iteration
         * GET /AcademicLevelIteration/{id}/Sections
         */
        async getSections(academicLevelIterationId) {
            this.sectionsLoading = true;
            this.sections = [];
            try {
                const response = await apiGet(
                    `sis_api/AcademicLevelIteration/${academicLevelIterationId}/Sections`
                );
                this.sections = response.data.objects || response.data || [];
                return this.sections;
            } catch (error) {
                console.error("Error fetching sections:", error);
                this.sections = [];
                throw error;
            } finally {
                this.sectionsLoading = false;
            }
        },

        /**
         * Create a new enrollment
         * POST /StudentEnrollment
         */
        async createEnrollment(enrollment) {
            try {
                const payload = {
                    personId: enrollment.personId,
                    universityId: enrollment.universityId || 2,
                    personType: enrollment.personType || 2, // Student = 2
                    academicLevelId: enrollment.academicLevelId,
                    academicLevelIterationId: enrollment.academicLevelIterationId,
                    sectionId: enrollment.sectionId || null,
                    isCurrent: enrollment.isCurrent ?? true,
                };
                const response = await apiPost("sis_api/StudentEnrollment", payload);
                // Refresh enrollments list
                if (enrollment.personId) {
                    await this.getEnrollmentsByPerson(enrollment.personId);
                    await this.getAvailableAcademicLevels(enrollment.personId);
                }
                return response.data;
            } catch (error) {
                console.error("Error creating enrollment:", error);
                throw error;
            }
        },

        /**
         * Update an existing enrollment
         * PUT /StudentEnrollment
         */
        async updateEnrollment(enrollment) {
            try {
                const payload = {
                    id: enrollment.id,
                    academicLevelId: enrollment.academicLevelId,
                    academicYearId: enrollment.academicYearId,
                    academicLevelIterationId: enrollment.academicLevelIterationId,
                    sectionId: enrollment.sectionId || null,
                    isCurrent: enrollment.isCurrent ?? true,
                };
                const response = await apiPut("sis_api/StudentEnrollment", payload);
                // Refresh enrollments list
                if (enrollment.personId) {
                    await this.getEnrollmentsByPerson(enrollment.personId);
                    await this.getAvailableAcademicLevels(enrollment.personId);
                }
                return response.data;
            } catch (error) {
                console.error("Error updating enrollment:", error);
                throw error;
            }
        },

        /**
         * Delete an enrollment
         * DELETE /StudentEnrollment/{id}
         */
        async deleteEnrollment(id, personId, softDelete = true) {
            try {
                const response = await apiDelete(
                    `sis_api/StudentEnrollment/${id}?softDelete=${softDelete}`
                );
                // Refresh enrollments list
                if (personId) {
                    await this.getEnrollmentsByPerson(personId);
                    await this.getAvailableAcademicLevels(personId);
                }
                return response.data;
            } catch (error) {
                console.error("Error deleting enrollment:", error);
                throw error;
            }
        },

        /**
         * Clear enrollments state
         */
        clearEnrollments() {
            this.enrollments = [];
            this.availableAcademicLevels = [];
            this.iterations = [];
            this.sections = [];
        },

        /**
         * Clear dropdowns state (for form reset)
         */
        clearDropdowns() {
            this.iterations = [];
            this.sections = [];
        },
    },
});
