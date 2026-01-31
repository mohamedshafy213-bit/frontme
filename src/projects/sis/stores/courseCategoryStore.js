import { defineStore } from "pinia";

export const useCourseCategoryStore = defineStore("courseCategory", {
    state: () => ({
        courseCategories: [],
        loading: false,
    }),
    actions: {
        async getCourseCategories() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/CourseCategory");
                this.courseCategories = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching course categories:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async createCourseCategory(courseCategory) {
            try {
                const response = await apiPost("/sis_api/CourseCategory", courseCategory);
                await this.getCourseCategories();
                return response.data;
            } catch (error) {
                console.error("Error creating course category:", error);
                throw error;
            }
        },
        async updateCourseCategory(courseCategory) {
            try {
                const response = await apiPut("/sis_api/CourseCategory", courseCategory);
                await this.getCourseCategories();
                return response.data;
            } catch (error) {
                console.error("Error updating course category:", error);
                throw error;
            }
        },
        async deleteCourseCategory(id) {
            try {
                const response = await apiDelete(`/sis_api/CourseCategory/${id}`);
                await this.getCourseCategories();
                return response.data;
            } catch (error) {
                console.error("Error deleting course category:", error);
                throw error;
            }
        },
        getCourseCategoryName(courseCategory, locale = 'en') {
            return locale === 'ar' ? courseCategory.nameAr : courseCategory.nameEn;
        },
    },
});

