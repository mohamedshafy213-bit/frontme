import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

export const useStudentEnrollmentStore = defineStore("studentEnrollment", {
    state: () => ({
        enrollments: [],
        availableAcademicLevels: [],
        iterations: [],
        sections: [],
        buildings: [],
        floors: [],
        rooms: [],
        battalions: [],
        companies: [],
        platoons: [],
        loading: false,
        levelsLoading: false,
        iterationsLoading: false,
        sectionsLoading: false,
        enrollmentMedals: [],
        lookupMedals: [],
        medalsLoading: false,
        lookupMedalsLoading: false,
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
        async getIterations(academicLevelId) {
            this.iterationsLoading = true;
            this.iterations = [];
            this.sections = [];
            try {
                const response = await apiPost(
                    "sis_api/AcademicLevelIteration/ByAcademicLevel",
                    {
                        academicLevelId: parseInt(academicLevelId, 10),
                        universityId: 2,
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
                    // Administrative Accommodation
                    buildingId: enrollment.buildingId || null,
                    floorId: enrollment.floorId || null,
                    roomId: enrollment.roomId || null,
                    bedNumber: enrollment.bedNumber || null,
                    cupboardNumber: enrollment.cupboardNumber || null,
                    // Military Accommodation
                    battalionId: enrollment.battalionId || null,
                    companyId: enrollment.companyId || null,
                    platoonId: enrollment.platoonId || null,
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
                    // Administrative Accommodation
                    buildingId: enrollment.buildingId || null,
                    floorId: enrollment.floorId || null,
                    roomId: enrollment.roomId || null,
                    bedNumber: enrollment.bedNumber || null,
                    cupboardNumber: enrollment.cupboardNumber || null,
                    // Military Accommodation
                    battalionId: enrollment.battalionId || null,
                    companyId: enrollment.companyId || null,
                    platoonId: enrollment.platoonId || null,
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
         * Get buildings
         * POST /Building
         */
        async getBuildings() {
            try {
                const response = await apiGet("sis_api/Building");
                this.buildings = response.data.objects || response.data || [];
                return this.buildings;
            } catch (error) {
                console.error("Error fetching buildings:", error);
                this.buildings = [];
            }
        },

        /**
         * Get floors by building ID
         * GET /Floor/GetByBuildingId/{buildingId}
         */
        async getFloors(buildingId) {
            try {
                const response = await apiGet(`sis_api/Floor/GetByBuildingId/${buildingId}`);
                this.floors = response.data.objects || response.data || [];
                return this.floors;
            } catch (error) {
                console.error("Error fetching floors:", error);
                this.floors = [];
            }
        },

        /**
         * Get rooms by floor ID
         * GET /Room/GetByFloorId/{floorId}
         */
        async getRooms(floorId) {
            try {
                const response = await apiGet(`sis_api/Room/GetByFloorId/${floorId}`);
                this.rooms = response.data.objects || response.data || [];
                return this.rooms;
            } catch (error) {
                console.error("Error fetching rooms:", error);
                this.rooms = [];
            }
        },

        /**
         * Get battalions
         * GET /Battalion
         */
        async getBattalions() {
            try {
                const response = await apiGet("sis_api/Battalion");
                this.battalions = response.data.objects || response.data || [];
                return this.battalions;
            } catch (error) {
                console.error("Error fetching battalions:", error);
                this.battalions = [];
            }
        },

        /**
         * Get companies by battalion ID
         * GET /Company/GetByBattalionId/{battalionId}
         */
        async getCompanies(battalionId) {
            try {
                const response = await apiGet(`sis_api/Company/GetByBattalionId/${battalionId}`);
                this.companies = response.data.objects || response.data || [];
                return this.companies;
            } catch (error) {
                console.error("Error fetching companies:", error);
                this.companies = [];
            }
        },

        /**
         * Get platoons by company ID
         * GET /Platoon/GetByCompanyId/{companyId}
         */
        async getPlatoons(companyId) {
            try {
                const response = await apiGet(`sis_api/Platoon/GetByCompanyId/${companyId}`);
                this.platoons = response.data.objects || response.data || [];
                return this.platoons;
            } catch (error) {
                console.error("Error fetching platoons:", error);
                this.platoons = [];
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
            this.buildings = [];
            this.floors = [];
            this.rooms = [];
            this.battalions = [];
            this.companies = [];
            this.platoons = [];
            this.enrollmentMedals = [];
        },

        /**
         * Clear dropdowns state (for form reset)
         */
        clearDropdowns() {
            this.iterations = [];
            this.sections = [];
        },

        async getStudentEnrollmentMedals() {
            this.medalsLoading = true;
            try {
                const response = await apiGet("sis_api/StudentEnrollmentMedals");
                this.enrollmentMedals = response.data?.objects ?? response.data ?? [];
                return this.enrollmentMedals;
            } catch (error) {
                console.error("Error fetching student enrollment medals:", error);
                this.enrollmentMedals = [];
                throw error;
            } finally {
                this.medalsLoading = false;
            }
        },

        async getLookupMedals() {
            this.lookupMedalsLoading = true;
            try {
                const response = await apiGet("sis_api/LookupMedal");
                this.lookupMedals = response.data?.objects ?? response.data ?? [];
                return this.lookupMedals;
            } catch (error) {
                console.error("Error fetching lookup medals:", error);
                this.lookupMedals = [];
                throw error;
            } finally {
                this.lookupMedalsLoading = false;
            }
        },

        async createStudentEnrollmentMedal(payload) {
            const response = await apiPost("sis_api/StudentEnrollmentMedals", {
                studentEnrollmentId: payload.studentEnrollmentId,
                lookupMedalId: payload.lookupMedalId,
                notes: payload.notes ?? "",
            });
            return response.data;
        },
    },
});
