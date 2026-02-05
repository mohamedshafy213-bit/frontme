import { defineStore } from "pinia";
import { apiPost, apiGet } from "@/utilities/fetchApi";

export const useCourseGradeAnalysisStore = defineStore("courseGradeAnalysis", {
    state: () => ({
        selectedUniversityId: null,
        selectedAcademicYearId: null,
        selectedAcademicLevelId: null,
        selectedAcademicLevelIterationId: null,
        selectedSemesterId: null,
        selectedSectionId: null,
        selectedCourseIds: [],

        results: null,
        loading: false,
        searched: false,

        iterations: [],
        iterationsLoading: false,

        courses: [],
        coursesLoading: false,
    }),
    actions: {
        async searchResults() {
            this.loading = true;
            this.searched = true;
            try {
                const payload = {
                    UniversityId: this.selectedUniversityId,
                    AcademicYearId: this.selectedAcademicYearId,
                    AcademicLevelId: this.selectedAcademicLevelId,
                    AcademicLevelIterationId: this.selectedAcademicLevelIterationId,
                    SemesterId: this.selectedSemesterId || null,
                    SectionId: this.selectedSectionId || null,
                    CourseIds: this.selectedCourseIds.length > 0 ? this.selectedCourseIds : null,
                };

                const response = await apiPost("/sis_api/FinalGrade/CourseGradeAnalysis", payload, false);

                if (response.data?.singleObject) {
                    this.results = response.data.singleObject;
                } else {
                    this.results = response.data;
                }
            } catch (error) {
                console.error("Error fetching course grade analysis:", error);
                this.results = null;
                throw error;
            } finally {
                this.loading = false;
            }
        },
        clearResults() {
            this.results = null;
            this.searched = false;
        },
        async getIterations() {
            if (!this.selectedUniversityId || !this.selectedAcademicLevelId) {
                this.iterations = [];
                return;
            }

            this.iterationsLoading = true;
            try {
                const response = await apiPost("/sis_api/AcademicLevelIteration/ByAcademicLevel", {
                    academicLevelId: this.selectedAcademicLevelId,
                    universityId: this.selectedUniversityId,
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
        async getCourses() {
            if (!this.selectedUniversityId) {
                this.courses = [];
                return;
            }

            this.coursesLoading = true;
            try {
                const response = await apiGet("/sis_api/Course");
                this.courses = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching courses:", error);
                this.courses = [];
                throw error;
            } finally {
                this.coursesLoading = false;
            }
        },
        resetFilters() {
            this.selectedUniversityId = null;
            this.selectedAcademicYearId = null;
            this.selectedAcademicLevelId = null;
            this.selectedAcademicLevelIterationId = null;
            this.selectedSemesterId = null;
            this.selectedSectionId = null;
            this.selectedCourseIds = [];
            this.iterations = [];
            this.courses = [];
            this.clearResults();
        },
    },
});
