import { defineStore } from "pinia";

export const useCourseStore = defineStore("course", {
    state: () => ({
        courses: [],
        selectedCourse: null,
        loading: false,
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
    },
});

