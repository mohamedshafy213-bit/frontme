<template>
  <div class="min-h-full w-full bg-gradient-to-br from-slate-50 to-blue-50 p-1">
    <div class="">
      <!-- Top Bar with Logo and Actions -->
      <div class="bg-white rounded-2xl shadow-lg border border-slate-200 mb-1 overflow-hidden">
        <div class="p-2">
          <div class="flex items-center justify-between gap-6">
            <!-- Logo Section -->
            <div class="flex items-center gap-3">
              <div class="w-10 h-6 bg-red-100 rounded-lg flex items-center justify-center">
                <i class="pi pi-calendar-times text-red-600 text-lg"></i>
              </div>
              <div>
                <h1 class="text-base font-bold text-slate-800">
                  {{ pageTitle }}
                </h1>
                <p class="text-slate-600 text-xs">
                  {{ pageDescription }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Search and Filter Section -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-200 mb-1 overflow-hidden">
        <div class="p-2">
          <div class="flex w-full gap-5 justify-between">
            <!-- Department Type Filter -->
            <div class="flex w-full flex-col">
              <label class="text-sm font-semibold text-slate-800 mb-2">
                نوع الإدارة
              </label>
              <Dropdown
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
              />
            </div>

            <!-- Department Filter -->
            <div class="flex w-full flex-col">
              <label class="text-sm font-semibold text-slate-800 mb-2">
                الإدارة
              </label>
              <Dropdown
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
              />
            </div>

            <!-- Employee Filter -->
            <div class="flex w-full flex-col">
              <label class="text-sm font-semibold text-slate-800 mb-2">
                الموظف
              </label>
              <AutoComplete
                v-model="employeeSearchQuery"
                :suggestions="employeeSuggestions"
                @complete="searchEmployees"
                @item-select="onEmployeeSelect"
                @clear="onEmployeeClear"
                field="employee_name"
                placeholder="اكتب اسم الموظف للبحث..."
                class="w-full"
                :loading="isSearchingEmployees"
                :minLength="0"
                :forceSelection="false"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Employees on Vacation Table -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-200 flex-1">
        <div class="px-3 py-1 border-b border-slate-100">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-600">
                عدد السجلات: {{ filteredData.length }}
              </p>
            </div>
            
          </div>
        </div>

        <div class="overflow-hidden">
          <!-- Data Table -->
          <DataTable
            ref="dataTable"
            :value="paginatedData"
            dataKey="id"
            class="modern-table m-2"
            :scrollable="true"
            scrollHeight="600px"
            selection-mode="single"
            v-model:selection="selectedEmployeeRow"
          >
            <template #empty>
              <div class="text-center py-16">
                <div class="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <i class="pi pi-calendar-times text-3xl text-slate-400"></i>
                </div>
                <h3 class="text-xl font-semibold text-slate-700 mb-3">
                  لا يوجد موظفين في إجازة
                </h3>
                <p class="text-slate-500 text-base">
                  لم يتم العثور على موظفين في إجازة حالياً
                </p>
              </div>
            </template>

            <!-- Employee Name Column -->
            <Column
              field="employeeName"
              header="اسم الموظف"
              :sortable="true"
              class="min-w-[200px]"
            >
              <template #body="slotProps">
                <div class="flex items-center">
                  <i class="pi pi-user text-slate-500 ml-2"></i>
                  <span class="font-medium text-slate-800">
                    {{ slotProps.data.employeeName }}
                  </span>
                </div>
              </template>
            </Column>

        
            <!-- Department Column -->
            <Column
              field="departmentName"
              header="الإدارة"
              :sortable="true"
              class="min-w-[150px]"
            >
              <template #body="slotProps">
                <span class="text-slate-700">{{ slotProps.data.departmentName?slotProps.data.departmentName:"غير محدد" }}</span>
              </template>
            </Column>

            <!-- Leave Type Column -->
            <Column
              field="leaveTypeName"
              header="نوع الإجازة"
              :sortable="true"
            >
              <template #body="slotProps">
                <div class="flex items-center gap-2">
                  <span class="font-semibold text-slate-800">
                    {{ slotProps.data.leaveTypeName }}
                  </span>
             
                </div>
              </template>
            </Column>

            <!-- From Date -->
            <Column
              field="fromDate"
              header="من تاريخ"
              :sortable="true"
              class="min-w-[150px]"
            >
              <template #body="slotProps">
                <span class="text-slate-700">{{ formatDisplayDate(slotProps.data.fromDate) }}</span>
              </template>
            </Column>

            <!-- To Date -->
            <Column
              field="toDate"
              header="إلي تاريخ"
              :sortable="true"
              class="min-w-[150px]"
            >
              <template #body="slotProps">
                <span class="text-slate-700">{{ formatDisplayDate(slotProps.data.toDate) }}</span>
              </template>
            </Column>

            <!-- Days Count -->
            <Column
              field="daysCount"
              header="المدة"
              :sortable="true"
              class="min-w-[120px]"
            >
              <template #body="slotProps">
                <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                  {{ slotProps.data.daysCount }} يوم
                </span>
              </template>
            </Column>

            <!-- Status Column -->
            <Column
              v-if="isRequestMode"
              field="status"
              header="الحالة"
              :sortable="true"
              class="min-w-[150px]"
            >
              <template #body="slotProps">
                <span
                  :class="`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusClass(slotProps.data)}`"
                >
                  {{ slotProps.data.statusName || 'غير محدد' }}
                </span>
              </template>
            </Column>

            <!-- Timeline Column (Request Mode Only) -->
            <Column
              v-if="isRequestMode"
              header="متابعة الطلب"
              :sortable="false"
              class="min-w-[120px]"
            >
              <template #body="slotProps">
                <Button
                  @click="openInterruptTimeline(slotProps.data)"
                  icon="pi pi-clock"
                  size="small"
                  outlined
                  severity="info"
                  v-tooltip.top="'متابعة الطلب'"
                />
                  </template>
            </Column>

            <!-- Request Date Column (Decision Mode Only) -->
            <Column
              v-if="isDecisionMode"
              field="requestDate"
              header="تاريخ الطلب"
              :sortable="true"
              class="min-w-[150px]"
            >
              <template #body="slotProps">
                <span class="text-slate-700">
                  {{ formatDisplayDate(slotProps.data.requestDate) }}
                </span>
              </template>
            </Column>

            <!-- Decision Date Column (Decision Mode Only) -->
            <Column
              v-if="isDecisionMode"
              field="decisionDate"
              header="تاريخ القرار"
              :sortable="true"
              class="min-w-[150px]"
            >
              <template #body="slotProps">
                <span class="text-slate-700">
                  {{ slotProps.data.decisionDate ? formatDisplayDate(slotProps.data.decisionDate) : '-' }}
                </span>
              </template>
            </Column>

            <!-- Decision Status Column (Decision Mode Only) -->
            <Column
              v-if="isDecisionMode"
              field="isAccepted"
              header="قرار"
              :sortable="true"
              class="min-w-[120px]"
            >
              <template #body="slotProps">
                <span
                  v-if="slotProps.data.decisionDate"
                  :class="`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    slotProps.data.isAccepted 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`"
                >
                  {{ slotProps.data.isAccepted ? 'موافق' : 'مرفوض' }}
                </span>
                <span v-else class="text-slate-500">في الانتظار</span>
              </template>
            </Column>

            <!-- Notes Column (Decision Mode Only) -->
            <Column
              v-if="isDecisionMode"
              field="notes"
              header="ملاحظات"
              :sortable="false"
              class="min-w-[120px]"
            >
              <template #body="slotProps">
                <Button
                  v-if="slotProps.data.notes"
                  @click="showNotesDialog(slotProps.data)"
                  icon="pi pi-question"
                  outlined
                  size="small"
                  v-tooltip.top="'عرض الملاحظات'"
                >
                </Button>
                <span v-else class="text-slate-400">-</span>
              </template>
            </Column>

            <!-- Actions Column -->
            <Column header="الإجراءات" :sortable="false" style="width: 200px">
              <template #body="slotProps">
                <div class="flex gap-2 justify-center">
                  <!-- Show interrupt button only in request mode and if no interrupt request exists -->
                  <Button
                    v-if="isRequestMode && !slotProps.data.hasInterruptRequest"
                    @click="interruptVacation(slotProps.data)"
                    :loading="interruptingId === slotProps.data.id"
                    size="small"
                    class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
                    v-tooltip.top="'قطع الإجازة'"
                  >
                    <i class="pi pi-times text-sm"></i>
                    <span>قطع الإجازة</span>
                  </Button>
                  
                  <!-- Show decision buttons only in decision mode and if no decision has been made -->
                  <template v-if="isDecisionMode && !slotProps.data.decisionDate">
                    <Button
                      @click="makeDecision(slotProps.data, true)"
                      :loading="processingId === slotProps.data.id"
                      size="small"
                      severity="success"
                      outlined
                      class="bg-green-600! hover:bg-green-700! text-green-600! "
                      v-tooltip.top="'موافق'"
                    >
                      <i class="pi pi-check text-sm"></i>
                      <span>موافق</span>
                    </Button>
                    <Button
                      @click="makeDecision(slotProps.data, false)"
                      :loading="processingId === slotProps.data.id"
                      size="small"
                      severity="danger"
                      outlined
                      class="bg-red-600! hover:bg-red-700! text-red-600! flex items-center gap-2"
                      v-tooltip.top="'رفض'"
                    >
                      <i class="pi pi-times text-sm"></i>
                      <span>رفض</span>
                    </Button>
                  </template>

                  <!-- Print Work Return Report Button -->
                  <Button
                    v-if="(isRequestMode && slotProps.data.status === 3) || (isDecisionMode && ((slotProps.data.status === 5 && isEndDatePassed(slotProps.data.toDate, slotProps.data.timeNow) && slotProps.data.isSpecial === true) || slotProps.data.status === 3) && slotProps.data.isAccepted === true)"
                    @click="printWorkReturnReport(slotProps.data)"
                    size="small"
                    outlined
                    severity="info"
                    v-tooltip.top="'تقرير استلام العمل'"
                    class="bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1 rounded-lg transition-colors"
                  >
                    <i class="pi pi-file text-lg"></i>
                  </Button>
                </div>
              </template>
            </Column>
          </DataTable>

          <!-- Custom Paginator -->
          <Paginator
            :current-page="currentPage"
            :items-per-page="itemsPerPage"
            :total-items="filteredData.length"
            :previous-text="'السابق'"
            :next-text="'التالي'"
            :page-text="'صفحة'"
            :of-text="'من'"
            :resetOnItemsChange="true"
            :total-text="'إجمالي'"
            :item-text="'سجل'"
            @page-change="handlePageChange"
          />
        </div>
      </div>
    </div>
  </div>

  <!-- Interrupt Confirmation Dialog -->
  <ConfirmDialog
    v-model="isInterruptDialogVisible"
    v-if="isInterruptDialogVisible"
    @confirm="confirmInterrupt"
    @cancel="closeInterruptDialog"
    :itemName="employeeToInterrupt?.employeeName || 'غير محدد'"
    title="قطع الإجازة"
    message="هل تريد قطع إجازة"
    warningMessage="عند قطع الإجازة لن تتمكن من إسترجاعها مرة أخرى"
    confirmText="نعم، قطع الإجازة"
    cancelText="لا، إلغاء"
    :showNotes="true"
  />

  <!-- Decision Confirm Dialog -->
  <ConfirmDialog
    v-model="isDecisionDialogVisible"
    v-if="isDecisionDialogVisible"
    @confirm="confirmDecision"
    @cancel="closeDecisionDialog"
    :itemName="requestToDecide?.employeeName || 'غير محدد'"
    :title="decisionType === 'accept' ? 'قبول طلب قطع الإجازة' : 'رفض طلب قطع الإجازة'"
    :message="decisionType === 'accept' ? 'هل تريد قبول طلب قطع إجازة' : 'هل تريد رفض طلب قطع إجازة'"
    :warningMessage="decisionType === 'accept' ? 'سيتم قبول طلب قطع الإجازة' : 'سيتم رفض طلب قطع الإجازة'"
    :confirmText="decisionType === 'accept' ? 'نعم، قبول' : 'نعم، رفض'"
    cancelText="لا، إلغاء"
  />

  <!-- Notes View Dialog -->
  <NotesViewDialog
    v-model="isNotesDialogVisible"
    :employeeName="selectedRequestForNotes?.employeeName || ''"
    :notes="selectedRequestForNotes?.notes || ''"
    @close="closeNotesDialog"
  />

  <!-- Interrupt Request Timeline Dialog -->
  <InterruptTimelineDialog
    v-model="isInterruptTimelineVisible"
    :timelineData="interruptTimelineData"
    @close="closeInterruptTimeline"
  />
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useLeaveBalanceStore } from "@/projects/hr_cycles/stores/leaveBalanceStore.js";
import { useLeaveRequestsStore } from "@/projects/hr_cycles/stores/leaveRequestsStore.js";
import { useMainStore } from "@/projects/hr_cycles/stores/mainStore.js";
import ConfirmDialog from "@/components/ConfirmDialog.vue";
import NotesViewDialog from "@/components/NotesViewDialog.vue";
import InterruptTimelineDialog from "@/components/InterruptTimelineDialog.vue";

