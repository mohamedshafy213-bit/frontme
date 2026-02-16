import { defineStore } from 'pinia'
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";
import axios from "@/utilities/apiClient";

const BASE_URL = import.meta.env.VITE_ROOT_URL + "hrcycles_api" + "hrcycles_api";

export const useHrAbsEmployeesDetStore = defineStore('hrAbsEmployeesDet', {
  state: () => ({
    hrAbsEmployeesDetData: [],
    isLoading: false,
    error: null
  }),

  getters: {
    getHrAbsEmployeesDetData: (state) => state.hrAbsEmployeesDetData,
    getFilteredHrAbsEmployeesDetData: (state) => () => {
      // Return all data since API already filters by category
      return state.hrAbsEmployeesDetData
    }
  },

  actions: {
    async fetchHrAbsEmployeesDetData(categoryId) {
      this.isLoading = true
      this.error = null

      try {
        //const response = await apiGet(`${BASE_URL}/HR_ABS_EMPLOYEES_DET/GET_HR_ABS_EMPLOYEES_DET_DATA/${categoryId}`)
        const response = await apiGet(`${BASE_URL}/HR_ABS_EMPLOYEES_DET/GET_HR_ABS_EMPLOYEES_DET_DATA/${categoryId}`)
        this.hrAbsEmployeesDetData = response.data
      } catch (error) {
        this.error = error.response?.data?.Message || 'حدث خطأ أثناء تحميل البيانات'
        console.error('Error fetching HR ABS Employees Det data:', error)
        throw error
      } finally {
        this.isLoading = false
      }
    },

    async approveRequest(data, decision, categoryId, notes = null) {
      try {
        const formData = new FormData()
        formData.append('REQ_STEP_APPROVAL_ID', data.REQ_STEP_APPROVAL_ID)
        formData.append('DESICION_FLAG', decision)
        formData.append('REQ_ID', data.REQUEST_ID)

        // Add notes if provided
        if (notes) {
          formData.append('NOTES', notes)
        }

        await apiPost(`${BASE_URL}/HR_ABS_EMPLOYEES_DET/APPROVE`, formData)

        // Refresh the data after approval using the passed categoryId
        await this.fetchHrAbsEmployeesDetData(categoryId)
        
        // Call CreateFromEmpAgazat API after successful approval
        try {
          await apiPost(`sis_api/FinalGradeDetail/CreateFromEmpAgazat/${data.REQUEST_ID}`)
        } catch (error) {
          console.error('فشل في خصم الدرجات من مادة المواظبة', error)
          // Don't throw error here to avoid breaking the approval flow
        }
        
        return { success: true, message: 'تم التصديق بنجاح' }
      } catch (error) {
        const errorMessage = error.response?.data?.Message || 'حدث خطأ أثناء التصديق'
        console.error('Error approving request:', error)
        throw new Error(errorMessage)
      }
    },

    clearError() {
      this.error = null
    },

    async qararnaebhayaa(requestId, empId) {
      try {
        if (!requestId || !empId) {
          console.error("Missing request ID or employee ID");
          return;
        }

        const printUrl = `${BASE_URL}/HR_ABS_EMPLOYEES/PRINT_KrarNa2ebElhay2a_REPORT/${requestId}/${empId}`;

        const response = await axios.get(printUrl, {
          responseType: "blob",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("accessToken") || localStorage.getItem("token")}`,
          },
        });

        const blob = new Blob([response.data], { type: response.data.type });
        const blobUrl = window.URL.createObjectURL(blob);

        const newWindow = window.open(blobUrl, "_blank");



      } catch (error) {
        console.error("Error printing qararnaebhayaa report:", error);
      }
    }
  }
}) 


