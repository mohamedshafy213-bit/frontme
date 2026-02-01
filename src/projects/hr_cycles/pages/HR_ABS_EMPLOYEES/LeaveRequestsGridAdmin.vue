<template>
  <div class="min-h-full w-full bg-gradient-to-br from-slate-50 to-blue-50 p-1">
    <div class="">
      <!-- Top Bar with Logo and Actions -->
      <div class="bg-white rounded-2xl shadow-lg border border-slate-200 mb-1 overflow-hidden">
        <div class="p-2">
          <div class="flex items-center justify-between gap-6">
            <!-- Logo Section -->
            <div class="flex items-center gap-3">
              <div class="w-10 h-6 bg-blue-100 rounded-lg flex items-center justify-center">
                <Calendar class="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h1 class="text-base font-bold text-slate-800">
                  {{ pageTitle }} <span class="text-red-600 text-sm">(مدير)</span>
                </h1>
                <p class="text-slate-600 text-xs">
                  {{ pageDescription }}
                </p>
              </div>
            </div>
            <!-- Add Button -->
            <div class="flex items-center gap-2">
              <Button
             @click="openAddDialog"
                class="bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <Plus class="w-4 h-4" />
                <span>{{ addButtonText }}</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <!-- Search and Filter Section -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-200 mb-1 overflow-hidden">
        <div class="p-2">
          <div class="flex w-full gap-5 justify-between">
            <!-- Employee Filter -->
            <div class="flex w-full flex-col">
              <label class="text-sm font-semibold text-slate-800 mb-2">
                الموظف
              </label>
              <Select
                v-model="selectedEmployee"
                :options="allEmployees"
                optionLabel="employee_name"
                placeholder="اختر الموظف..."
                filter
                :filterMatchMode="'contains'"
                :virtualScrollerOptions="{ itemSize: 38 }"
                class="w-full"
                :showClear="true"
              />
            </div>

            <!-- Leave Type Filter -->
            <div v-if="categoryId == 1" class="flex w-full flex-col">
              <label class="text-sm font-semibold text-slate-800 mb-2">
                نوع الاجازة/الاذن
              </label>
              <Select
                v-model="selectedLeaveType"
                :options="leaveTypes"
                optionLabel="AGAZA_N"
                placeholder="اختر نوع الإجازة/الاذن..."
                class="w-full"
                :showClear="true"
              />
            </div>

            <!-- Department Filter -->
            <div v-if="categoryId == 2" class="flex w-full flex-col">
              <label class="text-sm font-semibold text-slate-800 mb-2">
                الجهة
              </label>
              <TreeSelect
                v-model="selectedDepartment"
                :scrollHeight="'300px'"
                selection-mode="single"
                :options="lookupData.departments"
                placeholder="اختر الجهة..."
                class="w-full"
              />
            </div>

            <!-- Clinic Filter -->
            <div v-if="categoryId == 3" class="flex w-full flex-col">
              <label class="text-sm font-semibold text-slate-800 mb-2">
                العيادة
              </label>
              <Select
                v-model="selectedClinic"
                :options="clinics"
                optionLabel="CLINIC_NAME"
                placeholder="اختر العيادة..."
                class="w-full"
                :showClear="true"
              />
            </div>

            <!-- From Date Filter -->
            <div class="flex w-full flex-col">
              <label class="text-sm font-semibold text-slate-800 mb-2">
                تاريخ البداية
              </label>
              <DatePicker
                v-model="filterFromDate"
                showButtonBar
                showIcon
                iconDisplay="input"
                dateFormat="yy/mm/dd"
                class="w-full"
                placeholder="اختر تاريخ البداية..."
              />
            </div>

            <!-- To Date Filter -->
            <div class="flex w-full flex-col">
              <label class="text-sm font-semibold text-slate-800 mb-2">
                تاريخ النهاية
              </label>
              <DatePicker
                v-model="filterToDate"
                :minDate="filterFromDate || null"
                showButtonBar
                showIcon
                iconDisplay="input"
                dateFormat="yy/mm/dd"
                class="w-full"
                placeholder="اختر تاريخ النهاية..."
              />
            </div>

            <!-- Status Filter -->
            <div class="flex w-full flex-col">
              <label class="text-sm font-semibold text-slate-800 mb-2">
                حالة التصديق
              </label>
              <Select
                v-model="selectedStatus"
                :options="leaveStatuses"
                optionLabel="AGAZA_STATUS_NAME"
                optionValue="ID"
                placeholder="اختر الحالة..."
                class="w-full"
                :showClear="true"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Leave Requests Table -->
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

        <!-- Loading State -->
        <div v-if="isLoadingGridData" class="text-center py-16">
          <div class="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock class="w-12 h-12 text-blue-600 animate-spin" />
          </div>
          <h3 class="text-xl font-semibold text-slate-800 mb-3">
            جاري تحميل البيانات...
          </h3>
          <p class="text-slate-500 text-base">
            يرجى الانتظار بينما نقوم بتحميل طلبات الإجازات/الاذونات
          </p>
        </div>

        <div v-else class="overflow-hidden">
          <!-- Data Table -->
          <DataTable
            ref="dataTable"
            :value="paginatedData"
            dataKey="requestId"
            class="modern-table m-2"
            :scrollable="true"
            scrollHeight="600px"
            selection-mode="single"
            v-model:selection="selectedRequest"
          >
            <template #empty>
              <div class="text-center py-16">
                <div class="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Calendar class="w-12 h-12 text-slate-400" />
                </div>
                <h3 class="text-xl font-semibold text-slate-700 mb-3">
                  لا توجد طلبات إجازات/اذونات
                </h3>
                <p class="text-slate-500 text-base">
                  لم يتم العثور على طلبات إجازات/اذونات مطابقة للبحث
                </p>
              </div>
            </template>

            <!-- Employee Name Column - NEW for Admin -->
            <Column
              field="employeeName"
              header="اسم الموظف"
              :sortable="true"
              class="min-w-[200px]"
            >
              <template #body="slotProps">
                <div class="flex items-center">
                  <User class="w-4 h-4 text-slate-500 ml-2" />
                  <span class="font-medium text-slate-800">
                    {{ slotProps.data.employeeName }}
                  </span>
                </div>
              </template>
            </Column>

            <!-- Leave Type Column -->
            <Column
              field="leaveTypeName"
              header="نوع الطلب"
              :sortable="true"
              
            >
              <template #body="slotProps">
                <div class="flex items-center gap-2">
                  <div class="w-4 h-4 bg-blue-500 rounded-full ml-3"></div>
                  <span class="font-semibold text-slate-800">
                    {{ slotProps.data.leaveTypeName }}
                  </span>
          
                </div>
              </template>
            </Column>

            <!-- Request Type (Personal / Student) -->
            <Column
              field="isForStudent"
              header="النوع"
              :sortable="true"
              class="min-w-[120px]"
            >
              <template #body="slotProps">
                <div v-if="slotProps.data.isForStudent" class="flex items-center gap-2">
                  <span class="inline-flex items-center px-2 py-1 rounded bg-purple-100 text-purple-700 text-xs font-medium">
                    <User class="w-3 h-3 mr-1" />
                    طالب
                  </span>
                </div>
                <div v-else class="flex items-center gap-2 text-xs text-slate-500">
                  <span class="inline-flex items-center px-2 py-1 rounded bg-slate-100 text-slate-600 text-xs font-medium">
                    شخصي
                  </span>
                </div>
              </template>
            </Column>

            <!-- Student Name Column -->
            <Column
              field="studentName"
              header="اسم الطالب"
              :sortable="true"
              class="min-w-[150px]"
            >
              <template #body="slotProps">
                <div v-if="slotProps.data.isForStudent" class="flex items-center gap-2">
                  <User class="w-4 h-4 text-blue-500" />
                  <span class="text-slate-700 font-medium">
                    {{ slotProps.data.studentName || '---' }}
                  </span>
                </div>
                <div v-else class="text-slate-400 text-sm">
                  -
                </div>
              </template>
            </Column>
   <!-- Clinic Column (only for categoryId == 3) -->
   <Column
              v-if="categoryId == 3"
              field="clinicName"
              header="العيادة"
              :sortable="true"
            >
              <template #body="slotProps">
                <div class="flex items-center">
                  <Building class="w-4 h-4 text-blue-500 ml-2" />
                  <span class="text-slate-700">{{ slotProps.data.clinicName }}</span>
                </div>
              </template>
            </Column>

            <!-- Request Date -->
            <Column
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

            <!-- From Date -->
            <Column
              field="fromDate"
              header="من تاريخ"
              :sortable="true"
              class="min-w-[150px]"
            >
              <template #body="slotProps">
                <span class="text-slate-700">{{ slotProps.data.fromDate }}</span>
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
                <span class="text-slate-700">{{ slotProps.data.toDate }}</span>
              </template>
            </Column>

            <!-- Days Count -->
            <Column
              field="daysCount"
              header="المدة المطلوبة"
              :sortable="true"
              class="min-w-[150px]"
            >
              <template #body="slotProps">
                <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                  {{ formatDaysToYMD(slotProps.data.daysCount) }}
                </span>
              </template>
            </Column>

            <!-- Department Column (only for categoryId == 2) -->
            <Column
              v-if="categoryId == 2"
              field="departmentName"
              header="الجهه"
              :sortable="true"
              class="min-w-[150px]"
            >
              <template #body="slotProps">
                <span class="text-slate-700">{{ slotProps.data.departmentName }}</span>
              </template>
            </Column>

         
            <!-- Current Status -->
            <Column
              field="status"
              header="الحالة الحالية"
              :sortable="true"
              class="min-w-[150px]"
            >
              <template #body="slotProps">
                <span
                  :class="`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getCurrentStatusClass(slotProps.data)}`"
                >
                  {{ getCurrentStatusName(slotProps.data) }}
                </span>
              </template>
            </Column>

            <!-- Approval Status -->
            <Column
              field="approvalStatus"
              header="التصديق"
              :sortable="true"
              class="min-w-[120px]"
            >
              <template #body="slotProps">
                <div class="flex items-center justify-center">
                  <span
                    v-if="slotProps.data.approvalStatus == 1"
                    :class="`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium cursor-pointer ${getStatusClass(slotProps.data)}`"
                    @click="openTimeline(slotProps.data)"
                  >
                    <CheckCircle class="w-4 h-4 mr-1" />
                    موافق
                  </span>
                  <Button
                    v-else
                    class="bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full border-0"
                    @click="openTimeline(slotProps.data)"
                    size="small"
                  >
                    <AlertCircle class="w-4 h-4" />
                  </Button>
                </div>
              </template>
            </Column>

            <!-- Actions Column -->
            <Column header="الإجراءات" :sortable="false" style="width: 200px">
              <template #body="slotProps">
                <div class="flex gap-2 justify-center">
                  <Button
                    @click="printReport(slotProps.data)"
                    size="small"
                    outlined
                    severity="success"
                    v-tooltip.top="'طباعة'"
                    class="bg-green-50 hover:bg-green-100 text-green-700 px-3 py-1 rounded-lg transition-colors"
                  >
                    <Download class="w-5 h-5" />
                  </Button>

                  <Button
                    v-if="slotProps.data.status == 0"
                    @click="editRequest(slotProps.data)"
                    size="small"
                    outlined
                    v-tooltip.top="'تعديل'"
                    class="bg-blue-600 hover:bg-blue-100 text-blue px-3 py-1 rounded-lg transition-colors"
                  >
                    <Pencil class="w-5 h-5" />
                  </Button>

                  <Button
                    v-if="slotProps.data.status == 0"
                    @click="showDeleteConfirmation(slotProps.data)"
                    size="small"
                    outlined
                    v-tooltip.top="'حذف'"
                    class="!bg-red-50 !border !border-red-300 hover:bg-red-100 px-3 py-1 rounded-lg transition-colors"
                  >
                    <Trash class="w-5 h-5 text-red-600" />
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
            :item-text="'طلب'"
            @page-change="handlePageChange"
          />
        </div>
      </div>
    </div>
  </div>

  <!-- Timeline Dialog -->
  <HR_ABS_EMPLOYEES_TIMELINE
    v-if="isTimelineVisible"
    @closeDialog="isTimelineVisible = false"
    :showTimeLine="isTimelineVisible"
    :currRow="currentRowData"
  />

  <LeaveRequestDialog
  v-model="visibile"
  @closeDialog="visibile = false"
  :leaveTypes="leaveTypes"
  :leaveStatuses="leaveStatuses"
  :isAddMode="isAddMode"
  :requestId="editingRequestId"
  :editData="editData"
  :allEmployees="allEmployees"
  :isLoadingEmployees="isLoadingEmployees"
  :isAdminMode="true"
  @fetchEmployees="fetchAllEmployees"
  @success="onDialogSuccess"
