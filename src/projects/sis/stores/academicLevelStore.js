import { defineStore } from "pinia";

export const useAcademicLevelStore = defineStore("academicLevel", {
    state: () => ({
        academicLevels: [],
        selectedLevel: null,
        iterations: [],
        loading: false,
        iterationsLoading: false,
        sections: [],
        semesters: [],
        sectionsLoading: false,
        semestersLoading: false,
    }),
    actions: {
        async getAcademicLevels() {
            this.loading = true;
            try {
                const response = await apiPost("/sis_api/AcademicLevel/FindAcademicLevelsAsTreeMode", {
                    orgChart: false,
                }, false);
                // Backend returns tree structure, just map to Tree component format
                this.academicLevels = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching academic levels:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        // mapTreeNodes(nodes) {
        //     return nodes.map(node => ({
        //         key: node.id,
        //         label: node.title,
        //         data: node,
        //         children: node.children ? this.mapTreeNodes(node.children) : [],
        //         ...node
        //     }));
        // },
        async getIterations(levelId) {
            this.iterationsLoading = true;
            try {
                const response = await apiPost("/sis_api/AcademicLevelIteration/ByAcademicLevel", {
                    academicLevelId: parseInt(levelId, 10),
                    universityId: 1,
                }, false);
                this.iterations = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching iterations:", error);
                this.iterations = [];
                throw error;
            } finally {
                this.iterationsLoading = false;
            }
        },
        async createAcademicLevel(academicLevel) {
            try {
                const response = await apiPost("/sis_api/AcademicLevel", academicLevel);
                await this.getAcademicLevels();
                return response.data;
            } catch (error) {
                console.error("Error creating academic level:", error);
                throw error;
            }
        },
        async updateAcademicLevel(academicLevel) {
            try {
                const response = await apiPut("/sis_api/AcademicLevel", academicLevel);
                await this.getAcademicLevels();
                return response.data;
            } catch (error) {
                console.error("Error updating academic level:", error);
                throw error;
            }
        },
        async deleteAcademicLevel(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/AcademicLevel/${id}?softDelete=${softDelete}`);
                await this.getAcademicLevels();
                this.clearSelection();
                return response.data;
            } catch (error) {
                console.error("Error deleting academic level:", error);
                throw error;
            }
        },
        async toggleAcademicLevelStatus(id, isActive) {
            try {
                // Get the current level data and update only isActive
                const levelData = this.selectedLevel?.data || {};
                const payload = {
                    id: id,
                    title: levelData.title || this.selectedLevel?.label,
                    shortName: levelData.shortName,
                    sortOrder: levelData.sortOrder || 0,
                    isActive: isActive,
                    parentId: levelData.parentId,
                    universityId: levelData.universityId || 1,
                };
                const response = await apiPut("/sis_api/AcademicLevel", payload);
                await this.getAcademicLevels();
                // Update selected level's active status
                if (this.selectedLevel) {
                    this.selectedLevel.data = {
                        ...this.selectedLevel.data,
                        isActive: isActive,
                    };
                }
                return response.data;
            } catch (error) {
                console.error("Error toggling academic level status:", error);
                throw error;
            }
        },
        selectLevel(level) {
            this.selectedLevel = level;
            if (level) {
                this.getIterations(level.key);
            } else {
                this.iterations = [];
            }
        },
        clearSelection() {
            this.selectedLevel = null;
            this.iterations = [];
        },
        async createIteration(iteration) {
            try {
                const response = await apiPost("/sis_api/AcademicLevelIteration", {
                    startDate: iteration.startDate,
                    endDate: iteration.endDate,
                    sortOrder: iteration.sortOrder || 0,
                    academicLevelId: iteration.academicLevelId,
                    academicYearId: iteration.academicYearId,
                });
                // Refresh iterations for the current level
                if (this.selectedLevel) {
                    await this.getIterations(this.selectedLevel.key);
                }
                return response.data;
            } catch (error) {
                console.error("Error creating iteration:", error);
                throw error;
            }
        },
        async getSections(academicLevelIterationId) {
            this.sectionsLoading = true;
            try {
                const response = await apiGet(`/sis_api/AcademicLevelIteration/${academicLevelIterationId}/Sections`);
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
        async getSemesters(academicLevelIterationId) {
            this.semestersLoading = true;
            try {
                const response = await apiGet(`/sis_api/AcademicLevelIteration/${academicLevelIterationId}/Semesters`);
                this.semesters = response.data.objects || response.data || [];
                return this.semesters;
            } catch (error) {
                console.error("Error fetching semesters:", error);
                this.semesters = [];
                throw error;
            } finally {
                this.semestersLoading = false;
            }
        },
        async updatePreviousNextLevel(payload) {
            try {
                const response = await apiPut("/sis_api/AcademicLevel/UpdatePreviousNextLevel", payload);
                await this.getAcademicLevels();
                // Update selected level's data if it exists
                if (this.selectedLevel) {
                    this.selectedLevel.data = {
                        ...this.selectedLevel.data,
                        previousLevelId: payload.previousLevelId,
                        nextLevelId: payload.nextLevelId,
                    };
                }
                return response.data;
            } catch (error) {
                console.error("Error updating previous/next level:", error);
                throw error;
            }
        }
    },
});