const route = useRoute();
const mainStore = useMainStore();
const leaveBalanceStore = useLeaveBalanceStore();
const leaveRequestsStore = useLeaveRequestsStore();

// Determine mode from route parameter or meta
const mode = computed(() => {
  // Check route params first (for /HR_INTERRUPT_LEAVE_RETURN/:mode pattern)
  if (route.params.mode) {
    return route.params.mode;
  }
  // Fall back to route meta (for separate routes)
  return route.meta?.mode || 'request';
});
const isRequestMode = computed(() => mode.value === 'request' || !mode.value);
const isDecisionMode = computed(() => mode.value === 'decision');

// Page title and description based on mode
const pageTitle = computed(() => {
  return isDecisionMode.value 
    ? 'اتخاذ قرارات قطع الإجازة'
    : 'قطع الإجازة والعودة للعمل';
});

const pageDescription = computed(() => {
  return isDecisionMode.value
    ? 'عرض طلبات قطع الإجازة واتخاذ القرارات عليها'
    : 'عرض الموظفين الحاليين في إجازة وإمكانية قطع الإجازة';
});

// Reactive data
const employeesOnVacation = ref([]);
const interruptRequests = ref([]);
const isLoading = ref(false);
const isSearchingEmployees = ref(false);
const selectedEmployeeRow = ref({});
const interruptingId = ref(null);
const processingId = ref(null);
let searchTimeout = null;

