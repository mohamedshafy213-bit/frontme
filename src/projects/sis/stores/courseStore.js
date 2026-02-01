import { defineStore } from "pinia";

export const useCourseStore = defineStore("course", {
    state: () => ({
        courses: [],
        selectedCourse: null,
        loading: false,
        instructors: [],
        academicLevels: [],
        allAcademicLevels: [],
        instructorsLoading: false,
        academicLevelsLoading: false,
        allAcademicLevelsLoading: false,
        persons: [],
    }),
    actions: {
        async getCourses() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/Course");
                this.courses = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching courses:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getCourseDetails(id) {
            try {
                const response = await apiGet(`/sis_api/Course/${id}/details`);
                this.selectedCourse = response.data;
            } catch (error) {
                console.error("Error fetching course details:", error);
                throw error;
            }
        },
        async createCourse(course) {
            try {
                const response = await apiPost("/sis_api/Course", course);
                await this.getCourses();
                return response.data;
            } catch (error) {
                console.error("Error creating course:", error);
                throw error;
            }
        },
        async updateCourse(course) {
            try {
                const response = await apiPut("/sis_api/Course", course);
                await this.getCourses();
                return response.data;
            } catch (error) {
                console.error("Error updating course:", error);
                throw error;
            }
        },
        async deleteCourse(id, softDelete = true) {
            try {
                const response = await apiDelete(`/sis_api/Course/${id}`);
                await this.getCourses();
                return response.data;
            } catch (error) {
                console.error("Error deleting course:", error);
                throw error;
            }
        },
        // Course Instructor APIs
        async getInstructorsByCourseId(courseId) {
            this.instructorsLoading = true;
            try {
                const response = await apiGet(`/sis_api/CourseInstructor/GetInstructorsByCourseId/${courseId}`);
                this.instructors = response.data.objects || response.data || [];
                return this.instructors;
            } catch (error) {
                console.error("Error fetching instructors:", error);
                this.instructors = [];
                throw error;
            } finally {
                this.instructorsLoading = false;
            }
        },
        async getAllCourseInstructors() {
            try {
                const response = await apiGet("/sis_api/CourseInstructor");
                return response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching all course instructors:", error);
                throw error;
            }
        },
        async createCourseInstructor(payload) {
            try {
                const response = await apiPost("/sis_api/CourseInstructor", payload, true);
                await this.getInstructorsByCourseId(payload.courseId);
                return response.data;
            } catch (error) {
                console.error("Error creating course instructor:", error);
                throw error;
            }
        },
        async deleteCourseInstructor(id, courseId) {
            try {
                await apiDelete(`/sis_api/CourseInstructor/${id}`, {}, true);
                await this.getInstructorsByCourseId(courseId);
            } catch (error) {
                console.error("Error deleting course instructor:", error);
                throw error;
            }
        },
        // Academic Level Course APIs
        async getAcademicLevelsByCourseId(courseId) {
            this.academicLevelsLoading = true;
            try {
                const response = await apiGet(`/sis_api/AcademicLevelCourse/GetByCourseId/${courseId}`);
                this.academicLevels = response.data.objects || response.data || [];
                return this.academicLevels;
            } catch (error) {
                console.error("Error fetching academic levels:", error);
                this.academicLevels = [];
                throw error;
            } finally {
                this.academicLevelsLoading = false;
            }
        },
        async getAllAcademicLevelCourses() {
            try {
                const response = await apiGet("/sis_api/AcademicLevelCourse");
                return response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching all academic level courses:", error);
                throw error;
            }
        },
        async createAcademicLevelCourse(payload) {
            try {
                const response = await apiPost("/sis_api/AcademicLevelCourse", payload, true);
                await this.getAcademicLevelsByCourseId(payload.courseId);
                return response.data;
            } catch (error) {
                console.error("Error creating academic level course:", error);
                throw error;
            }
        },
        async deleteAcademicLevelCourse(id, courseId) {
            try {
                await apiDelete(`/sis_api/AcademicLevelCourse/${id}`, {}, true);
                await this.getAcademicLevelsByCourseId(courseId);
            } catch (error) {
                console.error("Error deleting academic level course:", error);
                throw error;
            }
        },
        // Academic Level APIs
        async getAllAcademicLevels() {
            this.allAcademicLevelsLoading = true;
            try {
                const response = await apiGet("/sis_api/AcademicLevel");
                this.allAcademicLevels = response.data.objects || response.data || [];
                return this.allAcademicLevels;
            } catch (error) {
                console.error("Error fetching academic levels:", error);
                this.allAcademicLevels = [];
                throw error;
            } finally {
                this.allAcademicLevelsLoading = false;
            }
        },
        // Person APIs
        async findPersonsByUniversityAndType(universityId, personType) {
            try {
                const response = await apiPost("/sis_api/Person/FindByUniversityAndPersonType", {
                    universityId: universityId,
                    personType: personType,
                });
                this.persons = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching persons:", error);
                throw error;
            }
        },
    },
});

