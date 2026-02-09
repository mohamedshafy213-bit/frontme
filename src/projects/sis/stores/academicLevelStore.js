import { defineStore } from "pinia";
import { useAcademicYearStore } from "./academicYearStore";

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
        currentAcademicYear: null,
        students: [],
        studentsLoading: false,
        courses: [],
        coursesLoading: false,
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
                    universityId: 2,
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
                    name: iteration.name,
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
        async updateIteration(iteration) {
            try {
                const response = await apiPut("/sis_api/AcademicLevelIteration", {
                    id: iteration.id,
                    name: iteration.name,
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
                console.error("Error updating iteration:", error);
                throw error;
            }
        },
        async deleteIteration(id) {
            try {
                const response = await apiDelete(`/sis_api/AcademicLevelIteration/${id}`);
                // Refresh iterations for the current level
                if (this.selectedLevel) {
                    await this.getIterations(this.selectedLevel.key);
                }
                return response.data;
            } catch (error) {
                console.error("Error deleting iteration:", error);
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
                const response = await apiGet(`/sis_api/Semester`);
                // Filter semesters by academicLevelIterationId if provided
                let semesters = response.data.objects || response.data || [];
                if (academicLevelIterationId) {
                    semesters = semesters.filter(
                        (s) => s.academicLevelIterationId === parseInt(academicLevelIterationId, 10)
                    );
                }
                this.semesters = semesters;
                return this.semesters;
            } catch (error) {
                console.error("Error fetching semesters:", error);
                this.semesters = [];
                throw error;
            } finally {
                this.semestersLoading = false;
            }
        },
        async createSemester(semester) {
            try {
                const response = await apiPost(`/sis_api/Semester`, {
                    title: semester.title,
                    startDate: semester.startDate,
                    endDate: semester.endDate,
                    sortOrder: semester.sortOrder || 0,
                    academicYearId: semester.academicYearId,
                    academicLevelId: semester.academicLevelId,
                    academicLevelIterationId: semester.academicLevelIterationId,
                });
                // Refresh semesters for the current iteration
                await this.getSemesters(semester.academicLevelIterationId);
                return response.data;
            } catch (error) {
                console.error("Error creating semester:", error);
                throw error;
            }
        },
        async updateSemester(semester) {
            try {
                const response = await apiPut(`/sis_api/Semester`, {
                    id: semester.id,
                    title: semester.title,
                    startDate: semester.startDate,
                    endDate: semester.endDate,
                    sortOrder: semester.sortOrder || 0,
                    academicYearId: semester.academicYearId,
                    academicLevelId: semester.academicLevelId,
                    academicLevelIterationId: semester.academicLevelIterationId,
                });
                // Refresh semesters for the current iteration
                await this.getSemesters(semester.academicLevelIterationId);
                return response.data;
            } catch (error) {
                console.error("Error updating semester:", error);
                throw error;
            }
        },
        async deleteSemester(id, academicLevelIterationId) {
            try {
                const response = await apiDelete(`/sis_api/Semester/${id}`);
                // Refresh semesters for the current iteration if provided
                if (academicLevelIterationId) {
                    await this.getSemesters(academicLevelIterationId);
                }
                return response.data;
            } catch (error) {
                console.error("Error deleting semester:", error);
                throw error;
            }
        },
        async createSection(section) {
            try {
                const response = await apiPost("/sis_api/Section", {
                    name: section.name,
                    capacity: section.capacity,
                    sortOrder: section.sortOrder || 0,
                    universityId: section.universityId,
                    academicYearId: section.academicYearId,
                    academicLevelId: section.academicLevelId,
                    academicLevelIterationId: section.academicLevelIterationId,
                });
                // Refresh sections for the current iteration
                await this.getSections(section.academicLevelIterationId);
                return response.data;
            } catch (error) {
                console.error("Error creating section:", error);
                throw error;
            }
        },
        async updateSection(section) {
            try {
                const response = await apiPut("/sis_api/Section", {
                    id: section.id,
                    name: section.name,
                    capacity: section.capacity,
                    sortOrder: section.sortOrder || 0,
                    universityId: section.universityId,
                    academicYearId: section.academicYearId,
                    academicLevelId: section.academicLevelId,
                    academicLevelIterationId: section.academicLevelIterationId,
                });
                // Refresh sections for the current iteration
                await this.getSections(section.academicLevelIterationId);
                return response.data;
            } catch (error) {
                console.error("Error updating section:", error);
                throw error;
            }
        },
        async deleteSection(id, academicLevelIterationId) {
            try {
                const response = await apiDelete(`/sis_api/Section/${id}?softDelete=true`);
                // Refresh sections for the current iteration
                await this.getSections(academicLevelIterationId);
                return response.data;
            } catch (error) {
                console.error("Error deleting section:", error);
                throw error;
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
        },
        async fetchCurrentAcademicYear(universityId = 1) {
            try {
                const academicYearStore = useAcademicYearStore();
                const currentAcademicYear = await academicYearStore.getCurrentAcademicYear(universityId);
                this.currentAcademicYear = currentAcademicYear;
                return currentAcademicYear;
            } catch (error) {
                console.error("Error fetching current academic year:", error);
                this.currentAcademicYear = null;
                throw error;
            }
        },
        async getStudentsByIteration(academicLevelIterationId, universityId = 2) {
            this.studentsLoading = true;
            try {
                const response = await apiPost("/sis_api/StudentEnrollment/GetStudentsByAcademicLevelIterationId", {
                    academicLevelIterationId: parseInt(academicLevelIterationId, 10),
                    universityId: parseInt(universityId, 10),
                }, false);
                this.students = response.data.objects || response.data || [];
                return this.students;
            } catch (error) {
                console.error("Error fetching students by iteration:", error);
                this.students = [];
                throw error;
            } finally {
                this.studentsLoading = false;
            }
        },
        async bulkUpdateSectionStudents(sectionId, studentEnrollmentIds, academicLevelIterationId) {
            try {
                const response = await apiPost("/sis_api/StudentEnrollment/BulkUpdateSection", {
                    sectionId: parseInt(sectionId, 10),
                    studentEnrollmentIds: studentEnrollmentIds.map(id => parseInt(id, 10)),
                }, true);
                
                // Refresh students after bulk update to get updated section assignments
                if (academicLevelIterationId) {
                    await this.getStudentsByIteration(academicLevelIterationId, 2);
                }
                
                return response.data;
            } catch (error) {
                console.error("Error bulk updating section students:", error);
                throw error;
            }
        },
        async getCourseAssignmentStatus(academicLevelIterationId) {
            this.coursesLoading = true;
            try {
                const response = await apiGet(`/sis_api/Semester/GetCourseAssignmentStatus/${academicLevelIterationId}`);
                const data = response.data.singleObject || response.data || {};
                const availableCourses = data.availableCourses || [];
                const assignedCourses = data.assignedCourses || [];
                
                // Merge availableCourses and assignedCourses into a single array
                // Courses in assignedCourses will have semesterId and semesterName
                const allCourses = [...availableCourses, ...assignedCourses];
                
                // Remove duplicates based on courseId, keeping the one with semesterId if exists
                const coursesMap = new Map();
                allCourses.forEach(course => {
                    const existing = coursesMap.get(course.courseId);
                    if (!existing || (course.semesterId && !existing.semesterId)) {
                        coursesMap.set(course.courseId, course);
                    }
                });
                
                this.courses = Array.from(coursesMap.values());
                return this.courses;
            } catch (error) {
                console.error("Error fetching course assignment status:", error);
                this.courses = [];
                throw error;
            } finally {
                this.coursesLoading = false;
            }
        },
        async bulkAddCoursesToSemester(semesterId, courseIds, academicLevelIterationId) {
            try {
                const response = await apiPost("/sis_api/Semester/BulkAddCourses", {
                    semesterId: parseInt(semesterId, 10),
                    courseIds: courseIds.map(id => parseInt(id, 10)),
                }, true);
                
                // Refresh courses after bulk update to get updated semester assignments
                if (academicLevelIterationId) {
                    await this.getCourseAssignmentStatus(academicLevelIterationId);
                }
                
                return response.data;
            } catch (error) {
                console.error("Error bulk adding courses to semester:", error);
                throw error;
            }
        },
        async startAcademicLevelIterationEnrollmentForStudents(academicLevelIterationId) {
            try {
                const response = await apiPost("/sis_api/AcademicLevelIteration/StartAcademicLevelIterationEnrollmentForStudents", {
                    academicLevelIterationId: parseInt(academicLevelIterationId, 10),
                }, true);
                return response.data;
            } catch (error) {
                console.error("Error starting academic level iteration enrollment for students:", error);
                throw error;
            }
        },
    },
});