/>
  <!-- Delete Confirmation Dialog -->
  <DeleteDialog
    v-model="isDeleteDialogVisible"
    v-if="isDeleteDialogVisible"
    :confirm="confirmDelete"
    :itemName="itemToDelete?.leaveTypeName || 'غير محدد'"
    :itemType="getRequestType()"
    @closeDialog="closeDeleteDialog"
  />
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useRoute } from "vue-router";
import HR_ABS_EMPLOYEES_TIMELINE from "./HR_ABS_EMPLOYEES_TIMELINE.vue";
import LeaveRequestDialog from "./LeaveRequestDialog.vue";
import { useLeaveRequestsStore } from "@/projects/hr_cycles/stores/leaveRequestsStore.js";
import { useLeaveTypesStore } from "@/projects/hr_cycles/stores/leaveTypesStore.js";
import { useLeaveBalanceStore } from "@/projects/hr_cycles/stores/leaveBalanceStore.js";
import TreeSelect from "primevue/treeselect";

// Initialize dependencies
const route = useRoute();
const leaveRequestsStore = useLeaveRequestsStore();
const leaveTypesStore = useLeaveTypesStore();
const leaveBalanceStore = useLeaveBalanceStore();
const isAddMode = ref(true);
// Emits
const emit = defineEmits(["editAction"]);

