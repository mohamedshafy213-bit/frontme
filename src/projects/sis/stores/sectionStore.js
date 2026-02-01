import { defineStore } from "pinia";

export const useSectionStore = defineStore("section", {
    state: () => ({
        sections: [],
        universities: [],
        academicYears: [],
        academicLevels: [],
        loading: false,
    }),
    actions: {
        async getSections() {
            this.loading = true;
            try {
                const response = await apiGet("sis_api/Section");
                this.sections = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching sections:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getSection(id) {
            try {
                const response = await apiGet(`/Section/${id}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching section:", error);
                throw error;
            }
        },
        async createSection(section) {
            try {
                const response = await apiPost("sis_api/Section", section);
                await this.getSections();
                return response.data;
            } catch (error) {
                console.error("Error creating section:", error);
                throw error;
            }
        },
        async updateSection(section) {
            try {
                const response = await apiPut("sis_api/Section", section);
                await this.getSections();
                return response.data;
            } catch (error) {
                console.error("Error updating section:", error);
                throw error;
            }
        },
        async deleteSection(id, softDelete = true) {
            try {
                const response = await apiDelete(`sis_api/Section/${id}?softDelete=${softDelete}`);
                await this.getSections();
                return response.data;
            } catch (error) {
                console.error("Error deleting section:", error);
                throw error;
            }
        },
        // Fetch dropdown data
        async getUniversities() {
            try {
                const response = await apiGet("sis_api/University");
                this.universities = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching universities:", error);
            }
        },
        async getAcademicYears() {
            try {
                const response = await apiGet("sis_api/AcademicYear");
                this.academicYears = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching academic years:", error);
            }
        },
        async getAcademicLevels() {
            try {
                const response = await apiGet("sis_api/AcademicLevel");
                this.academicLevels = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching academic levels:", error);
            }
        },
        async fetchDropdownData() {
            await Promise.all([
                this.getUniversities(),
                this.getAcademicYears(),
                this.getAcademicLevels(),
            ]);
        },
    },
});

