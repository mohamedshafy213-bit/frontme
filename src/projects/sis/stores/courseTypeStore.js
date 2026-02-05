import { defineStore } from "pinia";

export const useCourseTypeStore = defineStore("courseType", {
    state: () => ({
        courseTypes: [],
        loading: false,
    }),
    actions: {
        async getCourseTypes() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/CourseType");
                this.courseTypes = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching course types:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async createCourseType(courseType) {
            try {
                const response = await apiPost("/sis_api/CourseType", courseType);
                await this.getCourseTypes();
                return response.data;
            } catch (error) {
                console.error("Error creating course type:", error);
                throw error;
            }
        },
        async updateCourseType(courseType) {
            try {
                const response = await apiPut("/sis_api/CourseType", courseType);
                await this.getCourseTypes();
                return response.data;
            } catch (error) {
                console.error("Error updating course type:", error);
                throw error;
            }
        },
        async deleteCourseType(id) {
            try {
                const response = await apiDelete(`/sis_api/CourseType/${id}`);
                await this.getCourseTypes();
                return response.data;
            } catch (error) {
                console.error("Error deleting course type:", error);
                throw error;
            }
        },
    },
});