// Filter states
const selectedDepartmentType = ref(null);
const selectedDepartment = ref(null);
const selectedEmployee = ref(null);
const employeeSearchQuery = ref(null); // Separate variable for search query
const employeeSuggestions = ref([]);

// Pagination
const currentPage = ref(1);
const itemsPerPage = ref(10);

// Dialog states
const isInterruptDialogVisible = ref(false);
const employeeToInterrupt = ref(null);
const isDecisionDialogVisible = ref(false);
const requestToDecide = ref(null);
const decisionType = ref('accept'); // 'accept' or 'reject'
const isNotesDialogVisible = ref(false);
const selectedRequestForNotes = ref(null);
const isInterruptTimelineVisible = ref(false);
const selectedInterruptRequest = ref(null);
const interruptTimelineData = ref([]);

// Filtered departments based on selected department type
const filteredDepartments = computed(() => {
  if (!selectedDepartmentType.value) {
    return leaveBalanceStore.departments;
  }
  
  return leaveBalanceStore.departments.filter(
    dept => dept.DeptTypeId === selectedDepartmentType.value
  );
});

// Format date for display
const formatDisplayDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}/${month}/${day}`;
};

// Helper function to check if end date is less than or equal to server's today
const isEndDatePassed = (toDateString, timeNow) => {
  if (!toDateString || !timeNow) return false;
  
  // Use server's TIME_NOW directly from backend
  const serverToday = new Date(timeNow);
  serverToday.setHours(0, 0, 0, 0); // Reset time to start of day
  
  // Parse the date string - handle both ISO format and "YYYY/MM/DD" format
  let endDate;
  if (toDateString.includes('/')) {
    // Format: "YYYY/MM/DD"
    const [year, month, day] = toDateString.split('/').map(Number);
    endDate = new Date(year, month - 1, day);
  } else {
    // ISO format or other date string
    endDate = new Date(toDateString);
  }
  endDate.setHours(0, 0, 0, 0); // Reset time to start of day
  
  return endDate <= serverToday;
};

// Get status class for colored badges
const getStatusClass = (data) => {
  // Special color for status 3
  if (data.status === 3) {
    return 'bg-purple-100 text-purple-800';
  }
  
  // Default colors based on status
  if (data.status === 5) {
    return 'bg-green-100 text-green-800'; // تصديق
  } else if (data.status === 0) {
    return 'bg-blue-100 text-blue-800'; // منتظر
  } else if (data.status === 1) {
    return 'bg-yellow-100 text-yellow-800'; // سارية
  } else if (data.status === 2) {
    return 'bg-red-100 text-red-800'; // مرفوض
  }
  
  return 'bg-gray-100 text-gray-800';
};

// Filter data based on selected filters
const filteredData = computed(() => {
  return employeesOnVacation.value.filter((employee) => {
    const matchesDepartment = !selectedDepartment.value || 
      selectedDepartment.value === employee.departmentId;
    
    // Only filter by employee if it's a valid object (not a string from typing)
    const matchesEmployee = !selectedEmployee.value || 
      (typeof selectedEmployee.value === 'object' && 
       (employee.employeeId === selectedEmployee.value.id ||
        employee.employeeSerial === selectedEmployee.value.emp_serial));
    
    return matchesDepartment && matchesEmployee;
  });
});

// Paginated data
const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return filteredData.value.slice(start, end);
});

// Handle page change
const handlePageChange = (page) => {
  currentPage.value = page;
};

// Handle department type change
const onDepartmentTypeChange = () => {
  selectedDepartment.value = null;
  selectedEmployee.value = null;
  employeeSearchQuery.value = null;
  employeeSuggestions.value = [];
};

// Handle department change
const onDepartmentChange = () => {
  selectedEmployee.value = null;
  employeeSearchQuery.value = null;
  employeeSuggestions.value = [];
};

// Search employees
const searchEmployees = async (event) => {
  const query = event.query;
  
  // Clear previous timeout
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }

  // If department is selected, filter locally from employees on vacation
  if (selectedDepartment.value && employeesOnVacation.value.length > 0) {
    const departmentEmployees = employeesOnVacation.value.filter(
      emp => emp.departmentId === selectedDepartment.value
    );
    
    const filtered = departmentEmployees.filter(
      (employee) =>
        employee.employeeName.toLowerCase().includes(query.toLowerCase()) ||
        employee.employeeSerial.toString().includes(query) ||
        employee.employeeCode.toString().includes(query)
    );
    
    // Convert to format expected by AutoComplete
    employeeSuggestions.value = filtered.map(emp => ({
      id: emp.employeeId,
      emp_serial: emp.employeeSerial,
      employee_name: emp.employeeName
    }));
    return;
  }

  // If no department selected, search via API with debounce
  if (!query || query.length < 1) {
    employeeSuggestions.value = [];
    return;
  }

  // Set loading state
  isSearchingEmployees.value = true;

  // Debounce API call by 1000ms
  searchTimeout = setTimeout(async () => {
    try {
      await leaveBalanceStore.searchEmployees(query);
      employeeSuggestions.value = leaveBalanceStore.searchResults || [];
    } catch (error) {
      console.error("Error searching employees:", error);
      employeeSuggestions.value = [];
    } finally {
      isSearchingEmployees.value = false;
    }
  }, 1000);
};

// Handle employee select
const onEmployeeSelect = (event) => {
  // Set selectedEmployee when a valid employee object is selected
  if (event.value && typeof event.value === 'object' && (event.value.id || event.value.emp_serial)) {
    selectedEmployee.value = event.value;
    employeeSearchQuery.value = event.value; // Update search query to show selected employee name
  }
};

// Handle employee clear
const onEmployeeClear = () => {
  selectedEmployee.value = null;
  employeeSearchQuery.value = null;
  employeeSuggestions.value = [];
};

// Fetch employees currently on vacation
const fetchEmployeesOnVacation = async () => {
  isLoading.value = true;
  try {
    const response = await leaveRequestsStore.fetchEmployeesOnVacation();
    
    // The API returns data in response.data.listOfObjects
    const dataList = response.data?.listOfObjects || [];
    
    if (Array.isArray(dataList) && dataList.length > 0) {
      employeesOnVacation.value = dataList.map((item) => ({
        id: item.ReqId || `${item.EMP_SERIAL}_${item.AGAZA_TYPE_ID}_${item.AGAZA_START}`, // Use ReqId from API
        employeeId: item.EMP_SERIAL,
        employeeSerial: item.EMP_SERIAL,
        employeeCode: item.EMP_SERIAL,
        employeeName: item.EmployeeName,
        departmentId: item.DepartmentId,
        departmentName: item.DepartmentName || "",
        leaveTypeId: item.AGAZA_TYPE_ID,
        leaveTypeName: item.AGAZA_TYPE_NAME,
        fromDate: item.AGAZA_START,
        toDate: item.AGAZA_END,
        daysCount: item.NO_DAYS,
        requestId: item.ReqId, // Use ReqId directly from API response
        status: item.AGAZA_STATUS,
        statusName: item.AGAZA_STATUS_NAME,
        hasInterruptRequest: item.HAS_INTERRUPT_REQUEST || false,
        timeNow: item.TIME_NOW || null, // Server's current time
        isSpecial: item.IS_SPECIAL || false, // Special leave flag
        _original: item,
      }));
    } else {
      employeesOnVacation.value = [];
    }
  } catch (error) {
    console.error("Error fetching employees on vacation:", error);
    employeesOnVacation.value = [];
  } finally {
    isLoading.value = false;
  }
};

// Fetch interrupt requests for decision mode
const fetchInterruptRequests = async () => {
  isLoading.value = true;
  try {
    const response = await leaveRequestsStore.getInterruptRequests();
    
    // The API returns data in response.listOfObjects (response is already response.data from store)
    const dataList = response?.listOfObjects || [];
    
    if (Array.isArray(dataList) && dataList.length > 0) {
      interruptRequests.value = dataList.map((item) => ({
        id: item.ID,
        interruptRequestId: item.ID,
        agazaRequestId: item.AGAZA_REQUEST_ID,
        employeeId: item.EMP_SERIAL,
        employeeSerial: item.EMP_SERIAL,
        employeeCode: item.EMP_SERIAL,
        employeeName: item.EmployeeName,
        departmentId: item.DepartmentId,
        departmentName: item.DepartmentName || "",
        leaveTypeId: item.AGAZA_TYPE_ID,
        leaveTypeName: item.AGAZA_TYPE_NAME,
        fromDate: item.AGAZA_START,
        toDate: item.AGAZA_END,
        daysCount: item.NO_DAYS,
        requestId: item.AGAZA_REQUEST_ID,
        status: item.AGAZA_STATUS,
        statusName: item.AGAZA_STATUS_NAME,
        requestDate: item.REQUEST_DATE,
        decisionDate: item.DECISION_DATE,
        isAccepted: item.IS_ACCEPTED,
        notes: item.NOTES,
        hasInterruptRequest: item.HAS_INTERRUPT_REQUEST || false,
        timeNow: item.TIME_NOW || null, // Server's current time
        isSpecial: item.IS_SPECIAL || false, // Special leave flag
        _original: item,
      }));
      
      // Also populate employeesOnVacation for filtering compatibility
      employeesOnVacation.value = interruptRequests.value;
    } else {
      interruptRequests.value = [];
      employeesOnVacation.value = [];
    }
  } catch (error) {
    console.error("Error fetching interrupt requests:", error);
    interruptRequests.value = [];
    employeesOnVacation.value = [];
  } finally {
    isLoading.value = false;
  }
};

// Interrupt vacation (create interrupt request)
const interruptVacation = (employee) => {
  employeeToInterrupt.value = employee;
  isInterruptDialogVisible.value = true;
};

// Confirm interrupt (add interrupt request)
const confirmInterrupt = async (notes) => {
  if (!employeeToInterrupt.value) return;

  interruptingId.value = employeeToInterrupt.value.id;
  
  // Use ReqId directly from the data
  const requestId = employeeToInterrupt.value.requestId || employeeToInterrupt.value._original?.ReqId;
  
  if (!requestId) {
    interruptingId.value = null;
    return;
  }
  
  try {
    // Use AddInterruptRequest with notes
    await leaveRequestsStore.addInterruptRequest(requestId, notes || null);
    
    
    // Refresh the list
    await fetchEmployeesOnVacation();
    
    closeInterruptDialog();
  } catch (error) {
    console.error("Error adding interrupt request:", error);
  } finally {
    interruptingId.value = null;
  }
};

// Show decision dialog
const makeDecision = (request, isAccepted) => {
  requestToDecide.value = request;
  decisionType.value = isAccepted ? 'accept' : 'reject';
  isDecisionDialogVisible.value = true;
};

// Confirm decision
const confirmDecision = async () => {
  if (!requestToDecide.value) return;

  processingId.value = requestToDecide.value.id;
  
  const interruptRequestId = requestToDecide.value.interruptRequestId || requestToDecide.value._original?.ID;
  const isAccepted = decisionType.value === 'accept';
  
  if (!interruptRequestId) {
    processingId.value = null;
    return;
  }
  
  try {
    await leaveRequestsStore.makeInterruptDecision(interruptRequestId, isAccepted);
    
    const message = isAccepted 
      ? "تم قبول طلب قطع الإجازة بنجاح"
      : "تم رفض طلب قطع الإجازة بنجاح";
    
    
    // Refresh the list
    await fetchInterruptRequests();
    
    closeDecisionDialog();
  } catch (error) {
    console.error("Error making decision:", error);
  } finally {
    processingId.value = null;
  }
};

// Close decision dialog
const closeDecisionDialog = () => {
  isDecisionDialogVisible.value = false;
  requestToDecide.value = null;
  decisionType.value = 'accept';
};

// Show notes dialog
const showNotesDialog = (request) => {
  selectedRequestForNotes.value = request;
  isNotesDialogVisible.value = true;
};

// Close notes dialog
const closeNotesDialog = () => {
  isNotesDialogVisible.value = false;
  selectedRequestForNotes.value = null;
};

// Open interrupt timeline dialog
const openInterruptTimeline = async (request) => {
  selectedInterruptRequest.value = request;
  isInterruptTimelineVisible.value = true;
  
  // Fetch all interrupt request details to build timeline
  try {
    const response = await leaveRequestsStore.getInterruptRequests(request.requestId);
    const interruptRequests = response?.listOfObjects || [];
    
    if (interruptRequests.length > 0) {
      // Build timeline data from all interrupt requests
      interruptTimelineData.value = [];
      
      // Sort by REQUEST_DATE to show in chronological order
      const sortedRequests = [...interruptRequests].sort((a, b) => {
        const dateA = new Date(a.REQUEST_DATE);
        const dateB = new Date(b.REQUEST_DATE);
        return dateA - dateB;
      });
      
      sortedRequests.forEach((interruptRequest, index) => {
        // Add request creation entry
        interruptTimelineData.value.push({
          date: interruptRequest.REQUEST_DATE,
          title: `إنشاء طلب قطع الإجازة ${sortedRequests.length > 1 ? `#${index + 1}` : ''}`,
          description: `تم إنشاء طلب قطع الإجازة من قبل ${request.employeeName}`,
          notes: interruptRequest.NOTES || null,
          icon: "pi pi-file-plus",
          color: "#3B82F6",
          statusClass: "bg-blue-100 text-blue-800"
        });
        
        // Add decision if made
        if (interruptRequest.DECISION_DATE) {
          interruptTimelineData.value.push({
            date: interruptRequest.DECISION_DATE,
            title: interruptRequest.IS_ACCEPTED ? "تم قبول الطلب" : "تم رفض الطلب",
            description: interruptRequest.IS_ACCEPTED 
              ? "تم قبول طلب قطع الإجازة" 
              : "تم رفض طلب قطع الإجازة",
            notes: interruptRequest.NOTES || null,
            icon: interruptRequest.IS_ACCEPTED ? "pi pi-check-circle" : "pi pi-times-circle",
            color: interruptRequest.IS_ACCEPTED ? "#10B981" : "#EF4444",
            statusClass: interruptRequest.IS_ACCEPTED 
              ? "bg-green-100 text-green-800" 
              : "bg-red-100 text-red-800"
          });
        } else {
          interruptTimelineData.value.push({
            date: interruptRequest.REQUEST_DATE,
            title: "في انتظار القرار",
            description: "الطلب في انتظار اتخاذ القرار",
            notes: interruptRequest.NOTES || null,
            icon: "pi pi-clock",
            color: "#F59E0B",
            statusClass: "bg-yellow-100 text-yellow-800"
          });
        }
      });
    } else {
      interruptTimelineData.value = [];
    }
  } catch (error) {
    console.error("Error fetching interrupt request timeline:", error);
    interruptTimelineData.value = [];
  }
};

// Close interrupt timeline dialog
const closeInterruptTimeline = () => {
  isInterruptTimelineVisible.value = false;
  selectedInterruptRequest.value = null;
  interruptTimelineData.value = [];
};

// Close interrupt dialog
const closeInterruptDialog = () => {
  isInterruptDialogVisible.value = false;
  employeeToInterrupt.value = null;
};

// Print work return report
const printWorkReturnReport = (rowData) => {
  try {
    // Extract EmpId and agazaId from row data
    const empId = rowData.employeeSerial || rowData._original?.EMP_SERIAL;
    const agazaId = rowData.requestId || rowData._original?.REQ_ID;
    
    if (!empId || !agazaId) {
      console.error("Missing employee ID or request ID");
      return;
    }
    
    // Call store method to print work return report
    leaveRequestsStore.printWorkReturnReport(empId, agazaId);
  } catch (error) {
    console.error("Error printing work return report:", error);
  }
};

// Watch for filter changes to reset pagination
watch([selectedDepartment, selectedEmployee], () => {
  currentPage.value = 1;
});

// Lifecycle hook
onMounted(async () => {
  // Load data based on mode
  if (isDecisionMode.value) {
    await fetchInterruptRequests();
  } else {
    await fetchEmployeesOnVacation();
  }
  
  await Promise.all([
    leaveBalanceStore.fetchDepartments(),
    leaveBalanceStore.fetchDepartmentTypes()
  ]);
});
</script>

<style scoped>
/* Custom styles for the modern table */
:deep(.modern-table) {
  border-radius: 0.75rem;
  overflow: hidden;
}

:deep(.modern-table .p-datatable-header) {
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  border: none;
  padding: 1rem;
}

:deep(.modern-table .p-datatable-thead > tr > th) {
  background: #f1f5f9;
  color: #334155;
  font-weight: 600;
  font-size: 0.875rem;
  border: none;
  padding: 1rem 0.75rem;
  text-align: right;
}

:deep(.modern-table .p-datatable-tbody > tr > td) {
  border: none;
  border-bottom: 1px solid #f1f5f9;
  padding: 1rem 0.75rem;
  text-align: right;
}

:deep(.modern-table .p-datatable-tbody > tr:hover > td) {
  background-color: #f8fafc;
}

:deep(.modern-table .p-paginator) {
  background: #f8fafc;
  border: none;
  padding: 1rem;
  border-top: 1px solid #e2e8f0;
}

/* Status badge styling */
:deep(.bg-blue-100) {
  background-color: #dbeafe !important;
}

:deep(.text-blue-800) {
  color: #1e40af !important;
}

/* Scrollable table enhancements */
:deep(.p-datatable-scrollable-header) {
  background: #f1f5f9;
}

:deep(.p-datatable-scrollable-body) {
  background: white;
}

</style>