// Reactive data
const formData = defineModel();
const editData = ref();
const isDeleteDialogVisible = ref(false);
const itemToDelete = ref();
const isTimelineVisible = ref(false);
const visibile = ref(false);
const selectedRequest = ref({});
const currentRowData = ref({});
const editingRequestId = ref(null);
const leaveRequestsData = ref([]);
const allEmployees = ref([]);
const isLoadingEmployees = ref(false);
const employeesLoaded = ref(false);
const isLoadingGridData = ref(false);

// Filter states
const selectedEmployee = ref(null);
const selectedLeaveType = ref(null);
const selectedDepartment = ref(null);
const selectedClinic = ref(null);
const selectedStatus = ref(null);
const filterFromDate = ref(null);
const filterToDate = ref(null);

// Pagination
const currentPage = ref(1);
const itemsPerPage = ref(5);

// Computed properties from stores
const categoryId = computed(() => {
  return Number(route.params.categoryId);
});

// Dynamic page title and description based on category
const pageTitle = computed(() => {
  switch (categoryId.value) {
    case 1:
      return "إدارة طلبات الإجازات/الاذونات";
    case 2:
      return "إدارة طلبات المأمورية";
    case 3:
      return "إدارة طلبات العيادة";
    default:
      return "إدارة الطلبات";
  }
});

