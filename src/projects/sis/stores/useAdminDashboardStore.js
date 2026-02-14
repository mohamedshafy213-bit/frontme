import { defineStore } from "pinia";
import { apiGet } from "@/utilities/fetchApi.js";

export const useAdminDashboardStore = defineStore("adminDashboard", {
  state: () => ({
    kpis: null,
    enrollmentTrend: [],
    gpaDistribution: [],
    demographics: null,
    levelPerformance: [],
    loading: {
      kpis: false,
      enrollmentTrend: false,
      gpaDistribution: false,
      demographics: false,
      levelPerformance: false,
    },
  }),
  getters: {
    getKpis: (state) => state.kpis,
  },
  actions: {
    async fetchKpis(params = {}) {
      this.loading.kpis = true;
      try {
        const response = await apiGet("sis_api/AdminDashboard/KPIs", params);
        if (response.data.isDone && response.data.singleObject) {
          this.kpis = response.data.singleObject;
        }
      } finally {
        this.loading.kpis = false;
      }
    },
    async fetchEnrollmentTrend(params = {}) {
      this.loading.enrollmentTrend = true;
      try {
        const response = await apiGet("sis_api/AdminDashboard/EnrollmentTrend", params);
        if (response.data.isDone && response.data.singleObject) {
          // The guide says singleObject for all endpoints, but array data might be in different fields?
          // Guide says: Access the actual data via the `singleObject` field, not `data`.
          // But for charts it returns lists.
          // let's assume standard response structure where lists might be in singleObject or a specific field if it's a wrapper.
          // Guide example 1.2: "data": [ ... ] -> which corresponds to singleObject in standard response format description
          this.enrollmentTrend = response.data.singleObject;
        }
      } finally {
        this.loading.enrollmentTrend = false;
      }
    },
    async fetchGpaDistribution(params = {}) {
      this.loading.gpaDistribution = true;
      try {
        const response = await apiGet("sis_api/AdminDashboard/GPADistribution", params);
        if (response.data.isDone && response.data.singleObject) {
          this.gpaDistribution = response.data.singleObject;
        }
      } finally {
        this.loading.gpaDistribution = false;
      }
    },
    async fetchDemographics(params = {}) {
      this.loading.demographics = true;
      try {
        const response = await apiGet("sis_api/AdminDashboard/Demographics", params);
        if (response.data.isDone && response.data.singleObject) {
          this.demographics = response.data.singleObject;
        }
      } finally {
        this.loading.demographics = false;
      }
    },
    async fetchLevelPerformance(params = {}) {
      this.loading.levelPerformance = true;
      try {
        const response = await apiGet(`sis_api/AdminDashboard/LevelPerformance?semesterId=${params.semesterId}`);
        if (response.data.isDone && response.data.singleObject) {
          this.levelPerformance = response.data.singleObject;
        }
      } finally {
        this.loading.levelPerformance = false;
      }
    },
  },
});
