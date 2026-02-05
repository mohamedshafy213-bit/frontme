<template>
  <Dialog
    v-model:visible="visible"
    modal
    :header="'إضافة سجل إجازة جديد'"
    :style="{ width: '900px', maxHeight: '80vh' }"
    :closable="true"
    :draggable="false"
    :resizable="false"
    class="add-dialog"
  >
    <div class="p-4">
      <div v-if="isLoadingInitialData" class="text-center py-8">
        <div
          class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4"
        >
          <Clock class="w-8 h-8 text-blue-600 animate-spin" />
        </div>
        <p class="text-slate-600">جاري تحميل البيانات...</p>
      </div>
      <div v-else>
        <!-- Financial Year Info Card - More Horizontal -->
        <div
          v-if="financialYearInfo"
          class="mb-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div
                class="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center"
              >
                <Calendar class="w-4 h-4 text-blue-600" />
              </div>
              <span class="font-semibold text-slate-800 text-sm"
                >معلومات السنة المالية</span
              >
            </div>

            <div class="flex items-center gap-6 text-xs">
              <div class="text-center">
                <p class="text-slate-500">السنة المالية</p>
                <p class="font-semibold text-slate-800">
                  {{ financialYearInfo.FYear }}
                </p>
              </div>

              <div class="text-center">
                <p class="text-slate-500">البداية</p>
                <p class="font-semibold text-slate-800">
                  {{ formatDate(financialYearInfo.YearStart) }}
                </p>
              </div>

              <div class="text-center">
                <p class="text-slate-500">النهاية</p>
                <p class="font-semibold text-slate-800">
                  {{ formatDate(financialYearInfo.YearEnd) }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Loading Financial Year Info -->
        <div
          v-else-if="isLoadingFinancialYear"
          class="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200"
        >
          <div class="flex items-center gap-2">
            <div
              class="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center"
            >
              <Clock class="w-4 h-4 text-gray-600 animate-spin" />
            </div>
            <p class="text-slate-600 text-sm">
              جاري تحميل معلومات السنة المالية...
            </p>
          </div>
        </div>

        <!-- Error loading Financial Year Info -->
        <div
          v-else-if="financialYearError"
          class="mb-4 p-3 bg-red-50 rounded-lg border border-red-200"
        >
          <div class="flex items-center gap-2">
            <div
              class="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center"
            >
              <TriangleAlert class="w-4 h-4 text-red-600" />
            </div>
            <p class="text-red-600 text-sm">
              خطأ في تحميل معلومات السنة المالية
            </p>
          </div>
        </div>

        <!-- Form Fields in Grid Layout -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          <!-- Department Type Selection -->
          <div>
            <label class="block text-sm font-semibold text-slate-800 mb-2">
              <Layers2 class="w-4 h-4 text-purple-600 ml-2" />
              اختيار نوع الإدارة *
            </label>

            <Select
              v-model="selectedDepartmentType"
              :options="leaveBalanceStore.departmentTypes"
              optionLabel="Name"
              optionValue="Id"
              filter
              placeholder="اختر نوع الإدارة..."
              class="w-full"
              :showClear="true"
              @change="onDepartmentTypeChange"
              :loading="leaveBalanceStore.loadingDepartmentTypes"
              :class="{ 'p-invalid': departmentTypeError }"
            />
            <small v-if="departmentTypeError" class="p-error mt-1 block">
              {{ departmentTypeError }}
            </small>
          </div>

          <!-- Department Selection -->
          <div>
            <label class="block text-sm font-semibold text-slate-800 mb-2">
              <Building class="w-4 h-4 text-blue-600 ml-2" />
              اختيار الإدارة *
            </label>
            <Select
              v-model="selectedDepartment"
              :options="filteredDepartments"
              optionLabel="Name"
              optionValue="Id"
              filter
              placeholder="اختر الإدارة..."
              class="w-full"
              :showClear="true"
              @change="onDepartmentChange"
              :loading="leaveBalanceStore.loadingDepartments"
              :disabled="!selectedDepartmentType"
              :class="{ 'p-invalid': departmentError }"
            />
            <small v-if="departmentError" class="p-error mt-1 block">
              {{ departmentError }}
            </small>
            <small
              v-if="!selectedDepartmentType"
              class="text-slate-500 mt-1 block text-xs"
            >
              يرجى اختيار نوع الإدارة أولاً
            </small>
          </div>
        </div>

        <!-- Employee Selection - Full Width -->
        <div class="mb-4">
          <label class="block text-sm font-semibold text-slate-800 mb-2">
            <User class="w-4 h-4 text-green-600 ml-2" />
            اختيار الموظف *
          </label>
          <Select
            v-model="selectedEmployee"
            :options="availableEmployees"
            optionLabel="employee_name"
            optionValue="employee"
            filter
            filterPlaceholder="البحث بالاسم أو رقم الموظف..."
            placeholder="اختر الموظف..."
            class="w-full"
            :loading="isLoadingEmployees"
            :disabled="!selectedDepartment"
            :class="{ 'p-invalid': employeeError }"
            @change="onEmployeeSelect"
          >
            <template #value="slotProps">
              <div v-if="slotProps.value" class="flex items-center gap-2">
                <div
                  class="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0"
                >
                  <User class="w-3 h-3 text-blue-600" />
                </div>
                <span class="font-medium text-slate-800">{{
                  slotProps.value.employee_name
                }}</span>
              </div>
              <span v-else class="text-slate-500">اختر الموظف...</span>
            </template>
          </Select>

          <small v-if="employeeError" class="p-error mt-1 block">
            {{ employeeError }}
          </small>
          <small
            v-if="!selectedDepartment"
            class="text-slate-500 mt-1 block text-xs"
          >
            يرجى اختيار الإدارة أولاً
          </small>
        </div>

        <!-- Loading State -->
        <div v-if="isLoading" class="text-center py-6">
          <div
            class="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3"
          >
            <Clock class="w-6 h-6 text-blue-600 animate-spin" />
          </div>
          <p class="text-slate-600">جاري إضافة السجل...</p>
        </div>
      </div>
    </div>

    <!-- Dialog Footer -->
    <div class="flex justify-between gap-3 p-4 border-t border-slate-200">
    
      <Button
        label="إضافة"
        @click="addRecord"
        class="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors"
        :disabled="!canAdd || isLoading"
        :loading="isLoading"
      >
        <template #icon>
          <Plus class="w-4 h-4" />
        </template>
      </Button>
      <Button
        label="إلغاء"
        @click="closeDialog"
        class="p-button-text p-button-secondary px-6 py-2"
        :disabled="isLoading"
        severity="secondary"
      >
        <template #icon>
          <X class="w-4 h-4" />
        </template>
      </Button>
    </div>
  </Dialog>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useLeaveBalanceStore } from "@/projects/hr_cycles/stores/leaveBalanceStore";
