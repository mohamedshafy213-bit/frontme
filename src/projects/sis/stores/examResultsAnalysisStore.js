import { defineStore } from "pinia";
import { apiPost } from "@/utilities/fetchApi.js";

export const useExamResultsAnalysisStore = defineStore("examResultsAnalysis", {
    state: () => ({
        // Filter selections
        selectedUniversityId: null,
        selectedAcademicYearId: null,
        selectedAcademicLevelId: null,
        selectedIterationId: null,
        selectedSectionId: null,
        selectedCourseIds: [],

        // Results
        results: null,
        meta: null,
        coursePassRates: [],
        passingStudents: [],
        failingStudents: null,

        // Loading states
        isLoading: false,
        hasSearched: false,
    }),

    getters: {
        hasResults: (state) => state.results !== null && state.coursePassRates.length > 0,
    },

    actions: {
        async searchResults() {
            if (!this.selectedUniversityId || !this.selectedAcademicYearId ||
                !this.selectedAcademicLevelId || !this.selectedIterationId) {
                return;
            }

            this.isLoading = true;
            this.hasSearched = true;

            try {
                const response = await apiPost("/FinalGrade/ExamResultsAnalysis", {
                    universityId: this.selectedUniversityId,
                    academicYearId: this.selectedAcademicYearId,
                    academicLevelId: this.selectedAcademicLevelId,
                    academicLevelIterationId: this.selectedIterationId,
                    semesterId: null,
                    sectionId: this.selectedSectionId || null,
                    courseIds: this.selectedCourseIds?.length > 0 ? this.selectedCourseIds : null,
                });

                if (response?.singleObject) {
                    this.results = response.singleObject;
                    this.meta = response.singleObject.meta || response.singleObject.Meta;
                    this.coursePassRates = response.singleObject.coursePassRates || response.singleObject.CoursePassRates || [];
                    this.passingStudents = response.singleObject.passingStudents || response.singleObject.PassingStudents || [];
                    this.failingStudents = response.singleObject.failingStudents || response.singleObject.FailingStudents || null;
                } else {
                    this.clearResults();
                }
            } catch (error) {
                console.error("Error fetching exam results analysis:", error);
                this.clearResults();
            } finally {
                this.isLoading = false;
            }
        },

        clearResults() {
            this.results = null;
            this.meta = null;
            this.coursePassRates = [];
            this.passingStudents = [];
            this.failingStudents = null;
        },

        resetFilters() {
            this.selectedUniversityId = null;
            this.selectedAcademicYearId = null;
            this.selectedAcademicLevelId = null;
            this.selectedIterationId = null;
            this.selectedSectionId = null;
            this.selectedCourseIds = [];
            this.clearResults();
            this.hasSearched = false;
        },
    },
});
