import { defineStore } from "pinia";

export const useCourseStore = defineStore("course", {
    state: () => ({
        courses: [],
        selectedCourse: null,
        loading: false,
        instructors: [],
        academicLevels: [],
        allAcademicLevels: [],
        degreeDivisions: [],
        instructorsLoading: false,
        academicLevelsLoading: false,
        allAcademicLevelsLoading: false,
        degreeDivisionsLoading: false,
        persons: [],
        courseSemesters: [],
        selectedCourseSemester: null,
        courseSemesterSections: [],
        selectedCourseSemesterSection: null,
        semestersLoading: false,
        sectionsLoading: false,
        studentEnrollments: [],
        studentEnrollmentsLoading: false,
    }),
    actions: {
        async getCourses(courseStatus = 1) {
            this.loading = true;
            try {
                const response = await apiPost("/sis_api/Course/ByFilter", {
                    courseStatus: courseStatus,
                    isDiscipline: false,
                    isBonus: false,
                    isAttendance: false,
                }, false);
                this.selectedCourse = null;
                this.courses = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching courses:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        // async getCourseDetails(id) {
        //     try {
        //         const response = await apiGet(`/sis_api/Course/${id}/details`);
        //         this.selectedCourse = response.data;
        //     } catch (error) {
        //         console.error("Error fetching course details:", error);
        //         throw error;
        //     }
        // },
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
                const response = await apiGet(`/sis_api/AcademicLevelCourse/GetByCourseId/${courseId}`,{},false);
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
                }, false);
                this.persons = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching persons:", error);
                throw error;
            }
        },
        // Course Semesters APIs
        async getCourseSemesters(courseId, universityId) {
            this.semestersLoading = true;
            try {
                const response = await apiPost("/sis_api/Course/GetCourseSemesters", {
                    courseId: courseId,
                    universityId: universityId || 0,
                }, false);
                this.courseSemesters = response.data.objects || response.data || [];
                return this.courseSemesters;
            } catch (error) {
                console.error("Error fetching course semesters:", error);
                this.courseSemesters = [];
                throw error;
            } finally {
                this.semestersLoading = false;
            }
        },
        async getCourseSemesterSections(courseSemesterId) {
            this.sectionsLoading = true;
            try {
                const response = await apiGet(`/sis_api/Course/GetCourseSemesterSections/${courseSemesterId}`,{}, false);
                this.courseSemesterSections = response.data.objects || response.data || [];
                return this.courseSemesterSections;
            } catch (error) {
                console.error("Error fetching course semester sections:", error);
                this.courseSemesterSections = [];
                throw error;
            } finally {
                this.sectionsLoading = false;
            }
        },
        async setSelectedCourseSemester(semester) {
            this.selectedCourseSemester = semester;
            // Clear sections when semester changes
            if (semester) {
                await this.getCourseSemesterSections(semester.id);
                // Auto-select first section if available
                if (this.courseSemesterSections.length > 0) {
                    this.selectedCourseSemesterSection = this.courseSemesterSections[0];
                } else {
                    this.selectedCourseSemesterSection = null;
                }
            } else {
                this.courseSemesterSections = [];
                this.selectedCourseSemesterSection = null;
            }
        },
        setSelectedCourseSemesterSection(section) {
            this.selectedCourseSemesterSection = section;
        },
        // Course Section Meeting APIs
        async getAvailablePeriods(universityId, courseSemesterSectionId, fromDate, toDate) {
            try {
                const response = await apiPost("/sis_api/CourseSectionMeeting/GetAvailablePeriods", {
                    universityId: universityId || 0,
                    courseSemesterSectionId: courseSemesterSectionId || 0,
                    fromDate: fromDate,
                    toDate: toDate,
                }, false);
                return response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching available periods:", error);
                throw error;
            }
        },
        async getTodayMeetings(dateOnly) {
            try {
                // Send date string directly as body since API expects [FromBody] DateOnly
                // Use apiClient directly to set Content-Type header for string body
                const response = await apiClient.post(
                    "/sis_api/CourseSectionMeeting/GetTodayMeetings",
                    dateOnly,
                    {
                        headers: {
                            "Content-Type": "application/json"
                        }
                    }
                );
                return response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching today's meetings:", error);
                throw error;
            }
        },
        // Course Degree Division APIs
        async getDegreeDivisionsByCourseId(courseId) {
            this.degreeDivisionsLoading = true;
            try {
                const response = await apiGet(`/sis_api/CourseDegreeDevisionCourse/GetDegreeDevisionsByCourseId/${courseId}`);
                this.degreeDivisions = response.data.objects || response.data || [];
                return this.degreeDivisions;
            } catch (error) {
                console.error("Error fetching degree divisions:", error);
                this.degreeDivisions = [];
                throw error;
            } finally {
                this.degreeDivisionsLoading = false;
            }
        },
        async createCourseDegreeDivision(payload, refresh = true) {
            try {
                const response = await apiPost("/sis_api/CourseDegreeDevisionCourse", payload, false);
                if (refresh) {
                    await this.getDegreeDivisionsByCourseId(payload.courseId);
                }
                return response.data;
            } catch (error) {
                console.error("Error creating course degree division:", error);
                throw error;
            }
        },
        async deleteCourseDegreeDivision(id, courseId, refresh = true) {
            try {
                await apiDelete(`/sis_api/CourseDegreeDevisionCourse/${id}`, {}, false);
                if (refresh) {
                    await this.getDegreeDivisionsByCourseId(courseId);
                }
            } catch (error) {
                console.error("Error deleting course degree division:", error);
                throw error;
            }
        },
        // Student Course Enrollment APIs
        async getStudentEnrollmentsBySection(courseSemesterSectionId) {
            this.studentEnrollmentsLoading = true;
            try {
                const response = await apiGet(`/sis_api/StudentCourseEnrollment/GetByCourseSemesterSectionId/${courseSemesterSectionId}`);
                this.studentEnrollments = response.data.objects || response.data || [];
                return this.studentEnrollments;
            } catch (error) {
                console.error("Error fetching student enrollments:", error);
                this.studentEnrollments = [];
                throw error;
            } finally {
                this.studentEnrollmentsLoading = false;
            }
        },
        async createStudentEnrollment(payload) {
            try {
                const response = await apiPost("/sis_api/StudentCourseEnrollment", payload, true);
                if (payload.courseSemesterSectionId) {
                    await this.getStudentEnrollmentsBySection(payload.courseSemesterSectionId);
                }
                return response.data;
            } catch (error) {
                console.error("Error creating student enrollment:", error);
                throw error;
            }
        },
        async deleteStudentEnrollment(id, courseSemesterSectionId) {
            try {
                await apiDelete(`/sis_api/StudentCourseEnrollment/${id}`, {}, true);
                if (courseSemesterSectionId) {
                    await this.getStudentEnrollmentsBySection(courseSemesterSectionId);
                }
            } catch (error) {
                console.error("Error deleting student enrollment:", error);
                throw error;
            }
        },
    },
});

