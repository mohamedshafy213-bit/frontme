import { defineStore } from "pinia";
import { apiDelete, apiGet, apiPost, apiPut } from "@/utilities/fetchApi.js";

export const useWarningsStore = defineStore("warnings", {
    state: () => ({
        warningRules: [],
        studentWarnings: [],
        behaviorCourses: [],
        academicYears: [],
        semesters: [],
        students: [],
        loadingRules: false,
        loadingWarnings: false,
        loadingLookups: false,
    }),
    actions: {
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
        async loadLookups() {
            this.loadingLookups = true;
            try {
                await Promise.all([
                    this.getBehaviorCourses(),
                    this.getAcademicYears(),
                    this.getSemesters(),
                    this.getStudents(),
                ]);
            } finally {
                this.loadingLookups = false;
            }
        },
        async getBehaviorCourses() {
            const response = await apiPost(
                "/sis_api/Course/ByFilter",
                { courseTypeId: 1 },
                false
            );
            this.behaviorCourses = this.extractList(response);
            return this.behaviorCourses;
        },
        async getAcademicYears() {
            const response = await apiGet("/sis_api/AcademicYear");
            this.academicYears = this.extractList(response);
            return this.academicYears;
        },
        async getSemesters() {
            const response = await apiGet("/sis_api/Semester");
            this.semesters = this.extractList(response);
            return this.semesters;
        },
        async getStudents(searchTerm = "") {
            const query = searchTerm ? `?searchTerm=${encodeURIComponent(searchTerm)}` : "";
            const response = await apiGet(`/sis_api/StudentWarning/Students${query}`);
            this.students = this.extractList(response);
            return this.students;
        },
        async getWarningRules(filter = {}) {
            this.loadingRules = true;
            try {
                const response = await apiPost("/sis_api/WarningRule/ByFilter", filter, false);
                this.warningRules = this.extractList(response);
                return this.warningRules;
            } finally {
                this.loadingRules = false;
            }
        },
        async createWarningRule(payload, filter = {}) {
            await apiPost("/sis_api/WarningRule", payload, true);
            return this.getWarningRules(filter);
        },
        async updateWarningRule(payload, filter = {}) {
            await apiPut("/sis_api/WarningRule", payload, true);
            return this.getWarningRules(filter);
        },
        async deleteWarningRule(id, filter = {}) {
            await apiDelete(`/sis_api/WarningRule/${id}`, {}, true);
            return this.getWarningRules(filter);
        },
        async getStudentWarnings(filter = {}) {
            this.loadingWarnings = true;
            try {
                const response = await apiPost("/sis_api/StudentWarning/ByFilter", filter, false);
                this.studentWarnings = this.extractList(response);
                return this.studentWarnings;
            } finally {
                this.loadingWarnings = false;
            }
        },
        async createStudentWarning(payload, filter = {}) {
            await apiPost("/sis_api/StudentWarning", payload, true);
            return this.getStudentWarnings(filter);
        },
        async updateStudentWarning(payload, filter = {}) {
            await apiPut("/sis_api/StudentWarning", payload, true);
            return this.getStudentWarnings(filter);
        },
        async deleteStudentWarning(id, filter = {}) {
            await apiDelete(`/sis_api/StudentWarning/${id}`, {}, true);
            return this.getStudentWarnings(filter);
        },
        async issueWarningsFromPoints(payload, filter = {}) {
            const response = await apiPost("/sis_api/StudentWarning/IssueFromPoints", payload, true);
            await this.getStudentWarnings(filter);
            return response?.data?.objects || [];
        },
        async updateWarningStatus(id, status, notes = "", filter = {}) {
            await apiPut(`/sis_api/StudentWarning/${id}/Status`, { status, notes }, true);
            return this.getStudentWarnings(filter);
        },
        async updateWarningAcknowledgment(id, isAcknowledged = true, filter = {}) {
            await apiPut(`/sis_api/StudentWarning/${id}/Acknowledge`, { isAcknowledged }, true);
            return this.getStudentWarnings(filter);
        },
    },
});
