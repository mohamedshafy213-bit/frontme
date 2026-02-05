// stores/leaveBalanceStore.js
import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";
// const BASE_URL = 'https://localhost:7147'
const BASE_URL = import.meta.env.VITE_ROOT_URL + "hrcycles_api" + "hrcycles_api";

export const useLeaveBalanceStore = defineStore("leaveBalance", {
  state: () => ({
    leaveBalances: [],
    departments: [],
    employees: [],
    departmentEmployees: [],
    searchResults: [],
    agazaTypes: [],
    departmentTypes: [],
    loadingDepartmentTypes: false,
    financialYearInfo: null,
    loadingFinancialYear: false,
    financialYearError: false,
    loading: false,
    loadingDepartments: false,
    loadingLeaveBalances: false,
    loadingEmployees: false,
    loadingAgazaTypes: false,
    error: null,
  }),

  getters: {
    getLeaveBalanceById: (state) => (id) => {
      return state.leaveBalances.find((balance) => balance.id === id);
    },

    getDepartmentById: (state) => (id) => {
      return state.departments.find((department) => department.id === id);
    },

    getEmployeeById: (state) => (id) => {
      return state.employees.find((employee) => employee.id === id);
    },

    getAgazaTypeById: (state) => (id) => {
      return state.agazaTypes.find((type) => type.Id === id);
    },

    getLeaveBalancesByDepartment: (state) => (departmentId) => {
      return state.leaveBalances.filter(
        (balance) => balance.departmentId === departmentId
      );
    },

    getLeaveBalancesByEmployee: (state) => (empSerial) => {
      return state.leaveBalances.filter(
        (balance) => balance.empSerial === empSerial
      );
    },
  },

  actions: {
    async fetchFinancialYearInfo() {
      try {
        this.loadingFinancialYear = true;
        this.financialYearError = false;
        
        const response = await apiGet(`${BASE_URL}/EMP_AGAZA_SUMRY/financial-years`);
        
      
       
        
       
          this.financialYearInfo = response.data.listOfObjects[0]
          ;
        
        
      } catch (error) {
        console.error('Error fetching financial year info:', error);
        this.financialYearError = true;
        this.financialYearInfo = null;
      } finally {
        this.loadingFinancialYear = false;
      }
    },


    async fetchDepartments() {
      this.loadingDepartments = true;
      this.error = null;
      try {
        const response = await apiGet(
          `${BASE_URL}/EMP_AGAZA_SUMRY/GetDepartments`
        );
        // Change this line from response.data.objects to response.data.listOfObjects
        this.departments = response.data.listOfObjects || [];
      } catch (error) {
        this.error = error.message;
        console.error("Error fetching departments:", error);
      } finally {
        this.loadingDepartments = false;
      }
    },
    async fetchDepartmentTypes() {
      try {
        this.loadingDepartmentTypes = true;
        const response = await apiGet(
          `${BASE_URL}/EMP_AGAZA_SUMRY/GetDepartmentTypes`
        );
        this.departmentTypes = response.data.listOfObjects;
      } catch (error) {
        console.error("Error fetching department types:", error);
      } finally {
        this.loadingDepartmentTypes = false;
      }
    },
    async fetchEmployees() {
      this.loadingEmployees = true;
      this.error = null;
      try {
        const response = await apiGet(
          `${BASE_URL}/EMP_AGAZA_SUMRY/GetAllEmployees`
        );
        this.employees = response.data.listOfObjects || []; // Changed from objects to listOfObjects
      } catch (error) {
        this.error = error.message;
        console.error("Error fetching employees:", error);
      } finally {
        this.loadingEmployees = false;
      }
    },

    async fetchAgazaTypes() {
      this.loadingAgazaTypes = true;
      this.error = null;
      try {
        const response = await apiGet(`${BASE_URL}/EMP_AGAZA_SUMRY/AgazaTypes`);
        this.agazaTypes = response.data.listOfObjects || [];
      } catch (error) {
        this.error = error.message;
        console.error("Error fetching agaza types:", error);
        this.agazaTypes = [];
      } finally {
        this.loadingAgazaTypes = false;
      }
    },

   
    async fetchLeaveBalances() {
      this.loadingLeaveBalances = true;
      this.error = null;
      try {
        const response = await apiGet(`${BASE_URL}/LeaveBalance`);
        this.leaveBalances = response.data.listOfObjects || []; // Changed from objects to listOfObjects
      } catch (error) {
        this.error = error.message;
        console.error("Error fetching leave balances:", error);
      } finally {
        this.loadingLeaveBalances = false;
      }
    },
    async fetchLeaveBalancesByDepartment(departmentId, isTransfered) {
      this.loadingLeaveBalances = true;
      this.error = null;
      try {
        const response = await apiGet(
          `${BASE_URL}/EMP_AGAZA_SUMRY/LeaveBalance/department/${departmentId}?isTransferred=${isTransfered}`
        );
        this.leaveBalances = response.data.listOfObjects || []; // Changed from objects to listOfObjects
      } catch (error) {
        this.error = error.message;
        console.error("Error fetching leave balances by department:", error);
      } finally {
        this.loadingLeaveBalances = false;
      }
    },

    async fetchLeaveBalancesByEmployee(empSerial, isTransfered) {
      this.loadingLeaveBalances = true;
      this.error = null;
      try {
        const response = await apiGet(
          `${BASE_URL}/EMP_AGAZA_SUMRY/LeaveBalance/employee/${empSerial}?isTransferred=${isTransfered}`
        );
        this.leaveBalances = response.data.listOfObjects || []; // Changed from objects to listOfObjects
      } catch (error) {
        this.error = error.message;
        console.error("Error fetching leave balances by employee:", error);
      } finally {
        this.loadingLeaveBalances = false;
      }
    },

    async searchEmployees(query) {
      this.loadingEmployees = true;
      this.error = null;
      try {
        const response = await apiGet(
          `${BASE_URL}/EMP_AGAZA_SUMRY/SearchEmployees?q=${encodeURIComponent(
            query
          )}`
        );
        this.searchResults = response.data.listOfObjects || []; // Changed from objects to listOfObjects
      } catch (error) {
        this.error = error.message;
        console.error("Error searching employees:", error);
        this.searchResults = [];
      } finally {
        this.loadingEmployees = false;
      }
    },
    async syncEmployees() {
      this.loading = true;
      this.error = null;
      try {
        const response = await apiPost(
          `${BASE_URL}/EMP_AGAZA_SUMRY/SyncAgazaSummary`
        );

        return response.data;
      } catch (error) {
        this.error = error.message;
        console.error("Error syncing employees:", error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async createLeaveBalance(leaveBalanceData) {
      this.loading = true;
      this.error = null;
      try {
        ;
        const response = await apiPost(
            `${BASE_URL}/EMP_AGAZA_SUMRY/LeaveBalance/init`,
          leaveBalanceData
        );
        return response.data.listOfObjects;
      } catch (error) {
        this.error = error.message;
        console.error("Error creating leave balance:", error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async updateLeaveBalance(leaveBalanceData) {
      this.loading = true;
      this.error = null;
      try {
        const response = await apiPut(
          `${BASE_URL}/EMP_AGAZA_SUMRY/LeaveBalance`,
          leaveBalanceData
        );
        const index = this.leaveBalances.findIndex(
          (balance) => balance.ID === leaveBalanceData.ID
        );
        ;
        if (index !== -1) {
          this.leaveBalances[index] = response.data.singleObject;
        }
        return response.data.singleObject;
      } catch (error) {
        this.error = error.message;
        console.error("Error updating leave balance:", error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async deleteLeaveBalance(leaveBalanceId) {
      this.loading = true;
      this.error = null;
      try {
        await apiDelete(`${BASE_URL}/LeaveBalance/${leaveBalanceId}`);
        const index = this.leaveBalances.findIndex(
          (balance) => balance.id === leaveBalanceId
        );
        if (index !== -1) {
          this.leaveBalances.splice(index, 1);
        }
      } catch (error) {
        this.error = error.message;
        console.error("Error deleting leave balance:", error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async fetchEmployeesWithoutLeaveRecords(departmentId, isTransfered) {
      this.loadingEmployees = true;
      this.error = null;
      try {
        ;
        const response = await apiGet(
          `${BASE_URL}/EMP_AGAZA_SUMRY/GetEmployeesNoRecords/${departmentId}?isTransfered=${isTransfered}`
        );
        const employees = response.data.listOfObjects || [];

        // Store for autocomplete
        this.departmentEmployees = employees;

        return employees;
      } catch (error) {
        this.error = error.message;
        console.error("Error fetching employees without leave records:", error);
        this.departmentEmployees = [];
        return [];
      } finally {
        this.loadingEmployees = false;
      }
    },

    async searchEmployeesInDepartment(departmentId, query) {
      this.loadingEmployees = true;
      this.error = null;
      try {
        // First get all employees in the department
        const employees = await this.fetchEmployeesByDepartment(departmentId);

        // Then filter them based on the query
        const filteredEmployees = employees.filter(
          (emp) =>
            emp.employee_name?.toLowerCase().includes(query.toLowerCase()) ||
            emp.EMP_SERIAL?.toString().includes(query) ||
            emp.emp_serial?.toString().includes(query)
        );

        this.searchResults = filteredEmployees;
        return filteredEmployees;
      } catch (error) {
        this.error = error.message;
        console.error("Error searching employees in department:", error);
        this.searchResults = [];
        return [];
      } finally {
        this.loadingEmployees = false;
      }
    },
    // Helper methods
    clearLeaveBalances() {
      this.leaveBalances = [];
    },

    clearSearchResults() {
      this.searchResults = [];
    },

    clearAgazaTypes() {
      this.agazaTypes = [];
    },

    clearError() {
      this.error = null;
    },

    async initializeData() {
      await Promise.all([
        this.fetchDepartments(),
        this.fetchEmployees(),
        this.fetchLeaveBalances(),
        this.fetchAgazaTypes(),
      ]);
    },
  },
});

