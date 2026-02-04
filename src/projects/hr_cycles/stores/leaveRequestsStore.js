import { defineStore } from "pinia";
import axios from "@/axios";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";
const BASE_URL = import.meta.env.VITE_ROOT_URL + "hrcycles_api" + "hrcycles_api";

export const useLeaveRequestsStore = defineStore("leaveRequestsStore", {
    // State: The data of your application
    state: () => ({
        validate_agaza: null,
        edit_data: null,
        emp_c: null,
        getDefaultState: function () {
            return {};
        },
    }),
    // Getters: Compute derived state based on the current state
    getters: {},

    // Actions: Functions to execute side effects and update the state
    actions: {
        GET_LOOKUP_ABS_STEPS(id) {
            return new Promise((resolve, reject) => {
                apiPost(`${BASE_URL}/HR_ABS_EMPLOYEES/GET_LOOKUP_ABS_STEPS/${id}`)
                    .then((response) => {
                        resolve(response);
                    })
                    .catch((error) => {
                        reject(error);
                    });
            });
        },
        addLeaveRequest(payload) {
            return new Promise((resolve, reject) => {
                apiPost(`${BASE_URL}/HR_ABS_EMPLOYEES/ADD_HR_ABS_EMPLOYEES`, payload)
                    .then((response) => {
                        resolve(response);
                        
                    })
                    .catch((error) => {
                        reject(error);
                    });
            });
        },
        fetchLeaveRequests(id) { 
            return new Promise((resolve, reject) => {
                apiPost(`${BASE_URL}/HR_ABS_EMPLOYEES/GET_HR_ABS_EMPLOYEES_DATA/${id}`,{},false)
                    .then((response) => {
                        resolve(response);
                    })
                    .catch((error) => {
                        reject(error);
                    });
            });
        },
        fetchAllLeaveRequests(id) { 
            return new Promise((resolve, reject) => {
                apiGet(`${BASE_URL}/HR_ABS_EMPLOYEES/GET_ALL_HR_ABS_EMPLOYEES_DATA/${id}`)
                    .then((response) => {
                        resolve(response);
                    })
                    .catch((error) => {
                        reject(error);
                    });
            });
        },
        async deleteLeaveRequest(Id) {
            try {
                const response = await apiDelete(
                    `${BASE_URL}/HR_ABS_EMPLOYEES/DELETE_HR_ABS_EMPLOYEES_DATA/${Id}`
                );
                return response.data;
            } catch (error) {
                console.error("Error deleting user:", error);
                throw error;
            }
        },

        async GET_HR_ABS_EMPLOYEES_DATA_DET(Id) {
            try {
                const response = await apiPost(`${BASE_URL}/HR_ABS_EMPLOYEES/GET_HR_ABS_EMPLOYEES_DATA_DET/${Id}`,{},false);
                this.emp_c = response.data;
                return this.emp_c;
            } catch (error) {
                console.error("Error deleting user:", error);
                throw error;
            }
        },
        async getRequiredEmployeesForDet(workCatId, empSerial, approvalSteps) {
            try {
              const response = await apiPost(
                `${BASE_URL}/HrWorkCycleEmployee/GetRequiredEmployeesForDet`,
                {
                  workCatId: workCatId,
                  empSerial: empSerial,
                  approvalSteps: approvalSteps
                },false
              );
              // Return the full response data which contains EmployeesByStep structure
              return response.data;
            } catch (error) {
              console.error("Error fetching required employees:", error);
              return { EmployeesByStep: {} };
            }
          },
          
        async GET_AGAZA_APPLIES_DATA() {
            try {
                const response = await apiGet(`${BASE_URL}/HrAgazaApply/getAgazaApplydata`);
                this.validate_agaza = response.data;
                return response.data;
            } catch (error) {
                console.error("Error deleting user:", error);
                throw error;
            }
        },

        async EDIT_HR_ABS_EMPLOYEES_DATA(formData, id) {
            try {
                const response = await apiPost(`${BASE_URL}/HR_ABS_EMPLOYEES/EDIT_HR_ABS_EMPLOYEES_DATA/${id}`, formData);
                return response.data;
            } catch (error) {
                console.error("Error deleting user:", error);
                throw error;
            }
        },

        async getEmployeeAgazaBalance(employeeId) {
            try {
                const response = await apiGet(`${BASE_URL}/HR_ABS_EMPLOYEES/GetEmployeeAgazaBalance/${employeeId}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching employee agaza balance:", error);
                throw error;
            }
        },

        async fetchEmployeesOnVacation() {
            try {
                    const response = await apiGet(`${BASE_URL}/HR_ABS_EMPLOYEES/GetEmployeesOnVacation`);
                return response;
            } catch (error) {
                console.error("Error fetching employees on vacation:", error);
                throw error;
            }
        },

        async interruptVacation(requestId) {
            try {
                // Ensure requestId is a number (decimal) as expected by the API
                const numericRequestId = typeof requestId === 'string' ? parseFloat(requestId) : requestId;
                
                const response = await apiPost(
                    `${BASE_URL}/HR_ABS_EMPLOYEES/InterruptVacation/${numericRequestId}`,
                    {}
                );
                return response.data;
            } catch (error) {
                console.error("Error interrupting vacation:", error);
                throw error;
            }
        },

        async getInterruptRequests(agazaRequestId = null) {
            try {
                const params = agazaRequestId ? `?agazaRequestId=${agazaRequestId}` : '';
                const response = await apiGet(`${BASE_URL}/HR_ABS_EMPLOYEES/GetInterruptRequests${params}`);
                return response.data;
            } catch (error) {
                console.error("Error fetching interrupt requests:", error);
                throw error;
            }
        },

        async addInterruptRequest(agazaRequestId, notes = null) {
            try {
                // Create FormData for [FromForm] parameters
                const formData = new FormData();
                formData.append("agazaRequestId", agazaRequestId.toString());
                if (notes) {
                    formData.append("notes", notes);
                }
                
                const response = await apiPost(
                    `${BASE_URL}/HR_ABS_EMPLOYEES/AddInterruptRequest`,
                    formData
                );
                return response.data;
            } catch (error) {
                console.error("Error adding interrupt request:", error);
                throw error;
            }
        },

        async makeInterruptDecision(interruptRequestId, isAccepted) {
            try {
                // Create FormData for [FromForm] parameter
                const formData = new FormData();
                formData.append("isAccepted", isAccepted.toString());
                
                const response = await apiPost(
                    `${BASE_URL}/HR_ABS_EMPLOYEES/InterruptVacation/${interruptRequestId}`,
                    formData
                );
                return response.data;
            } catch (error) {
                console.error("Error making interrupt decision:", error);
                throw error;
            }
        },

async printReport(requestId, categoryId) {
    try {
        let endpoint = '';
        
        // Determine the endpoint based on categoryId
        switch (categoryId) {
            case 1:
                endpoint = `PRINT_AGAZA_REPORT`;
                break;
            case 2:
                endpoint = `PRINT_MA2MORYA_REPORT`;
                break;
            case 3:
                endpoint = `PRINT_EYADA_REPORT`;
                break;
            default:
                endpoint = `PRINT_AGAZA_REPORT`;
        }
        
        const printUrl = `${BASE_URL}/HR_ABS_EMPLOYEES/${endpoint}/${requestId}`;

        const response = await axios.get(printUrl, {
            responseType: "blob",
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
        });

        const blob = new Blob([response.data], { type: response.data.type });
        const blobUrl = window.URL.createObjectURL(blob);

        const newWindow = window.open(blobUrl, "_blank");

        if (!newWindow) {
            window.URL.revokeObjectURL(blobUrl);
            return;
        }

        setTimeout(() => {
            window.URL.revokeObjectURL(blobUrl);
        }, 1000);

    } catch (error) {
        console.error("Error:", error);
    }
},

async printWorkReturnReport(empId, agazaId) {
    try {
        if (!empId || !agazaId) {
            console.error("Missing employee ID or request ID");
            return;
        }
        
        const printUrl = `${BASE_URL}/HR_ABS_EMPLOYEES/PRINT_ReceiveWork_REPORT/${empId}/${agazaId}`;

        const response = await axios.get(printUrl, {
            responseType: "blob",
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
        });

        const blob = new Blob([response.data], { type: response.data.type });
        const blobUrl = window.URL.createObjectURL(blob);

        const newWindow = window.open(blobUrl, "_blank");

        if (!newWindow) {
            window.URL.revokeObjectURL(blobUrl);
            return;
        }

        setTimeout(() => {
            window.URL.revokeObjectURL(blobUrl);
        }, 1000);

    } catch (error) {
        console.error("Error printing work return report:", error);
    }
},

async printAgazaWogobyaReport(requestId, empId) {
    try {
        if (!requestId || !empId) {
            console.error("Missing request ID or employee ID");
            return;
        }
        
                const printUrl = `${BASE_URL}/HR_ABS_EMPLOYEES/PRINT_AgazaWogobya_REPORT/${requestId}/${empId}`;

        const response = await axios.get(printUrl, {
            responseType: "blob",
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
        });

        const blob = new Blob([response.data], { type: response.data.type });
        const blobUrl = window.URL.createObjectURL(blob);

        const newWindow = window.open(blobUrl, "_blank");

        if (!newWindow) {
            window.URL.revokeObjectURL(blobUrl);
            return;
        }

        setTimeout(() => {
            window.URL.revokeObjectURL(blobUrl);
        }, 1000);

    } catch (error) {
        console.error("Error printing agaza wogobya report:", error);
    }
}

    },
});