const pageDescription = computed(() => {
  switch (categoryId.value) {
    case 1:
      return "عرض وإدارة طلبات الإجازات/الاذونات لجميع الموظفين";
    case 2:
      return "عرض وإدارة طلبات المأمورية لجميع الموظفين";
    case 3:
      return "عرض وإدارة طلبات العيادة لجميع الموظفين";
    default:
      return "عرض وإدارة الطلبات لجميع الموظفين";
  }
});

const addButtonText = computed(() => {
  switch (categoryId.value) {
    case 1:
      return "إضافة طلب إجازة/اذن جديد";
    case 2:
      return "إضافة طلب مأمورية جديد";
    case 3:
      return "إضافة طلب عيادة جديد";
    default:
      return "إضافة طلب جديد";
  }
});

const leaveTypes = computed(() => {
  // Only return agaza types when categoryId is 1, otherwise return empty array
  return categoryId.value === 1 ? (leaveTypesStore.agazaTypes || []) : [];
});
const leaveStatuses = computed(() => leaveTypesStore.agazaStats || []);

// Lookup data for departments (when categoryId == 2)
const lookupData = computed(() => ({
  departments: leaveTypesStore.departments || []
}));

// Clinics data for category 3
const clinics = computed(() => leaveTypesStore.clinics || []);