import { useRoute } from "vue-router";

const visible = defineModel(false);
const selectedDepartmentType = ref(null);

// Emits
const emit = defineEmits(["update:visible", "record-added"]);

// Store
const leaveBalanceStore = useLeaveBalanceStore();

// Component state
const selectedDepartment = ref(null);
const selectedEmployee = ref(null);
const isLoadingEmployees = ref(false);
const isLoading = ref(false);
const isLoadingInitialData = ref(false);

// Financial Year computed from store
const financialYearInfo = computed(() => leaveBalanceStore.financialYearInfo);
const isLoadingFinancialYear = computed(
  () => leaveBalanceStore.loadingFinancialYear
);
const financialYearError = computed(() => leaveBalanceStore.financialYearError);

const isTransferredView = computed(() => {
  return (
    route.path.includes("TRANSFERRED") ||
    route.name === "transferred-leave-balance"
  );
});

// Validation errors
const departmentError = ref("");
const employeeError = ref("");
const route = useRoute();
const departmentTypeError = ref("");

// Format date function
const formatDate = (dateString) => {
  if (!dateString) return "غير محدد";

  try {
    // If the date is in MM/dd/yyyy format, convert it
    const date = new Date(dateString);
    return date.toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  } catch (error) {
    return dateString; // Return original if parsing fails
  }
};

const loadInitialData = async () => {
  try {
    isLoadingInitialData.value = true;

    // Load financial year info from store
    if (!leaveBalanceStore.financialYearInfo) {
      await leaveBalanceStore.fetchFinancialYearInfo();
    }

    // Load department types if not already loaded
    if (!leaveBalanceStore.departmentTypes.length) {
      await leaveBalanceStore.fetchDepartmentTypes();
    }

    // Load all departments if not already loaded
    if (!leaveBalanceStore.departments.length) {
      await leaveBalanceStore.fetchDepartments();
    }

   
  } catch (error) {
    console.error("Error loading initial data:", error);
  } finally {
    isLoadingInitialData.value = false;
  }
};

