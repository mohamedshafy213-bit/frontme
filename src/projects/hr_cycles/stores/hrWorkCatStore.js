import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

const BASE_URL = import.meta.env.VITE_ROOT_URL + "hrcycles_api" + "hrcycles_api";

export const useHrWorkCatStore = defineStore("hrWorkCatStore", {
    state: () => ({
        catagories: [],
        catagorySelected: {},
        hrWorkCycleEmployees: [],
        employees: [],
        allAssignedEmployees: [],
        workCatEmps: [],
        loading: false,
        error: null,
    }),
    actions: {
        setCatagorySelected(catagory) {
            try {
                this.catagorySelected = catagory;
            } catch (error) {
                console.error("Error setting category:", error);
                throw error;
            }
        },
        getCatagorySelected() {
            try {
                return this.catagorySelected;
            } catch (error) {
                console.error("Error getting category:", error);
                throw error;
            }
        },

        async createCategory(payload) {
            this.loading = true;
            this.error = null;

            try {
                const response = await apiPost(
                    `${BASE_URL}/HrWorkCycleCat/AddHrWorkCycleCat`,
                    payload
                );

                await this.getCategories();

                return response.data;
            } catch (error) {
                this.error = error.message || "Error creating category";
                console.error("Error creating category:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        async getCategories() {
            this.loading = true;
            this.error = null;

            try {
                const response = await apiGet(
                    `${BASE_URL}/HrWorkCycleCat/GetAllHrWorkCycleCat`
                );
                this.catagories = response.data.listOfObjects || [];
                return this.catagories;
            } catch (error) {
                this.error = error.message || "Error getting categories";
                console.error("Error getting categories:", error);
                this.catagories = [];
                throw error;
            } finally {
                this.loading = false;
            }
        },

        async deleteCategory(categoryId) {
            this.loading = true;
            this.error = null;

            try {
                await apiDelete(
                    `${BASE_URL}/HrWorkCycleCat/DeleteHrWorkCycleCat/${categoryId}`
                );

                this.catagories = this.catagories.filter(x => x.ID !== categoryId);

                return true;
            } catch (error) {
                this.error = error.message || "Error deleting category";
                console.error("Error deleting category:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        async updateCategory(id, payload) {
            this.loading = true;
            this.error = null;

            try {
                const response = await apiPut(
                    `${BASE_URL}/HrWorkCycleCat/UpdateHrWorkCycleCat/${id}`,
                    payload
                );

                await this.getCategories();

                return response.data;
            } catch (error) {
                this.error = error.message || "Error updating category";
                console.error("Error updating category:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        async addWorkCycleEmployee(payload) {
            this.loading = true;
            this.error = null;

            try {
                const response = await apiPost(
                    `${BASE_URL}/HrWorkCycleEmployee/AddWorkCycleEmployee`,
                    payload.formData
                );

                const newEmployee = {
                    EMP_SERIAL: response.data.EMP_SERIAL,
                    ID: response.data.ID,
                    WORK_CYCLE_CAT_ID: response.data.WORK_CYCLE_CAT_ID,
                    EMP_N: payload.emp_n,
                };

                this.hrWorkCycleEmployees = [...this.hrWorkCycleEmployees, newEmployee];

                return newEmployee;
            } catch (error) {
                this.error = error.message || "Error adding work cycle employee";
                console.error("Error adding work cycle employee:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        async addWorkCycleEmployeeBulk(payload) {
            this.loading = true;
            this.error = null;

            try {
                const response = await apiPost(
                    `${BASE_URL}/HrWorkCycleEmployee/AddWorkCycleEmployeesBulk`,
                    payload.data
                );

                if (response.data && response.data.AddedEntities) {
                    const categoryId = response.data.AddedEntities[0]?.WORK_CYCLE_CAT_ID;
                    if (categoryId) {
                        await this.getEmployeesByWorkCycleCat(categoryId);
                    }
                }

                return response.data;
            } catch (error) {
                if (error.response?.data?.HasBlockingRecords) {
                    return error.response.data;
                }

                this.error = error.message || "Error adding work cycle employees in bulk";
                console.error("Error adding work cycle employees in bulk:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        async getAllWorkCycleEmployees() {
            this.loading = true;
            this.error = null;

            try {
                const response = await apiGet(
                    `${BASE_URL}/HrWorkCycleEmployee/GetAllWorkCycleEmployees`
                );
                this.hrWorkCycleEmployees = response.data || [];
                return this.hrWorkCycleEmployees;
            } catch (error) {
                this.error = error.message || "Error getting work cycle employees";
                console.error("Error getting work cycle employees:", error);
                this.hrWorkCycleEmployees = [];
                throw error;
            } finally {
                this.loading = false;
            }
        },

        async getEmployeesByWorkCycleCat(categoryId) {
            this.loading = true;
            this.error = null;

            try {
                const response = await apiGet(
                    `${BASE_URL}/HrWorkCycleEmployee/GetEmployeesByWorkCycleCat/${categoryId}`
                );
                this.hrWorkCycleEmployees = response.data || [];
                return this.hrWorkCycleEmployees;
            } catch (error) {
                this.error = error.message || "Error getting employees by category";
                console.error("Error getting employees by category:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        async deleteHrWorkCycleEmployee(employeeId) {
            this.loading = true;
            this.error = null;

            try {
                const response = await apiDelete(
                    `${BASE_URL}/HrWorkCycleEmployee/DeleteHrWorkCycleEmployee/${employeeId}`
                );

                if (response.data?.HasBlockingRecords) {
                    return {
                        success: false,
                        hasBlockingRecords: true,
                        blockedEmployees: response.data.BlockedEmployees || [],
                        message: response.data.returnMessage || "لا يمكن حذف هذا الموظف لوجود سجلات تمنع ذلك."
                    };
                }

                this.hrWorkCycleEmployees = this.hrWorkCycleEmployees.filter(
                    x => x.ID !== employeeId
                );
                this.allAssignedEmployees = this.allAssignedEmployees.filter(
                    x => x.ID !== employeeId
                );

                return {
                    success: true,
                    message: response.data?.returnMessage || "تم حذف الموظف بنجاح"
                };
            } catch (error) {
                if (error.response?.data?.HasBlockingRecords) {
                    return {
                        success: false,
                        hasBlockingRecords: true,
                        blockedEmployees: error.response.data.BlockedEmployees || [],
                        message: error.response.data.returnMessage || "لا يمكن حذف هذا الموظف لوجود سجلات تمنع ذلك."
                    };
                }

                this.error = error.message || "Error deleting work cycle employee";
                console.error("Error deleting work cycle employee:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        async forceDeleteHrWorkCycleEmployee(empSerials) {
            this.loading = true;
            this.error = null;

            try {
                const serialsArray = Array.isArray(empSerials) ? empSerials : [empSerials];

                const response = await apiPost(
                    `${BASE_URL}/HrWorkCycleEmployee/ForceDeleteHrWorkCycleEmployees`,
                    serialsArray
                );

                return {
                    success: true,
                    message: response.data?.returnMessage || `تم حذف ${serialsArray.length > 1 ? 'الموظفين' : 'الموظف'} وجميع السجلات المرتبطة بنجاح`
                };
            } catch (error) {
                this.error = error.message || "Error force deleting work cycle employee(s)";
                console.error("Error force deleting work cycle employee(s):", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        async getEmployeeCatId(empSerial) {
            this.loading = true;
            this.error = null;
            
            try {
                const response = await apiGet(
                    `${BASE_URL}/HrWorkCycleEmployee/GetWorkCatByEmp/${empSerial}`
                );
                return response.data;
            } catch (error) {
                this.error = error.message || "Error getting work category ID";
                console.error("Error getting work category ID:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        async GetAllWorkCatEmps() {
            this.loading = true;
            this.error = null;

            try {
                const response = await apiGet(
                        `${BASE_URL}/HrWorkCycleEmployee/GetAllWorkCatEmps`
                );
                this.workCatEmps = response.data || [];
                return this.workCatEmps;
            } catch (error) {
                this.error = error.message || "Error getting work cat employees";
                console.error("Error getting work cat employees:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
    },
});