const isDepartmentFilterEmpty = () => {
  return JSON.stringify(selectedDepartment.value) == "{}";
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}/${month}/${day}`;
};

const formatDisplayDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("en-CA");
};

// Helper function to check if end date is less than or equal to server's today
const isEndDatePassed = (toDateString, timeNow) => {
  if (!toDateString || !timeNow) return false;
  
  // Use server's TIME_NOW directly from backend
  const serverToday = new Date(timeNow);
  serverToday.setHours(0, 0, 0, 0); // Reset time to start of day
  
  // Parse the date string (format: "YYYY/MM/DD")
  const [year, month, day] = toDateString.split('/').map(Number);
  const endDate = new Date(year, month - 1, day);
  endDate.setHours(0, 0, 0, 0); // Reset time to start of day
  
  return endDate <= serverToday;
};

// Convert days to years, months, days format
const formatDaysToYMD = (totalDays) => {
  if (!totalDays || totalDays <= 0) return '0 يوم';
  
  const years = Math.floor(totalDays / 365);
  const months = Math.floor((totalDays % 365) / 30);
  const days = Math.floor((totalDays % 365) % 30);
  
  const parts = [];
  if (years > 0) parts.push(`${years}  سنة`);
  if (months > 0) parts.push(`${months}  شهر`);
  if (days > 0) parts.push(`${days}  يوم`);
  
  return parts.join(', ') || '0 يوم';
};

// Transform data to use consistent naming
const normalizedData = computed(() => {
  return leaveRequestsData.value.map(item => {
    // Look up employee name from allEmployees array using EMP_SERIAL
    const employee = allEmployees.value.find(emp => emp.id == item.EMP_SERIAL);
    const employeeName = employee?.employee_name || item.EMPLOYEE_NAME || 'غير محدد';
    
    return {
      requestId: item.REQ_ID,
      leaveTypeName: item.ABS_TYPE_NAME,
      requestDate: item.ACT__DATE,
      fromDate: item.FROM__DATE,
      toDate: item.TO__DATE,
      daysCount: item.DAYS_NO,
      departmentName: item.UNITE_NAME,
      departmentId: item.To_unite,
      clinicName: item.CLINIC_NAME,
      clinicId: item.CLINIC_ID,
      approvalStatus: item.ABSENCE_STATUS,
      status: item.AGAZA_STATUS,
      employeeCode: item.all_EMP_C,
      employeeSerial: item.EMP_SERIAL,
      employeeEmpSerial: item.EMP_EMP_SERIAL,
      employeeName: employeeName, // Look up from allEmployees array
      isSpecial: item.IS_SPECIAL || false,
      timeNow: item.TIME_NOW, // Use server's TIME_NOW directly from backend
      // Leave for Student feature
      isForStudent: item.IS_FOR_STUDENT,
      forPersonId: item.FOR_PERSON_ID,
      studentName: item.StudentName,
      // Keep original data for compatibility
      _original: item
    };
  });
});

// Create a computed property for status lookup based on store data
const statusLookup = computed(() => {
  const lookup = {};
  leaveStatuses.value.forEach(status => {
    lookup[status.ID] = {
      name: status.AGAZA_STATUS_NAME,
      cssClass: getStatusCssClass(status.ID, status.AGAZA_STATUS_NAME)
    };
  });
  return lookup;
});

// Function to determine CSS class based on status
const getStatusCssClass = (statusId, statusName) => {
  const statusName_lower = statusName?.toLowerCase() || '';
  
  if (statusName_lower.includes('منتظر') || statusName_lower.includes('pending')) {
    return 'status-pending';
  } else if (statusName_lower.includes('سارية') || statusName_lower.includes('موافق') || statusName_lower.includes('approved')) {
    return 'status-approved';
  } else if (statusName_lower.includes('لم يوافق عليها') || statusName_lower.includes('rejected')) {
    return 'status-rejected';
  } else if (statusName_lower.includes('تصديق') || statusName_lower.includes('completed')) {
    return 'status-completed';
  }
  
  return 'status-default';
};

// Function to get current status name
const getCurrentStatusName = (data) => {
  const status = statusLookup.value[data.status];
  return status ? status.name : 'غير محدد';
};

// Function to get current status class for colored badges
const getCurrentStatusClass = (data) => {
  const status = statusLookup.value[data.status];
  if (!status) return 'bg-gray-100 text-gray-800';
  
  // Special color for status 3
  if (data.status === 3) {
    return 'bg-purple-100 text-purple-800';
  }
  
  const statusName_lower = status.name?.toLowerCase() || '';
  
  if (statusName_lower.includes('منتظر') || statusName_lower.includes('pending')) {
    return 'bg-blue-100 text-blue-800';
  } else if (statusName_lower.includes('سارية')) {
    return 'bg-yellow-100 text-yellow-800';
  } else if (statusName_lower.includes('لم يوافق عليها') || statusName_lower.includes('rejected')) {
    return 'bg-red-100 text-red-800';
  } else if (statusName_lower.includes('تصديق') || statusName_lower.includes('completed')) {
    return 'bg-green-100 text-green-800';
  }
  
  return 'bg-gray-100 text-gray-800';
};

// Function to get status badge class for the approval status column
const getStatusClass = (record) => {
  const statusName_lower = record.approvalStatus === 1 ? 'موافق' : 'منتظر';
  
  if (statusName_lower.includes('منتظر') || statusName_lower.includes('pending')) {
    return "bg-blue-100 text-blue-800";
  } else if (statusName_lower.includes('سارية') || statusName_lower.includes('موافق') || statusName_lower.includes('approved')) {
    return "bg-green-100 text-green-800";
  } else if (statusName_lower.includes('لم يوافق عليها') || statusName_lower.includes('rejected')) {
    return "bg-red-100 text-red-800";
  } else if (statusName_lower.includes('تصديق') || statusName_lower.includes('completed')) {
    return "bg-purple-100 text-purple-800";
  }
  
  return "bg-blue-100 text-blue-800";
};

const filteredData = computed(() => {
  return normalizedData.value.filter((request) => {
    return (
      // Filter by employee
      (selectedEmployee.value
        ? request.employeeSerial == selectedEmployee.value.id
        : true) &&
      // Filter by status
      (selectedStatus.value !== null
        ? request.status == selectedStatus.value
        : true) &&
      // Filter by leave type
      (selectedLeaveType.value
        ? request.leaveTypeName == selectedLeaveType.value.AGAZA_N
        : true) &&
      // Department filter (only for categoryId == 2)
      (!isDepartmentFilterEmpty() && selectedDepartment.value
        ? request.departmentId == Object.keys(selectedDepartment.value)[0]
        : true) &&
      // Clinic filter (only for categoryId == 3)
      (selectedClinic.value
        ? request.clinicId == selectedClinic.value.ID
        : true) &&
      // Date range filters
      (filterFromDate.value
        ? request.fromDate >= formatDate(filterFromDate.value)
        : true) &&
      (filterToDate.value
        ? request.toDate <= formatDate(filterToDate.value)
        : true)
    );
  });
});

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return filteredData.value.slice(start, end);
});

// Methods
const fetchAllEmployees = async () => {
  // Only fetch if not already loaded
  if (employeesLoaded.value) {
    return;
  }
  
  isLoadingEmployees.value = true;
  try {
    await leaveBalanceStore.fetchEmployees();
    allEmployees.value = leaveBalanceStore.employees || [];
    employeesLoaded.value = true;
    console.log("Fetched employees:", allEmployees.value.length, "employees");
  } catch (error) {
    console.error("Error fetching employees:", error);
    allEmployees.value = [];
  } finally {
    isLoadingEmployees.value = false;
  }
};

const handlePageChange = (page) => { 
  currentPage.value = page;
};
const openAddDialog = () => {
  isAddMode.value = true;
  editingRequestId.value = null;
  formData.value = {};
  editData.value = null;
  leaveRequestsStore.edit_data = null;
  visibile.value = true;
};
const editRequest = (request) => {
  
  // Set to edit mode
  isAddMode.value = false;
  editingRequestId.value = request.requestId;
  
  // Prepare form data for the dialog
  formData.value = {
    fromDate: request.fromDate,
    toDate: request.toDate,
    daysCount: request.daysCount,
    requestDate: request.requestDate,
    departmentName: request.departmentName,
  };

  // Prepare detailed edit data with ORIGINAL data for approvals
  editData.value = {
    fromDate: request.fromDate,
    toDate: request.toDate,
    daysCount: request.daysCount,
    requestDate: request.requestDate,
    departmentName: request.departmentName,
    departmentId: request.departmentId,
    clinicName: request.clinicName,
    clinicId: request.clinicId,
    requestId: request.requestId,
    leaveTypeName: request.leaveTypeName,
    employeeCode: request.employeeCode,
    employeeEmpSerial: request.employeeEmpSerial,
    employeeSerial: request.employeeSerial,
    // IMPORTANT: Add original data for reference - this contains EMP_DEMAND_APPROVAL
    _original: request._original
  };
  
  // Store in store for reference (if needed)
  leaveRequestsStore.edit_data = editData.value;
  
 
  // Open dialog
  visibile.value = true;
};

const showDeleteConfirmation = (request) => {
  isDeleteDialogVisible.value = true;
  itemToDelete.value = request;
};
const onDialogSuccess = async () => {
  await fetchLeaveRequestsData();
  visibile.value = false;
  // Reset form state
  isAddMode.value = true;
  editData.value = null;
  formData.value = {};
};
const closeDeleteDialog = () => {
  isDeleteDialogVisible.value = false;
  itemToDelete.value = null;
};

const getRequestType = () => {
  switch (categoryId.value) {
    case 1:
      return 'طلب الإجازة/الاذن';
    case 2:
      return 'طلب المأمورية';
    case 3:
      return 'طلب العيادة';
    default:
      return 'الطلب';
  }
};

const confirmDelete = () => {
  if (itemToDelete.value) {
    deleteRequest(itemToDelete.value.requestId, itemToDelete.value);
  }
};

const deleteRequest = async (requestId, requestData) => {
 
    try {
      await leaveRequestsStore.deleteLeaveRequest(requestId);
      // Refresh data after deletion
      await fetchLeaveRequestsData();
      
      closeDeleteDialog();

    } catch (error) {
      closeDeleteDialog();

    }
  }


const openTimeline = (request) => {
  currentRowData.value = request._original;
  isTimelineVisible.value = true;
};

const printReport = (rowData) => {
  try { debugger; 
    const requestId = rowData.requestId || rowData._original?.REQ_ID;
    const empId = rowData.employeeSerial || rowData._original?.empSerial || rowData._original?.EMP_SERIAL;
    const isSpecial = rowData.isSpecial || rowData._original?.IS_SPECIAL || false;
    
    if (!requestId) {
      console.error("Missing request ID");
      return;
    }
    
    // If IS_SPECIAL is true, call PRINT_AgazaWogobya_REPORT
    if (isSpecial) {
      if (!empId) {
        console.error("Missing employee ID for special report");
        return;
      }
      leaveRequestsStore.printAgazaWogobyaReport(requestId, empId);
    } else {
      // Otherwise, call the regular print report
      leaveRequestsStore.printReport(requestId, categoryId.value);
    }
  } catch (error) {
    console.error("Error printing report:", error);
  }
};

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

// Fetch data methods - ADMIN version uses fetchAllLeaveRequests
const fetchLeaveRequestsData = async () => {
  try {
    isLoadingGridData.value = true;
    const response = await leaveRequestsStore.fetchAllLeaveRequests(categoryId.value);
    // API returns data in response.data.listOfObjects structure
    leaveRequestsData.value = response?.data?.listOfObjects || response?.listOfObjects || [];
  } catch (error) {
    console.error('Error fetching leave requests:', error);
    leaveRequestsData.value = [];
  } finally {
    isLoadingGridData.value = false;
  }
};

const loadReferenceData = async () => {
  try {
    const promises = [
      leaveTypesStore.fetchLeaveStatuses(),
      // Load departments if needed for category 2
      categoryId.value === 2 ? leaveTypesStore.fetchDepartments?.() : Promise.resolve()
    ];
    
    // Only fetch agaza types when categoryId is 1 (agaza requests)
    if (categoryId.value === 1) {
      promises.push(leaveTypesStore.fetchLeaveTypes());
    }

    // Load clinics for category 3
    if (categoryId.value === 3) {
      promises.push(leaveTypesStore.fetchClinics());
    }
    
    await Promise.all(promises);
  } catch (error) {
    console.error('Error loading reference data:', error);
  }
};

// Watch for route changes
watch(categoryId, async (newVal, oldVal) => {
  if (newVal !== oldVal) {
    await Promise.all([
      loadReferenceData(),
      fetchLeaveRequestsData()
    ]);
  }
});

// Lifecycle hook
onMounted(async () => {
  await Promise.all([
    loadReferenceData(),
    fetchLeaveRequestsData(),
    fetchAllEmployees() // Load all employees for admin filtering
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

:deep(.bg-yellow-100) {
  background-color: #fef3c7 !important;
}

:deep(.bg-green-100) {
  background-color: #dcfce7 !important;
}

:deep(.bg-red-100) {
  background-color: #fee2e2 !important;
}

:deep(.bg-gray-100) {
  background-color: #f3f4f6 !important;
}

:deep(.text-blue-800) {
  color: #1e40af !important;
}

:deep(.text-yellow-800) {
  color: #92400e !important;
}

:deep(.text-green-800) {
  color: #166534 !important;
}

:deep(.text-red-800) {
  color: #991b1b !important;
}

:deep(.text-gray-800) {
  color: #1f2937 !important;
}

/* Frozen column styling */
:deep(.p-datatable-frozen-column) {
  background-color: #f8fafc !important;
  z-index: 1;
}

/* Scrollable table enhancements */
:deep(.p-datatable-scrollable-header) {
  background: #f1f5f9;
}

:deep(.p-datatable-scrollable-body) {
  background: white;
}
</style>