// Computed properties
const availableEmployees = computed(() => {
  const employees = leaveBalanceStore.departmentEmployees || [];
  return employees.map((emp) => ({
    employee: emp,
    displayName: `${emp.employee_name} - ${emp.EMP_SERIAL || emp.emp_serial}`,
    employee_name: emp.employee_name,
    EMP_SERIAL: emp.EMP_SERIAL || emp.emp_serial || emp.id,
    emp_serial: emp.id,
  }));
});

const filteredDepartments = computed(() => {
  if (!selectedDepartmentType.value) {
    return [];
  }

  const filtered = leaveBalanceStore.departments.filter((dept) => {
    // Use DepartmentTypeId to match the main component
    return dept.DeptTypeId === selectedDepartmentType.value;
  });

  return filtered;
});

const canAdd = computed(() => {
  return selectedDepartment.value && selectedEmployee.value && !isLoading.value;
});

// Methods
const onDepartmentTypeChange = () => {
  // Clear department and employee selections when type changes
  selectedDepartment.value = null;
  selectedEmployee.value = null;
  clearErrors();
};

const onDepartmentChange = async () => {
  // Clear employee selection when department changes
  selectedEmployee.value = null;
  clearErrors();

  // Load employees for the selected department
  if (selectedDepartment.value) {
    try {
      isLoadingEmployees.value = true;
      await leaveBalanceStore.fetchEmployeesWithoutLeaveRecords(
        selectedDepartment.value,
        isTransferredView.value
      );
    } catch (error) {
      console.error("Error loading department employees:", error);
    } finally {
      isLoadingEmployees.value = false;
    }
  }
};

const onEmployeeSelect = () => {
  clearErrors();
};

const clearErrors = () => {
  departmentTypeError.value = "";
  departmentError.value = "";
  employeeError.value = "";
};

const validateForm = () => {
  let isValid = true;
  clearErrors();

  if (!selectedDepartmentType.value) {
    departmentTypeError.value = "يرجى اختيار نوع الإدارة";
    isValid = false;
  }

  if (!selectedDepartment.value) {
    departmentError.value = "يرجى اختيار الإدارة";
    isValid = false;
  }

  if (!selectedEmployee.value) {
    employeeError.value = "يرجى اختيار الموظف";
    isValid = false;
  }

  return isValid;
};

const addRecord = async () => {
  if (!validateForm()) {
    return;
  }

  isLoading.value = true;

  try {
    const newRecordData = {
      EMP_SERIAL: selectedEmployee.value.id,
    };

    await leaveBalanceStore.createLeaveBalance(newRecordData);

    emit("record-added", newRecordData);
    closeDialog();
  } catch (error) {
    console.error("Error adding leave balance record:", error);
  } finally {
    isLoading.value = false;
  }
};

const closeDialog = () => {
  // Reset form
  selectedDepartmentType.value = null;
  selectedDepartment.value = null;
  selectedEmployee.value = null;
  clearErrors();
  isLoading.value = false;

  // Close dialog
  visible.value = false;
};

// Watch for dialog visibility changes
watch(
  () => visible.value,
  async (newVal) => {
    if (newVal) {
      // Load initial data when dialog opens
      await loadInitialData();
    } else {
      // Reset form when dialog is closed
      selectedDepartmentType.value = null;
      selectedDepartment.value = null;
      selectedEmployee.value = null;
      clearErrors();
      isLoading.value = false;
    }
  }
);
</script>

<style scoped>
:deep(.add-dialog .p-dialog-header) {
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  border-bottom: 1px solid #e2e8f0;
  border-radius: 0.75rem 0.75rem 0 0;
}

:deep(.add-dialog .p-dialog-content) {
  padding: 0;
}

:deep(.add-dialog .p-dialog-footer) {
  padding: 0;
  border-top: none;
}

:deep(.p-dropdown.p-invalid) {
  border-color: #ef4444;
}

:deep(.p-error) {
  color: #ef4444;
  font-size: 0.875rem;
}

/* Custom dropdown styles */
:deep(.p-dropdown-filter-container) {
  padding: 0.75rem;
}

:deep(.p-dropdown-filter) {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;
}

:deep(.p-dropdown-filter:focus) {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
}

:deep(.p-dropdown-items) {
  padding: 0.5rem;
}

:deep(.p-dropdown-item) {
  padding: 0;
  border-radius: 0.5rem;
  margin-bottom: 0.25rem;
}

:deep(.p-dropdown-item:last-child) {
  margin-bottom: 0;
}
</style>

