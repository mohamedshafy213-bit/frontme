// src/projects/structure/militaryHousing/stores/militaryHousingStore.js
import { defineStore } from "pinia";

export const useMilitaryHousingStore = defineStore("militaryHousing", {
  state: () => ({
    // Flat lists
    battalions: [],
    companies: [],
    platoons: [],

    // Caches للـ master-detail (اختياري في الـ UI)
    companiesByBattalion: {}, // { [battalionId]: Company[] }
    platoonsByCompany: {},    // { [companyId]: Platoon[] }

    loading: false,
  }),

  actions: {
    // =========================
    // Battalion (Swagger كامل)
    // =========================
    async getBattalions() {
      this.loading = true;
      try {
        const response = await apiGet(`/sis_api/Battalion`);
        this.battalions = response.data.objects || response.data || [];
        return this.battalions;
      } catch (error) {
        console.error("Error fetching battalions:", error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async createBattalion(payload) {
      try {
        const response = await apiPost(`/sis_api/Battalion`, payload);
        await this.getBattalions();
        return response.data;
      } catch (error) {
        console.error("Error creating battalion:", error);
        throw error;
      }
    },

    async updateBattalion(payload) {
      try {
        const response = await apiPut(`/sis_api/Battalion`, payload);
        await this.getBattalions();
        return response.data;
      } catch (error) {
        console.error("Error updating battalion:", error);
        throw error;
      }
    },

    async deleteBattalion(id) {
      try {
        const response = await apiDelete(`/sis_api/Battalion/${id}`);

        // تنظيف caches مرتبطة بالكتيبة
        delete this.companiesByBattalion[id];

        await this.getBattalions();
        return response.data;
      } catch (error) {
        console.error("Error deleting battalion:", error);
        throw error;
      }
    },

    // =========================
    // Company (Swagger كامل)
    // =========================
    async getCompanies() {
      this.loading = true;
      try {
        const response = await apiGet(`/sis_api/Company`);
        this.companies = response.data.objects || response.data || [];
        return this.companies;
      } catch (error) {
        console.error("Error fetching companies:", error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async getCompaniesByBattalion(battalionId, force = false) {
  try {
    if (!force && this.companiesByBattalion[battalionId]) {
      return this.companiesByBattalion[battalionId];
    }

    const response = await apiGet(`/sis_api/Company/GetByBattalionId/${battalionId}`);
    const list = response.data.objects || response.data.data || response.data || [];

    this.companiesByBattalion[battalionId] = list;
    return list;
  } catch (error) {
    console.error("Error fetching companies by battalion:", error);
    throw error;
  }
},

    async getCompaniesByUniversity(universityId) {
      this.loading = true;
      try {
        const response = await apiGet(`/sis_api/Company/GetByUniversity/${universityId}`);
        this.companies = response.data.objects || response.data || [];
        return this.companies;
      } catch (error) {
        console.error("Error fetching companies by university:", error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

   async createCompany(payload) {
  try {
    const response = await apiPost(`/sis_api/Company`, payload);

    if (payload?.battalionId != null) {
      this.getCompaniesByBattalion(payload.battalionId, true).catch(() => {});
    }

    return response.data;
  } catch (error) {
    console.error("Error creating company:", error);
    throw error;
  }
},

   async updateCompany(payload) {
  try {
    // مهم: لازم battalionId يكون موجود عشان نعمل refresh للكاش الصحيح
    const bId = payload?.battalionId;
    if (bId == null) {
      console.warn("updateCompany called without battalionId. Pass battalionId to refresh cache correctly.", payload);
    }

    const response = await apiPut(`/sis_api/Company`, payload);

    if (bId != null) this.getCompaniesByBattalion(bId, true).catch(() => {});
    else this.getCompanies().catch(() => {});

    return response.data;
  } catch (error) {
    console.error("Error updating company:", error);
    throw error;
  }
},

   async deleteCompany(id, battalionId = null) {
  try {
    const response = await apiDelete(`/sis_api/Company/${id}`);

    // تنظيف platoons cache لأن companyId == id
    delete this.platoonsByCompany[id];

    if (battalionId != null) this.getCompaniesByBattalion(battalionId, true).catch(() => {});
    else this.getCompanies().catch(() => {});

    return response.data;
  } catch (error) {
    console.error("Error deleting company:", error);
    throw error;
  }
},
    // =========================
    // Platoon (Swagger كامل)
    // =========================
    async getPlatoons() {
      this.loading = true;
      try {
        const response = await apiGet(`/sis_api/Platoon`);
        this.platoons = response.data.objects || response.data || [];
        return this.platoons;
      } catch (error) {
        console.error("Error fetching platoons:", error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async getPlatoonsByCompany(companyId, force = false) {
      try {
        if (!force && this.platoonsByCompany[companyId]) {
          return this.platoonsByCompany[companyId];
        }

        const response = await apiGet(`/sis_api/Platoon/GetByCompanyId/${companyId}`);
        const list = response.data.objects || response.data.data || response.data || [];

        this.platoonsByCompany[companyId] = list;
        return list;
      } catch (error) {
        console.error("Error fetching platoons by company:", error);
        throw error;
      }
    },

    async getPlatoonsByBattalion(battalionId) {
      this.loading = true;
      try {
        const response = await apiGet(`/sis_api/Platoon/GetByBattalion/${battalionId}`);
        this.platoons = response.data.objects || response.data || [];
        return this.platoons;
      } catch (error) {
        console.error("Error fetching platoons by battalion:", error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async getPlatoonsByUniversity(universityId) {
      this.loading = true;
      try {
        const response = await apiGet(`/sis_api/Platoon/GetByUniversity/${universityId}`);
        this.platoons = response.data.objects || response.data || [];
        return this.platoons;
      } catch (error) {
        console.error("Error fetching platoons by university:", error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async createPlatoon(payload) {
  try {
    const response = await apiPost(`/sis_api/Platoon`, payload);

    if (payload?.companyId != null) {
      this.getPlatoonsByCompany(payload.companyId, true).catch(() => {});
    } else {
      this.getPlatoons().catch(() => {});
    }

    return response.data;
  } catch (error) {
    console.error("Error creating platoon:", error);
    throw error;
  }
},

   async updatePlatoon(payload) {
  try {
    const response = await apiPut(`/sis_api/Platoon`, payload);

    if (payload?.companyId != null) {
      this.getPlatoonsByCompany(payload.companyId, true).catch(() => {});
    } else {
      this.getPlatoons().catch(() => {});
    }

    return response.data;
  } catch (error) {
    console.error("Error updating platoon:", error);
    throw error;
  }
},

   async deletePlatoon(id, companyId = null) {
  try {
    const response = await apiDelete(`/sis_api/Platoon/${id}`);

    if (companyId != null) {
      this.getPlatoonsByCompany(companyId, true).catch(() => {});
    } else {
      this.getPlatoons().catch(() => {});
    }

    return response.data;
  } catch (error) {
    console.error("Error deleting platoon:", error);
    throw error;
  }
},

    // =========================
    // Helpers
    // =========================
    clearCaches() {
      this.companiesByBattalion = {};
      this.platoonsByCompany = {};
    },
  },
});
