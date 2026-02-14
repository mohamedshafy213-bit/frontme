import { defineStore } from "pinia";

export const useStudentDistributionStore = defineStore("studentDistribution", {
    state: () => ({
        academicLevels: [],
        loadingAcademicLevels: false,
        loadingFlag: false,
        savingFlag: false,
    }),
    actions: {
        async getAcademicLevels() {
            this.loadingAcademicLevels = true;
            try {
                const response = await apiGet("/sis_api/AcademicLevel");
                this.academicLevels = response.data.objects || [];
                return this.academicLevels;
            } catch (error) {
                console.error("Error fetching academic levels:", error);
                this.academicLevels = [];
                throw error;
            } finally {
                this.loadingAcademicLevels = false;
            }
        },
        async getDistributionFlag(academicLevelId) {
            this.loadingFlag = true;
            try {
                const response = await apiGet(`/sis_api/AcademicLevelDistribution/${academicLevelId}/Flag`);
                const singleObject = response.data.singleObject || {};
                return {
                    academicLevelId: singleObject.academicLevelId ?? Number(academicLevelId),
                    distributionFlag: Number(singleObject.distributionFlag ?? 1),
                };
            } catch (error) {
                console.error("Error fetching distribution flag:", error);
                throw error;
            } finally {
                this.loadingFlag = false;
            }
        },
        async updateDistributionFlag(academicLevelId, distributionFlag) {
            this.savingFlag = true;
            try {
                const response = await apiPut("/sis_api/AcademicLevelDistribution/Flag", {
                    academicLevelId: Number(academicLevelId),
                    distributionFlag: Number(distributionFlag),
                });
                return response.data;
            } catch (error) {
                console.error("Error updating distribution flag:", error);
                throw error;
            } finally {
                this.savingFlag = false;
            }
        },
    },
});
