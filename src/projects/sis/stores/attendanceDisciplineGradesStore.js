import { defineStore } from "pinia";
import { apiGet, apiPost } from "@/utilities/fetchApi";

export const useAttendanceDisciplineGradesStore = defineStore("attendanceDisciplineGrades", {
    state: () => ({
        selectedUniversityId: null,
        selectedAcademicYearId: null,
        selectedAcademicLevelId: null,
        selectedAcademicLevelIterationId: null,
        selectedSemesterId: null,
        selectedSectionId: null,
        selectedCourseId: null,
        searchTerm: "",

        rows: [],
        loading: false,
        searched: false,

        details: null,
        detailsLoading: false,

        iterations: [],
        iterationsLoading: false,

        behaviorCourses: [],
        coursesLoading: false,
    }),
    actions: {
        pickFirst(source, keys, fallback = null) {
            for (const key of keys) {
                const value = source?.[key];
                if (value !== undefined && value !== null) {
                    return value;
                }
            }
            return fallback;
        },
        normalizeRow(row) {
            return {
                finalGradeId: this.pickFirst(row, ["finalGradeId", "FinalGradeId"], 0),
                courseId: this.pickFirst(row, ["courseId", "CourseId"], 0),
                courseName: this.pickFirst(row, ["courseName", "CourseName"], ""),
                courseMaxDegree: this.pickFirst(row, ["courseMaxDegree", "CourseMaxDegree"], null),
                studentName: this.pickFirst(row, ["studentName", "StudentName"], ""),
                studentMilitaryNumber: this.pickFirst(row, ["studentMilitaryNumber", "StudentMilitaryNumber"], null),
                studentRank: this.pickFirst(row, ["studentRank", "StudentRank"], null),
                academicLevelName: this.pickFirst(row, ["academicLevelName", "AcademicLevelName"], null),
                academicLevelIterationName: this.pickFirst(row, ["academicLevelIterationName", "AcademicLevelIterationName"], null),
                totalDeduction: this.pickFirst(row, ["totalDeduction", "TotalDeduction"], 0),
                deductionPercent: this.pickFirst(row, ["deductionPercent", "DeductionPercent"], null),
                finalDegree: this.pickFirst(row, ["finalDegree", "FinalDegree"], null),
                gradePercent: this.pickFirst(row, ["gradePercent", "GradePercent"], null),
                letterGrade: this.pickFirst(row, ["letterGrade", "LetterGrade"], null),
            };
        },
        normalizeDetails(details) {
            const deductionsRaw = this.pickFirst(details, ["deductions", "Deductions"], []);
            const deductions = Array.isArray(deductionsRaw)
                ? deductionsRaw.map((item) => ({
                    id: this.pickFirst(item, ["id", "Id"], 0),
                    degree: this.pickFirst(item, ["degree", "Degree"], 0),
                    reason: this.pickFirst(item, ["reason", "Reason"], null),
                    date: this.pickFirst(item, ["date", "Date"], null),
                }))
                : [];

            return {
                finalGradeId: this.pickFirst(details, ["finalGradeId", "FinalGradeId"], 0),
                courseId: this.pickFirst(details, ["courseId", "CourseId"], 0),
                courseName: this.pickFirst(details, ["courseName", "CourseName"], ""),
                courseMaxDegree: this.pickFirst(details, ["courseMaxDegree", "CourseMaxDegree"], null),
                studentName: this.pickFirst(details, ["studentName", "StudentName"], ""),
                studentMilitaryNumber: this.pickFirst(details, ["studentMilitaryNumber", "StudentMilitaryNumber"], null),
                studentRank: this.pickFirst(details, ["studentRank", "StudentRank"], null),
                academicLevelName: this.pickFirst(details, ["academicLevelName", "AcademicLevelName"], null),
                academicLevelIterationName: this.pickFirst(details, ["academicLevelIterationName", "AcademicLevelIterationName"], null),
                totalDeduction: this.pickFirst(details, ["totalDeduction", "TotalDeduction"], 0),
                deductionPercent: this.pickFirst(details, ["deductionPercent", "DeductionPercent"], null),
                finalDegree: this.pickFirst(details, ["finalDegree", "FinalDegree"], null),
                gradePercent: this.pickFirst(details, ["gradePercent", "GradePercent"], null),
                letterGrade: this.pickFirst(details, ["letterGrade", "LetterGrade"], null),
                deductions,
            };
        },
        extractSingleObject(response) {
            const data = response?.data;
            if (!data) return null;
            if (data.singleObject || data.SingleObject) return data.singleObject || data.SingleObject;
            if (data.data?.singleObject || data.data?.SingleObject) return data.data.singleObject || data.data.SingleObject;
            return data;
        },
        extractList(response) {
            const data = response?.data;
            if (Array.isArray(data)) return data;
            if (Array.isArray(data?.objects)) return data.objects;
            if (Array.isArray(data?.Objects)) return data.Objects;
            if (Array.isArray(data?.data)) return data.data;
            if (Array.isArray(data?.data?.objects)) return data.data.objects;
            if (Array.isArray(data?.data?.Objects)) return data.data.Objects;
            return [];
        },
        async searchGrades() {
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
                    CourseId: this.selectedCourseId || null,
                    SearchTerm: this.searchTerm?.trim() || null,
                };

                const response = await apiPost("/sis_api/AttendanceDisciplineGrade/ByFilter", payload, false);
                this.rows = this.extractList(response).map((row) => this.normalizeRow(row));
                return this.rows;
            } catch (error) {
                this.rows = [];
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getGradeDetails(finalGradeId) {
            this.detailsLoading = true;
            try {
                const response = await apiGet(`/sis_api/AttendanceDisciplineGrade/Details/${finalGradeId}`);
                const rawDetails = this.extractSingleObject(response);
                this.details = rawDetails ? this.normalizeDetails(rawDetails) : null;
                return this.details;
            } catch (error) {
                this.details = null;
                throw error;
            } finally {
                this.detailsLoading = false;
            }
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

                this.iterations = response?.data?.objects || response?.data || [];
            } catch (error) {
                this.iterations = [];
                throw error;
            } finally {
                this.iterationsLoading = false;
            }
        },
        async getBehaviorCourses() {
            this.coursesLoading = true;
            try {
                const response = await apiPost("/sis_api/Course/ByFilter", { courseTypeId: 1 }, false);
                this.behaviorCourses = this.extractList(response);
                return this.behaviorCourses;
            } catch (error) {
                this.behaviorCourses = [];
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
            this.selectedCourseId = null;
            this.searchTerm = "";
            this.rows = [];
            this.details = null;
            this.searched = false;
            this.iterations = [];
        },
    },
});
