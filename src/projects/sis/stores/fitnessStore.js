import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi.js";

export const useFitnessStore = defineStore("fitness", {
    state: () => ({
        ageStages: [],
        exercises: [],
        exerciseEvaluations: [],
        loading: false,
        error: null,
    }),
    actions: {
        getErrorMessage(error, fallback = "Operation failed") {
            return (
                error?.response?.data?.returnMessage ||
                error?.response?.data?.ReturnMessage ||
                error?.response?.data?.message ||
                error?.message ||
                fallback
            );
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
        async getAgeStages() {
            this.loading = true;
            this.error = null;
            try {
                const response = await apiGet("/sis_api/api/fitness/age-stages");
                this.ageStages = this.extractList(response);
                return { success: true, data: this.ageStages };
            } catch (error) {
                const message = this.getErrorMessage(error, "Failed to fetch age stages");
                this.error = message;
                console.error("Failed to fetch age stages:", error);
                return { success: false, message };
            } finally {
                this.loading = false;
            }
        },
        async createAgeStage(data) {
            this.loading = true;
            this.error = null;
            try {
                await apiPost("/sis_api/api/fitness/age-stages", data, true);
                await this.getAgeStages();
                return { success: true };
            } catch (error) {
                const message = this.getErrorMessage(error, "Failed to create age stage");
                this.error = message;
                console.error("Failed to create age stage:", error);
                return { success: false, message };
            } finally {
                this.loading = false;
            }
        },
        async updateAgeStage(data) {
            this.loading = true;
            this.error = null;
            try {
                await apiPut("/sis_api/api/fitness/age-stages", data, true);
                await this.getAgeStages();
                return { success: true };
            } catch (error) {
                const message = this.getErrorMessage(error, "Failed to update age stage");
                this.error = message;
                console.error("Failed to update age stage:", error);
                return { success: false, message };
            } finally {
                this.loading = false;
            }
        },
        async deleteAgeStage(id, softDelete = true) {
            this.loading = true;
            this.error = null;
            try {
                await apiDelete(`/sis_api/api/fitness/age-stages/${id}?softDelete=${softDelete}`, {}, true);
                await this.getAgeStages();
                return { success: true };
            } catch (error) {
                const message = this.getErrorMessage(error, "Failed to delete age stage");
                this.error = message;
                console.error("Failed to delete age stage:", error);
                return { success: false, message };
            } finally {
                this.loading = false;
            }
        },
        async getExercises() {
            this.loading = true;
            this.error = null;
            try {
                const response = await apiGet("/sis_api/api/fitness/exercises");
                this.exercises = this.extractList(response);
                return { success: true, data: this.exercises };
            } catch (error) {
                const message = this.getErrorMessage(error, "Failed to fetch exercises");
                this.error = message;
                console.error("Failed to fetch exercises:", error);
                return { success: false, message };
            } finally {
                this.loading = false;
            }
        },
        async createExercise(data) {
            this.loading = true;
            this.error = null;
            try {
                await apiPost("/sis_api/api/fitness/exercises", data, true);
                await this.getExercises();
                return { success: true };
            } catch (error) {
                const message = this.getErrorMessage(error, "Failed to create exercise");
                this.error = message;
                console.error("Failed to create exercise:", error);
                return { success: false, message };
            } finally {
                this.loading = false;
            }
        },
        async updateExercise(data) {
            this.loading = true;
            this.error = null;
            try {
                await apiPut("/sis_api/api/fitness/exercises", data, true);
                await this.getExercises();
                return { success: true };
            } catch (error) {
                const message = this.getErrorMessage(error, "Failed to update exercise");
                this.error = message;
                console.error("Failed to update exercise:", error);
                return { success: false, message };
            } finally {
                this.loading = false;
            }
        },
        async deleteExercise(id, softDelete = true) {
            this.loading = true;
            this.error = null;
            try {
                await apiDelete(`/sis_api/api/fitness/exercises/${id}?softDelete=${softDelete}`, {}, true);
                await this.getExercises();
                return { success: true };
            } catch (error) {
                const message = this.getErrorMessage(error, "Failed to delete exercise");
                this.error = message;
                console.error("Failed to delete exercise:", error);
                return { success: false, message };
            } finally {
                this.loading = false;
            }
        },
        async getExerciseEvaluations() {
            this.loading = true;
            this.error = null;
            try {
                const response = await apiGet("/sis_api/api/fitness/exercise-evaluations");
                this.exerciseEvaluations = this.extractList(response);
                return { success: true, data: this.exerciseEvaluations };
            } catch (error) {
                const message = this.getErrorMessage(error, "Failed to fetch fitness exercise evaluations");
                this.error = message;
                console.error("Failed to fetch fitness exercise evaluations:", error);
                return { success: false, message };
            } finally {
                this.loading = false;
            }
        },
        async createExerciseEvaluation(data) {
            this.loading = true;
            this.error = null;
            try {
                await apiPost("/sis_api/api/fitness/exercise-evaluations", data, true);
                await this.getExerciseEvaluations();
                return { success: true };
            } catch (error) {
                const message = this.getErrorMessage(error, "Failed to create fitness exercise evaluation");
                this.error = message;
                console.error("Failed to create fitness exercise evaluation:", error);
                return { success: false, message };
            } finally {
                this.loading = false;
            }
        },
        async updateExerciseEvaluation(data) {
            this.loading = true;
            this.error = null;
            try {
                await apiPut("/sis_api/api/fitness/exercise-evaluations", data, true);
                await this.getExerciseEvaluations();
                return { success: true };
            } catch (error) {
                const message = this.getErrorMessage(error, "Failed to update fitness exercise evaluation");
                this.error = message;
                console.error("Failed to update fitness exercise evaluation:", error);
                return { success: false, message };
            } finally {
                this.loading = false;
            }
        },
        async deleteExerciseEvaluation(id, softDelete = true) {
            this.loading = true;
            this.error = null;
            try {
                await apiDelete(`/sis_api/api/fitness/exercise-evaluations/${id}?softDelete=${softDelete}`, {}, true);
                await this.getExerciseEvaluations();
                return { success: true };
            } catch (error) {
                const message = this.getErrorMessage(error, "Failed to delete fitness exercise evaluation");
                this.error = message;
                console.error("Failed to delete fitness exercise evaluation:", error);
                return { success: false, message };
            } finally {
                this.loading = false;
            }
        },
    },
});
