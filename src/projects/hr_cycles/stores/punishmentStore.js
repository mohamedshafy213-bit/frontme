import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";
import axios from "@/utilities/apiClient";

const BASE_URL = import.meta.env.VITE_ROOT_URL + "hrcycles_api/" + "hrcycles_api";
const AUTH_TOKEN = localStorage.getItem('accessToken')
  ? `Bearer ${localStorage.getItem('accessToken')}`
  : null;

export const usePunishmentStore = defineStore("usePunishmentStore", {
  state: () => ({
    PunishmentData: [],
    PunishmentDetailsData: [],
    PunishmentTypesData: [],
    EmployeesData: [],
    CrimeCodesData: [],
    SectionsData: [],
    loading: false,
    error: null,
    loadingEmployees: false,
    loadingCrimeCodes: false,
    loadingSections: false,
    employeesLoaded: false,
    crimeCodesLoaded: false,
    sectionsLoaded: false,
  }),

  getters: {
    getPunishmentData() {
      return this.PunishmentData;
    },

    getPunishmentDetailsData() {
      return this.PunishmentDetailsData;
    },

    getPunishmentTypesData() {
      return this.PunishmentTypesData;
    },

    getEmployeesData() {
      return this.EmployeesData;
    },

    getCrimeCodesData() {
      return this.CrimeCodesData;
    },

    getSectionsData() {
      return this.SectionsData;
    },

    isLoading() {
      return this.loading;
    },

    isLoadingEmployees() {
      return this.loadingEmployees;
    },

    isLoadingCrimeCodes() {
      return this.loadingCrimeCodes;
    },

    isLoadingSections() {
      return this.loadingSections;
    },

    getError() {
      return this.error;
    }
  },

  actions: {
    // Set loading state
    setLoading(state) {
      this.loading = state;
    },

    // Set error state
    setError(error) {
      this.error = error;
    },

    // Clear error
    clearError() {
      this.error = null;
    },

    // Get all punishments
    async getPunishments() {
      try {
        this.setLoading(true);
        this.clearError();
        const response = await apiGet(`${BASE_URL}/PunishData`);
        const rawData = response.data.listOfObjects || response.data.objects || [];

        this.PunishmentData = rawData.map(item => ({
          id: item.ID,
          emp_serial: item.EMP_SERIAL,
          empName: item.EMP_NAME,
          crimeCodeId: item.CRIME_CODE_ID,
          crimeName: item.CRIME_NAME,
          actionDate: item.CRIME_DATE,
          decisionNumber: item.DECISION_NO,
          decisionDate: item.DECISION_DATE,
          crimeTxt: item.NOTES,
          PUNISHER_ID: item.PUNISHER_ID || null,
          PUNISHER_NAME: item.PUNISHER_NAME || null,
          sectionId: item.SECTION_ID || null,
          sectionName: item.SECTION_NAME || null,
          isCanceled: item.IS_CANCELLED === 1,
          isSettled: item.IS_SETTLED === 1,
          status: item.IS_CANCELLED === 1 ? "مرفوع" : (item.IS_SETTLED === 1 ? "معدل" : "نشط"),
          deptName: item.DEPT_NAME,
          cancelDate: item.CANCEL_DECISION_DATE,
          cancelKararNo: item.CANCEL_DECISION_NO,
          cancelKararDate: item.CANCEL_DECISION_DATE,
          cancelReason: item.CANCEL_REASON,
          settledDate: item.SETTLEMENT_DECISION_DATE,
          settlementDecisionNo: item.SETTLEMENT_DECISION_NO,
          settlementNotes: item.SETTLEMENT_NOTES
        }));

        return this.PunishmentData;
      } catch (error) {
        console.error("Error fetching punishments:", error);
        this.setError("فشل في جلب بيانات العقوبات");
        return [];
      } finally {
        this.setLoading(false);
      }
    },

    // Get crime codes
    async getCrimeCodes() {
      try {
        this.loadingCrimeCodes = true;
        this.clearError();
        const response = await apiGet(`${BASE_URL}/CrimeCode`);
        const data = response.data.listOfObjects || response.data.objects || [];
        this.CrimeCodesData = data.map(code => ({
          id: code.ID,
          name: code.CRIME_NAME,
          crimeNo: code.CRIME_NO
        }));
        this.crimeCodesLoaded = true;
        return this.CrimeCodesData;
      } catch (error) {
        console.error("Error fetching crime codes:", error);
        this.setError("فشل في جلب بيانات الجرائم");
        return [];
      } finally {
        this.loadingCrimeCodes = false;
      }
    },

    // Get sections
    async getSections(searchTerm = '', forceRefresh = false) {
      if (this.loadingSections || (this.sectionsLoaded && !searchTerm && !forceRefresh)) {
        return this.SectionsData;
      }

      try {
        this.loadingSections = true;
        this.clearError();

        const response = await apiGet(`${BASE_URL}/PunishData/GetPeriods`);

        const data = response.data.listOfObjects || response.data.objects || response.data || [];

        if (!searchTerm) {
          this.SectionsData = data.map(section => ({
            id: Number(section.Id || section.id),
            name: section.Title || section.title
          }));
          this.sectionsLoaded = true;
          return this.SectionsData;
        }

        return data.map(section => ({
          id: Number(section.ID || section.id),
          name: section.Title || section.title
        })).filter(section => 
          section.name?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      } catch (error) {
        console.error("Error fetching sections:", error);
        this.setError("فشل في جلب بيانات الطوابير");
        return [];
      } finally {
        this.loadingSections = false;
      }
    },

    // Get employees from Persons view (replaces gRPC call)
    async getEmployees(searchTerm = '', forceRefresh = false) {
      if (this.loadingEmployees || (this.employeesLoaded && !searchTerm && !forceRefresh)) {
        return this.EmployeesData;
      }

      try {
        this.loadingEmployees = true;
        this.clearError();

        const response = await apiGet(`${BASE_URL}/PunishData/GetEmployees`);

        const data = response.data.listOfObjects || response.data.objects || response.data || [];
        const employeeList = data.singleObject?.employees || data || [];

        if (!searchTerm) {
          this.EmployeesData = employeeList.map(emp => ({
            id: emp.EMP_SERIAL,
            fullName: emp.EMP_N,
            nationalId: emp.NATIONAL_ID
          }));
          this.employeesLoaded = true;
          return this.EmployeesData;
        }

        return employeeList.map(emp => ({
          id: emp.EMP_SERIAL,
          fullName: emp.EMP_N,
          nationalId: emp.NATIONAL_ID
        }));
      } catch (error) {
        console.error("Error fetching employees:", error);
        this.setError("فشل في جلب بيانات الموظفين");
        return [];
      } finally {
        this.loadingEmployees = false;
      }
    },

    // Get punishment details by crime id
    async getPunishmentDetails(crimeId) {
      try {
        this.setLoading(true);
        this.clearError();

        const response = await apiGet(`${BASE_URL}/PunishDataDetail/GetPunishDataDetail/${crimeId}`);

        const data = response.data.listOfObjects || response.data.objects || [];

        this.PunishmentDetailsData = data.map(item => ({
          id: item.ID || item.id,
          punishDataId: item.PUNISH_DATA_ID || item.punishDataId,
          actionCodeId: item.ACTION_CODE_ID || item.actionCodeId,
          actionName: item.ACTION_NAME || item.actionName,
          days: item.DAYS ?? item.days ?? item.DURATION ?? item.duration ?? 0,
          hours: item.HOURS ?? item.hours ?? 0,
          mins: item.MINS ?? item.mins ?? 0,
          expiryDate: item.EXPIRY_DATE || item.expiryDate,
          punishDataDetailDate: item.INSERT_DATE || item.punishDataDetailDate, // For history sorting
          isExpired: item.IS_EXPIRED || item.isExpired || false,
          notes: item.NOTES || item.notes
        }));

        return this.PunishmentDetailsData;
      } catch (error) {
        console.error("Error fetching punishment details:", error);
        this.setError("فشل في جلب تفاصيل العقوبة");
        return {
          punishDataDetails: [],
        };
      } finally {
        this.setLoading(false);
      }
    },

    // Get punishment history
    async getPunishmentHistory(punishmentId) {
      try {
        this.setLoading(true);
        this.clearError();
        const response = await apiGet(`${BASE_URL}/PunishDataDetailEdited/GetByPunishDetailId/${punishmentId}`);
        const data = response.data.listOfObjects || response.data.objects || response.data || [];
        return data.map(item => ({
          id: item.ID || item.id,
          punishDataId: item.PUNISH_DATA_ID || item.punishDataId,
          actionCodeId: item.ACTION_CODE_ID || item.actionCodeId,
          actionName: item.ACTION_NAME || item.actionName,
          days: item.DAYS ?? item.days ?? item.DURATION ?? item.duration ?? 0,
          hours: item.HOURS ?? item.hours ?? 0,
          mins: item.MINS ?? item.mins ?? 0,
          punishDataDetailDate: item.INSERT_DATE || item.punishDataDetailDate,
          notes: item.NOTES || item.notes
        }));
      } catch (error) {
        console.error("Error fetching punishment history:", error);
        this.setError("فشل في جلب تاريخ العقوبة");
        return [];
      } finally {
        this.setLoading(false);
      }
    },

    // Get punishment types for dropdown
    async getPunishmentTypes() {
      try {
        this.setLoading(true);
        this.clearError();
        const response = await apiGet(`${BASE_URL}/ActionCode/ActionCodeWithDetails`);
        const data = response.data.listOfObjects || response.data.objects || [];
        this.PunishmentTypesData = data.map(item => ({
          id: item.ID || item.id,
          name: item.ACTION_NAME || item.actionName || item.name,
          hasValue: item.HAS_VALUE || item.hasValue || item.has_value || false,
          isPeriod: item.IS_PERIOD || item.isPeriod || item.is_period || false,
          details: item.Details || item.details || [],
          // Direct fields from the API that we need for SIS grade deduction
          DEGREE: item.DEGREE,
          COURSE_ID: item.COURSE_ID,
          COURSE_NAME: item.COURSE_NAME || item.courseName,
        }));
        return this.PunishmentTypesData;
      } catch (error) {
        console.error("Error fetching punishment types:", error);
        this.setError("فشل في جلب أنواع العقوبات");
        return [];
      } finally {
        this.setLoading(false);
      }
    },

    // Create punishment (for add mode)
    async createPunishment(data) {
      try {
        this.setLoading(true);
        this.clearError();
        const payload = {
          EMP_SERIAL: Number(data.emp_serial),
          CRIME_CODE_ID: data.crimeCodeId,
          NOTES: data.crimeTxt,
          DECISION_NO: data.decisionNumber ? String(data.decisionNumber) : null,
          CRIME_DATE: data.actionDate,
          PUNISHER_ID: data.PUNISHER_ID || null,
          SECTION_ID: data.sectionId || null,
          IS_CANCELLED: data.isCanceled ? 1 : 0,
          IS_SETTLED: data.isSettled ? 1 : 0
        };

        const response = await apiPost(`${BASE_URL}/PunishData/AddPunishData`, payload);

        // Map back for optimistic update
        const newItem = response.data.singleObject || response.data;
        const mappedItem = {
          id: newItem.ID,
          emp_serial: newItem.EMP_SERIAL,
          empName: newItem.EMP_NAME,
          crimeCodeId: newItem.CRIME_CODE_ID,
          crimeName: newItem.CRIME_NAME,
          actionDate: newItem.CRIME_DATE,
          decisionNumber: newItem.DECISION_NO,
          crimeTxt: newItem.NOTES,
          PUNISHER_ID: newItem.PUNISHER_ID || null,
          PUNISHER_NAME: newItem.PUNISHER_NAME || null,
          isCanceled: newItem.IS_CANCELLED === 1,
          isSettled: newItem.IS_SETTLED === 1,
          status: newItem.IS_CANCELLED === 1 ? "مرفوع" : (newItem.IS_SETTLED === 1 ? "معدل" : "نشط")
        };

        this.PunishmentData.unshift(mappedItem);

        return response.data;
      } catch (error) {
        console.error("Error creating punishment:", error);
        this.setError("فشل في إضافة العقوبة");
        throw error;
      } finally {
        this.setLoading(false);
      }
    },

    // Update punishment
    async updatePunishment(data) {
      try {
        this.setLoading(true);
        this.clearError();
        const payload = {
          ID: data.id,
          EMP_SERIAL: Number(data.emp_serial),
          CRIME_CODE_ID: data.crimeCodeId,
          NOTES: data.crimeTxt,
          DECISION_NO: data.decisionNumber ? String(data.decisionNumber) : null,
          CRIME_DATE: data.actionDate,
          PUNISHER_ID: data.PUNISHER_ID || null,
          SECTION_ID: data.sectionId || null,
          IS_CANCELLED: data.isCanceled ? 1 : 0,
          IS_SETTLED: data.isSettled ? 1 : 0,
          CANCEL_DECISION_NO: data.cancelKararNo,
          CANCEL_DECISION_DATE: data.cancelKararDate,
          CANCEL_REASON: data.cancelReason
        };

        const response = await apiPut(`${BASE_URL}/PunishData`, payload);

        // Update local state
        const index = this.PunishmentData.findIndex(p => p.id === data.id);
        if (index !== -1) {
          this.PunishmentData[index] = { ...this.PunishmentData[index], ...data };
        }

        return response.data;
      } catch (error) {
        console.error("Error updating punishment:", error);
        this.setError("فشل في تحديث العقوبة");
        throw error;
      } finally {
        this.setLoading(false);
      }
    },

    // Add new punishment detail
    async addPunishment(data) {
      try {
        this.setLoading(true);
        this.clearError();
        const response = await apiPost(`${BASE_URL}/PunishDataDetail/AddDetail`, data);

        // Refresh the punishment details for the specific employee and crime
        if (data.empId && data.crimeId) {
          await this.getPunishmentDetails(data.empId, data.crimeId);
        }

        return response.data;
      } catch (error) {
        console.error("Error adding punishment:", error);
        this.setError("فشل في إضافة العقوبة");
        throw error;
      } finally {
        this.setLoading(false);
      }
    },

    // Update punishment detail
    async updatePunishmentDetail(id, data) {
      try {
        let sentData = {
          id: id,
          ...data
        };
        this.setLoading(true);
        this.clearError();
          const response = await apiPut(`${BASE_URL}/PunishDataDetail`, sentData);

        // Refresh the punishment details for the specific employee and crime
        if (data.empId && data.crimeId) {
          await this.getPunishmentDetails(data.empId, data.crimeId);
        }

        return response.data;
      } catch (error) {
        console.error("Error updating punishment:", error);
        this.setError("فشل في تحديث العقوبة");
        throw error;
      } finally {
        this.setLoading(false);
      }
    },

    // Delete punishment detail
    async deletePunishmentDetail(id) {
      try {
        this.setLoading(true);
        this.clearError();
        const response = await apiDelete(`${BASE_URL}/PunishDataDetail/${id}`);

        return response.data;
      } catch (error) {
        console.error("Error deleting punishment:", error);
        this.setError("فشل في حذف العقوبة");
        throw error;
      } finally {
        this.setLoading(false);
      }
    },

    // Get courses by type flags (SIS API - e.g. isAttendance for fallback deduction)
    async getCoursesByTypeFlags(flags) {
      try {
        const response = await apiPost(
          "/sis_api/Course/ByTypeFlags",
          flags,
          false
        );
        return (
          response?.data?.listOfObjects ||
          response?.data?.objects ||
          response?.data ||
          []
        );
      } catch (error) {
        console.error("Error fetching courses by type flags:", error);
        return [];
      }
    },

    // Get current course degree (SIS API - for punishment degree validation)
    async getCurrentCourseDegree(empSerial, courseId) {
      if (!empSerial || !courseId) return null;
      try {
        const response = await apiPost(
          "/sis_api/FinalGrade/GetCurrentDegree",
          { empSerial: Number(empSerial), courseId: Number(courseId) },
          false
        );
        const degree =
          response?.data?.singleObject?.degree ??
          response?.data?.degree ??
          null;
        return degree != null ? Number(degree) : null;
      } catch (error) {
        console.error("Error fetching current course degree:", error);
        return null;
      }
    },

    // Create final grade detail from discipline action (SIS API)
    async createFinalGradeFromDisciplineAction(payload) {
      try {
        await apiPost(
          "/sis_api/FinalGradeDetail/CreateFromDisciplineAction",
          payload,
          false
        );
      } catch (error) {
        console.error(
          "فشل في استدعاء خدمة CreateFromDisciplineAction لخصم الدرجات",
          error
        );
        throw error;
      }
    },

    // Delete punishment
    async deletePunishment(id) {
      try {
        this.setLoading(true);
        this.clearError();
        const response = await apiDelete(`${BASE_URL}/PunishData/${id}`);

        return response.data;
      } catch (error) {
        console.error("Error deleting punishment:", error);
        this.setError("فشل في حذف العقوبة");
        throw error;
      } finally {
        this.setLoading(false);
      }
    },

    // Clear expired punishments
    async clearExpired(fromDate, toDate) {
      try {
        this.setLoading(true);
        this.clearError();
        const response = await apiPost(`${BASE_URL}/PunishDataDetail/ClearExpired`, {
          fromDate: fromDate,
          toDate: toDate
        });

        return response.data;
      } catch (error) {
        console.error("Error clearing expired punishments:", error);
        this.setError("فشل في محو الجزائات المنتهية");
        throw error;
      } finally {
        this.setLoading(false);
      }
    },

    // Print report
    async print(fromDate, toDate) {
      try {
        console.log("Starting print...", fromDate, toDate);
        this.setLoading(true);
        this.clearError();

        const response = await axios.post(
          `${BASE_URL}/PunishDataDetail/PrintReport`,
          { fromDate, toDate },
          {
            responseType: 'blob',
            headers: {
              'Authorization': AUTH_TOKEN
            }
          }
        );

        // Create blob and open in new tab
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const pdfUrl = URL.createObjectURL(blob);

        window.open(pdfUrl, '_blank');
      }
      catch (error) {
        console.error("Error printing report:", error);
        this.setError("فشل في طباعة التقرير");
        throw error;
      }
      finally {
        this.setLoading(false);
      }
    },

    // Print Excel report
    async printExcel(fromDate, toDate) {
      try {
        this.setLoading(true);
        this.clearError();
        console.log("Starting print Excel...", fromDate, toDate);

        const response = await axios.post(
            `${BASE_URL}/PunishDataDetail/PrintReportExcel`,
          { fromDate, toDate },
          {
            responseType: 'blob',
            headers: {
              'Authorization': AUTH_TOKEN,
              'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/octet-stream, application/pdf, text/plain, application/json'
            }
          }
        );

        const ctHeader = response.headers && (response.headers['content-type'] || response.headers['Content-Type']);
        const contentType = ctHeader ? String(ctHeader).toLowerCase() : '';

        // If server returned a PDF, open it directly
        if (contentType.includes('application/pdf')) {
          const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
          const pdfUrl = URL.createObjectURL(pdfBlob);
          window.open(pdfUrl, '_blank');
          return;
        }

        // If server returned JSON or text, show error instead of downloading corrupt Excel
        if (contentType.includes('application/json') || contentType.includes('text/')) {
          try {
            const text = await response.data.text();
            let message = text;
            try {
              const json = JSON.parse(text);
              message = json.message || json.error || JSON.stringify(json);
            } catch (_) { }
            this.setError(message || "فشل في طباعة التقرير اكسل");
            return;
          } catch (_) {
            this.setError("فشل في طباعة التقرير اكسل");
            return;
          }
        }

        // Validate the XLSX (ZIP) signature 'PK' to avoid corrupt files
        const buffer = await response.data.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const isZip = bytes.length >= 2 && bytes[0] === 0x50 && bytes[1] === 0x4B; // 'P''K'
        if (!isZip) {
          // If it's a PDF signature, open as PDF
          const isPdf = bytes.length >= 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46; // %PDF
          if (isPdf) {
            const pdfBlob = new Blob([buffer], { type: 'application/pdf' });
            const pdfUrl = URL.createObjectURL(pdfBlob);
            window.open(pdfUrl, '_blank');
            return;
          }
          this.setError("الملف المستلم ليس ملف إكسل صالحًا.");
          return;
        }

        const excelBlob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

        let filename = `punishmentsDeactivation-report-${new Date().toISOString().split('T')[0]}.xlsx`;
        const disposition = response.headers && (response.headers['content-disposition'] || response.headers['Content-Disposition']);
        if (disposition) {
          const filenameMatch = /filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i.exec(disposition);
          const rawName = filenameMatch ? (filenameMatch[1] || filenameMatch[2]) : null;
          if (rawName) {
            try {
              filename = decodeURIComponent(rawName);
            } catch (_) {
              filename = rawName;
            }
          }
        }

        const url = URL.createObjectURL(excelBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
      catch (error) {
        console.error("Error printing Excel report:", error);
        this.setError("فشل في طباعة التقرير اكسل");
        throw error;
      }
      finally {
        this.setLoading(false);
      }
    },

    // Reset store state
    resetStore() {
      this.PunishmentData = [];
      this.PunishmentDetailsData = [];
      this.PunishmentTypesData = [];
      this.EmployeesData = [];
      this.CrimeCodesData = [];
      this.SectionsData = [];
      this.loading = false;
      this.loadingEmployees = false;
      this.loadingCrimeCodes = false;
      this.loadingSections = false;
      this.employeesLoaded = false;
      this.crimeCodesLoaded = false;
      this.sectionsLoaded = false;
      this.error = null;
    }
  },
});
