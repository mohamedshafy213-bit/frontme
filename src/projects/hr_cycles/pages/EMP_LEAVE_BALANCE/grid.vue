<template>
  <div class="min-h-full w-full bg-gradient-to-br from-slate-50 to-blue-50 p-1">
    <div class="">
      <!-- Top Bar with Logo and Actions -->
      <div
        class="bg-white rounded-2xl shadow-lg border border-slate-200 mb-1 overflow-hidden"
      >
        <div class="p-2">
          <div class="flex items-center justify-between gap-6">
            <!-- Logo Section -->
            <div class="flex items-center gap-3">
              <div
                class="w-10 h-6 bg-green-100 rounded-lg flex items-center justify-center"
              >
                <i class="pi pi-calendar text-green-600 text-lg"></i>
              </div>
              <div>
                <h1 class="text-base font-bold text-slate-800">
                  {{
                    isTransferredView
                      ? "إدارة الأرصدة المرحلة"
                      : "إدارة أرصدة الإجازات"
                  }}
                </h1>
                <p class="text-slate-600 text-xs">
                  {{
                    isTransferredView
                      ? "نظام إدارة الأرصدة المرحلة للموظفين"
                      : "نظام إدارة أرصدة إجازات الموظفين"
                  }}
                </p>
              </div>
            </div>
            <!-- Sync Button -->
            <div class="flex items-center gap-2">
              <Button
                v-if="isTransferredView"
                @click="syncEmployees"
                :disabled="leaveBalanceStore.isLoading || isSyncing"
                :class="{
                  'bg-blue-600 hover:bg-blue-700 text-white':
                    !leaveBalanceStore.isLoading && !isSyncing,
                  'bg-gray-400 text-gray-600 cursor-not-allowed':
                    leaveBalanceStore.isLoading || isSyncing,
                }"
                class="px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
              >
                <i
                  :class="{
                    'pi pi-refresh text-sm':
                      !leaveBalanceStore.isLoading && !isSyncing,
                    'pi pi-spin pi-spinner text-sm':
                      leaveBalanceStore.isLoading || isSyncing,
                  }"
                ></i>
                <span>
                  {{
                    leaveBalanceStore.isLoading || isSyncing
                      ? "جاري المزامنة..."
                      : "مزامنة الموظفين"
                  }}
                </span>
              </Button>

              <Button
                v-else
                @click="visible = true"
                class="bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <i class="pi pi-plus text-sm"></i>
                <span>إضافة سجل جديد</span>
              </Button>
            </div>

            <!--  Overlay for Sync Operation -->
            <div
              v-if="isSyncing"
              class="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50"
            >
              <div
                class="bg-white rounded-xl p-8 max-w-md mx-4 text-center shadow-2xl"
              >
                <div
                  class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4"
                >
                  <i class="pi pi-spin pi-spinner text-2xl text-blue-600"></i>
                </div>
                <h3 class="text-xl font-semibold text-slate-800 mb-2">
                  جاري مزامنة الموظفين
                </h3>
                <p class="text-slate-600 mb-4">
                  يرجى الانتظار، هذه العملية قد تستغرق بضع دقائق...
                </p>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div
                    class="bg-blue-600 h-2 rounded-full animate-pulse"
                    style="width: 45%"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Search and Filter Section -->
      <div
        class="bg-white rounded-xl shadow-sm border border-slate-200 mb-1 overflow-hidden"
      >
        <div class="p-2">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
            <div class="flex flex-col">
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
            <!-- Department Dropdown -->
            <div class="flex flex-col">
    <label class="text-sm font-semibold text-slate-800 mb-2">
      اختيار الإدارة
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

            <!-- Employee Search -->
            <div class="flex flex-col">
              <label class="text-sm font-semibold text-slate-800 mb-2">
                البحث عن موظف
              </label>
              <div class="relative">
                <AutoComplete
                  v-model="selectedEmployee"
                  :suggestions="filteredEmployees"
                  @complete="searchEmployees"
                  filter
                  @item-select="onEmployeeSelect"
                  optionLabel="employee_name"
                  placeholder="البحث بالاسم أو رقم الموظف..."
                  class="w-full"
                  :loading="isSearchingEmployees"
                  :pt="{
                    input: {
                      class:
                        'h-10 text-sm px-4 pr-10 bg-slate-50 border-2 border-slate-300 focus:bg-white focus:border-blue-500 rounded-xl transition-all duration-200 w-full',
                    },
                    panel: {
                      class:
                        'mt-2 border-2 border-slate-200 rounded-xl shadow-xl bg-white z-50 max-h-64 overflow-hidden',
                    },
                    list: {
                      class: 'bg-white rounded-xl p-2 max-h-60 overflow-y-auto',
                    },
                    item: {
                      class:
                        'bg-white hover:bg-blue-50 rounded-lg transition-colors duration-200 mb-1 flex-shrink-0',
                    },
                  }"
                >
                  <template #item="slotProps">
                    <div
                      class="flex gap-4 items-center p-3 cursor-pointer bg-white hover:bg-blue-50 rounded-lg transition-colors duration-200"
                    >
                      <div
                        class="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0"
                      >
                        <i class="pi pi-user text-blue-600 text-sm"></i>
                      </div>
                      <div class="flex-1 min-w-0">
                        <div class="font-bold text-slate-800 text-sm truncate">
                          {{ slotProps.item.employee_name }}
                        </div>
                        <div class="text-xs text-slate-500 mt-1 truncate">
                          رقم الموظف:
                          {{
                            slotProps.item.EMP_SERIAL
                              ? slotProps.item.EMP_SERIAL
                              : slotProps.item.emp_serial
                          }}
                        </div>
                      </div>
                      <div class="text-slate-400 flex-shrink-0">
                        <i class="pi pi-chevron-left text-xs"></i>
                      </div>
                    </div>
                  </template>
                </AutoComplete>
                <div
                  class="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"
                >
                  <i class="pi pi-search"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Leave Balances Table -->
      <div
        v-if="showTable"
        class="bg-white rounded-xl shadow-sm border border-slate-200 flex-1"
      >
        <div class="px-3 py-1 border-b border-slate-100">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-600">
                عدد السجلات: {{ leaveBalanceStore.leaveBalances.length }}
              </p>
            </div>
          </div>
        </div>

        <div class="overflow-hidden">
          <!-- Loading State -->
          <div
            v-if="leaveBalanceStore.loadingLeaveBalances"
            class="text-center py-16"
          >
            <div
              class="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <i class="pi pi-spin pi-spinner text-3xl text-blue-600"></i>
            </div>
            <h3 class="text-xl font-semibold text-slate-800 mb-3">
              جاري تحميل أرصدة الإجازات...
            </h3>
          </div>

          <!-- Data Table -->
          <DataTable
            v-else
            :value="paginatedBalances"
            dataKey="id"
            class="modern-table m-2"
            editMode="cell"
            @cell-edit-complete="onCellEditComplete"
            :scrollable="true"
            scrollHeight="600px"
          >
            <template #empty>
              <div class="text-center py-16">
                <div
                  class="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <i class="pi pi-calendar text-3xl text-slate-400"></i>
                </div>
                <h3 class="text-xl font-semibold text-slate-700 mb-3">
                  لا توجد أرصدة إجازات
                </h3>
                <p class="text-slate-500 text-base">
                  <template v-if="selectedDepartment || selectedEmployee">
                    {{ selectedEmployee ? "هذا الموظف" : "هذه الإدارة" }} لا
                    يحتوي على سجلات.
                    <span v-if="!isTransferredView"
                      >اضغط على زر الإضافة لإضافة سجلات.</span
                    >
                  </template>
                  <template v-else>
                    اختر إدارة أو ابحث عن موظف لعرض أرصدة الإجازات
                  </template>
                </p>
              </div>
            </template>

            <!-- Employee Serial Number -->
            <Column
              field="EMP_SERIAL"
              header="رقم الموظف"
              :sortable="true"
              class="min-w-[60px]"
              frozen
            >
              <template #body="slotProps">
                <span class="font-bold text-slate-800">{{
                  slotProps.data.EMP_SERIAL
                }}</span>
              </template>
            </Column>

            <!-- Employee Name -->
            <Column
              field="employee_name"
              header="اسم الموظف"
              :sortable="true"
              class="min-w-[200px]"
              frozen
            >
              <template #body="slotProps">
                <div class="flex items-center">
                  <div class="w-4 h-4 bg-blue-500 rounded-full ml-3"></div>
                  <span
                    class="font-semibold text-slate-800 cursor-pointer"
                    v-tooltip.top="slotProps.data.employee_name"
                    :title="slotProps.data.employee_name"
                  >
                    {{ truncateEmployeeName(slotProps.data.employee_name) }}
                  </span>
                </div>
              </template>
            </Column>

            <!-- Department Name - Only show in transferred view -->
            <Column
              field="department_name"
              header="الإدارة"
              :sortable="true"
              class="min-w-[150px]"
            >
              <template #body="slotProps">
                <span
                  class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-cyan-100 text-cyan-800"
                >
                  {{ slotProps.data.department_name || "غير محدد" }}
                </span>
              </template>
            </Column>

            <!-- Birth Date - Only show when NOT in transferred view -->
            <Column
              v-if="!isTransferredView"
              field="birth_date"
              header="تاريخ الميلاد"
              :sortable="true"
              class="min-w-[130px]"
            >
              <template #body="slotProps">
                <div class="flex items-center gap-2">
                  <i class="pi pi-gift text-pink-600 text-sm"></i>
                  <span class="text-slate-700 text-sm">{{
                    slotProps.data.birth_date
                  }}</span>
                </div>
              </template>
            </Column>

            <!-- Join Date - Only show when NOT in transferred view -->
            <Column
              v-if="!isTransferredView"
              field="join_date"
              header="تاريخ استلام العمل"
              :sortable="true"
              class="min-w-[130px]"
            >
              <template #body="slotProps">
                <div class="flex items-center gap-2">
                  <i class="pi pi-calendar text-emerald-600 text-sm"></i>
                  <span class="text-slate-700 text-sm">
                    {{
                      slotProps.data.join_date == ""
                        ? "لا يوجد "
                        : slotProps.data.join_date
                    }}</span
                  >
                </div>
              </template>
            </Column>

            <!-- Appointment Date - Only show when NOT in transferred view -->
            <Column
              v-if="!isTransferredView"
              field="appointment_date"
              header="تاريخ التعيين"
              :sortable="true"
              class="min-w-[130px]"
            >
              <template #body="slotProps">
                <div class="flex items-center gap-2">
                  <i class="pi pi-briefcase text-violet-600 text-sm"></i>
                  <span class="text-slate-700 text-sm">{{
                    slotProps.data.appointment_date == ""
                      ? "غير معين"
                      : slotProps.data.appointment_date
                  }}</span>
                </div>
              </template>
            </Column>

            <!-- Year -->
            <Column
              field="YER"
              header="السنة"
              :sortable="true"
              v-if="isTransferredView"
              class="min-w-[100px]"
            >
              <template #body="slotProps">
                <span class="text-slate-700">{{ slotProps.data.YER }}</span>
              </template>
            </Column>

            <!-- Leave Type -->
            <Column
              field="AGAZA_TYPE_ID"
              header="نوع الإجازة"
              :sortable="true"
              class="min-w-[150px]"
            >
              <template #body="slotProps">
                <span
                  class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-teal-100 text-teal-800"
                >
                  {{ (slotProps.data.AGAZA_TYPE_NAME) }}
                </span>
              </template>
            </Column>

            <!-- Regular Leave Balance - Now Editable when not in transferred view -->
            <Column
              v-if="!isTransferredView"
              field="AGAZA_RASID"
              header="رصيد الإجازة"
              :sortable="true"
            >
              <template #body="slotProps">
                <div v-if="!editingRows[slotProps.data.ID]">
                  <span
                    class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                  >
                    {{ slotProps.data.AGAZA_RASID }}
                  </span>
                </div>
                <div v-else>
                  <InputNumber
                    v-model="editingData[slotProps.data.ID].AGAZA_RASID"
                    :min="0"
                    :max="365"
                    :class="getValidationClass('AGAZA_RASID', slotProps.data)"
                    :pt="{
                      input: {
                        class:
                          ' p-2 border rounded focus:outline-none focus:ring-2',
                      },
                    }"
                  />
                  <div
                    v-if="getValidationError('AGAZA_RASID', slotProps.data)"
                    class="text-red-500 text-xs mt-1"
                  >
                    {{ getValidationError("AGAZA_RASID", slotProps.data) }}
                  </div>
                </div>
              </template>
            </Column>

            <!-- Used Leave - Hide in transferred view -->
            <Column
              v-if="!isTransferredView"
              field="AGAZA_TAKEN"
              header="المستخدم"
              :sortable="true"
            >
              <template #body="slotProps">
                <span
                  class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800"
                >
                  {{ slotProps.data.AGAZA_TAKEN }}
                </span>
              </template>
            </Column>

            <!-- Available Balance - Hide in transferred view, computed for regular view -->
            <Column
              v-if="!isTransferredView"
              header="الرصيد المتاح"
              :sortable="false"
            >
              <template #body="slotProps">
                <span
                  class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"
                >
                  {{ computeAvailableBalance(slotProps.data) }}
                </span>
              </template>
            </Column>

            <!-- Transferred Balance - Editable in transferred view -->
            <Column
              v-if="isTransferredView"
              field="RASID_MORAHAL"
              header="الرصيد المرحل"
              :sortable="true"
            >
              <template #body="slotProps">
                <div v-if="!editingRows[slotProps.data.ID]">
                  <span
                    class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800"
                  >
                    {{ slotProps.data.RASID_MORAHAL }}
                  </span>
                </div>
                <div v-else>
                  <InputNumber
                    v-model="editingData[slotProps.data.ID].RASID_MORAHAL"
                    :min="0"
                    inputId="minmaxfraction" :minFractionDigits="2" :maxFractionDigits="5"
                    :class="getValidationClass('RASID_MORAHAL', slotProps.data)"
                    :pt="{
                      input: {
                        class:
                          'w-16 p-2 border rounded focus:outline-none focus:ring-2',
                      },
                    }"
                  />
                  <div
                    v-if="getValidationError('RASID_MORAHAL', slotProps.data)"
                    class="text-red-500 text-xs mt-1"
                  >
                    {{ getValidationError("RASID_MORAHAL", slotProps.data) }}
                  </div>
                </div>
              </template>
            </Column>

            <!-- Used Transferred Balance - show in transferred view -->
            <Column
              v-if="isTransferredView"
              field="RASID_MORAHAL_TAKEN"
              header="المرحل المستخدم"
              :sortable="true"
            >
              <template #body="slotProps">
                <span
                  class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800"
                >
                  {{ slotProps.data.RASID_MORAHAL_TAKEN }}
                </span>
              </template>
            </Column>

            <!-- Remaining Transferred Balance - Only show in transferred view, computed -->
            <Column
              v-if="isTransferredView"
              header="المرحل المتبقي"
              :sortable="false"
            >
              <template #body="slotProps">
                <span
                  class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800"
                >
                  {{ computeRemainingTransferred(slotProps.data) }}
                </span>
              </template>
            </Column>

            <!-- Actions Column -->
            <Column header="الإجراءات" :sortable="false">
              <template #body="slotProps">
                <div class="flex gap-2">
                  <Button
                    v-if="!editingRows[slotProps.data.ID]"
                    @click="startEdit(slotProps.data)"
                    size="small"
                    outlined
                    v-tooltip.top="'تعديل'"
                    class="bg-blue-600 hover:bg-blue-100 text-blue px-3 py-1 rounded-lg transition-colors flex items-center gap-1"
                  >
                    <i class="pi pi-pencil text-lg"></i>
                  </Button>

                  <div v-else class="flex gap-1">
                    <Button
                      @click="saveEdit(slotProps.data)"
                      size="small"
                      outlined
                      v-tooltip.top="'حفظ'"
                      class="bg-blue-600 hover:bg-blue-100 px-3 py-1 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <i class="pi pi-save text-lg"></i>
                    </Button>

                    <Button
                      @click="cancelEdit(slotProps.data)"
                      size="small"
                      outlined
                      v-tooltip.top="'الغاء'"
                      class="!bg-white-600 !border !border-red-700 hover:bg-red-100 px-3 py-1 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <i class="pi pi-ban text-lg !text-red-600"></i>
                    </Button>
                  </div>
                </div>
              </template>
            </Column>
          </DataTable>

          <Paginator
            :current-page="currentPage"
            :items-per-page="itemsPerPage"
            :total-items="leaveBalanceStore.leaveBalances.length"
            :previous-text="'السابق'"
            :next-text="'التالي'"
            :page-text="'صفحة'"
            :of-text="'من'"
            :total-text="'إجمالي'"
            :item-text="'وردية'"
            @page-change="handlePageChange"
          />
        </div>
      </div>

      <!-- Welcome State (when no data loaded) -->
      <div
        v-else
        class="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center"
      >
        <div
          class="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <i class="pi pi-calendar text-3xl text-green-600"></i>
        </div>

        <template v-if="isTransferredView">
          <h3 class="text-xl font-semibold text-slate-800 mb-3">
            ابدأ بمزامنة الموظفين
          </h3>
          <p class="text-slate-600 max-w-md mx-auto">
            اضغط على زر "مزامنة الموظفين" أولاً، ثم اختر إدارة أو ابحث عن موظف
            لعرض أرصدة الإجازات
          </p>
        </template>

        <template v-else>
          <h3 class="text-xl font-semibold text-slate-800 mb-3">
            اختر إدارة أو موظف
          </h3>
          <p class="text-slate-600 max-w-md mx-auto">
            لا يمكن عرض أرصدة الإجازات حتى تقوم باختيار إدارة أو البحث عن موظف
          </p>
        </template>
      </div>
    </div>
  </div>

  <AddLeaveBalanceDialog v-model="visible"  @record-added="onRecordAdded" />
</template>

<script setup>
import AddLeaveBalanceDialog from "./AddLeaveBalanceDialog.vue";

import { ref, onMounted, computed } from "vue";
import { useRoute } from "vue-router";
import { useLeaveBalanceStore } from "@/projects/hr_cycles/stores/leaveBalanceStore";

// Router
const route = useRoute();

// Store
const leaveBalanceStore = useLeaveBalanceStore();

// Component state
const selectedDepartmentType = ref(null);

const filteredEmployees = ref([]);
const selectedEmployee = ref(null);
const selectedDepartment = ref(null);
const isSearchingEmployees = ref(false);
const currentPage = ref(1);
const itemsPerPage = 4;
const visible = ref(false);
const isSyncing = ref(false);

// Edit state
const editingRows = ref({});
const editingData = ref({});
const originalData = ref({});

const handlePageChange = (page) => {
  currentPage.value = page;
};

const departmentEmployees = ref([]); // Store employees from selected department

// Debounce variables
let searchTimeout = null;

// Computed properties
const isTransferredView = computed(() => {
  return (
    route.path.includes("TRANSFERRED") ||
    route.name === "transferred-leave-balance"
  );
});
const filteredDepartments = computed(() => { 
  if (!selectedDepartmentType.value) {
    return leaveBalanceStore.departments;
  }
  
  return leaveBalanceStore.departments.filter(
    dept => dept.DeptTypeId === selectedDepartmentType.value
  );
});
const onDepartmentTypeChange = () => {
  // Clear department selection when type changes
  selectedDepartment.value = null;
  selectedEmployee.value = null;
  departmentEmployees.value = [];
  leaveBalanceStore.clearLeaveBalances();
};
const showTable = computed(() => {
  return (
    leaveBalanceStore.leaveBalances.length > 0 ||
    leaveBalanceStore.loadingLeaveBalances ||
    selectedDepartment.value ||
    selectedEmployee.value
  );
});
// Function to truncate employee name
const truncateEmployeeName = (name) => {
  if (!name) return "";

  const words = name.trim().split(" ");
  if (words.length <= 4) {
    return name;
  }

  return words.slice(0, 4).join(" ") + "...";
};

// Computed balance functions
const computeAvailableBalance = (data) => {
  const balance = (data.AGAZA_RASID || 0) - (data.AGAZA_TAKEN || 0);
  return Math.max(0, balance);
};
const onRecordAdded = async (newRecord) => {
  // Refresh the current view data
  if (selectedDepartment.value) {
    await leaveBalanceStore.fetchLeaveBalancesByDepartment(
      selectedDepartment.value,
      isTransferredView.value
    );
  } else if (selectedEmployee.value) {
    await leaveBalanceStore.fetchLeaveBalancesByEmployee(
      selectedEmployee.value.emp_serial,
      isTransferredView.value
    );
  }
};

const computeRemainingTransferred = (data) => {
  const remaining = (data.RASID_MORAHAL || 0) - (data.RASID_MORAHAL_TAKEN || 0);
  return Math.max(0, remaining);
};

// Validation functions
const validateField = (field, value, rowData) => {
  if (field === "AGAZA_RASID") {
    const usedLeave = rowData.AGAZA_TAKEN || 0;
    if (value < usedLeave) {
      return `رصيد الإجازة لا يمكن أن يكون أقل من المستخدم (${usedLeave})`;
    }
  } else if (field === "RASID_MORAHAL") {
    const usedTransferred = rowData.RASID_MORAHAL_TAKEN || 0;
    if (value < usedTransferred) {
      return `الرصيد المرحل لا يمكن أن يكون أقل من المرحل المستخدم (${usedTransferred})`;
    }
  }
  return null;
};

const getValidationError = (field, rowData) => {
  if (!editingData.value[rowData.ID]) return null;
  const value = editingData.value[rowData.ID][field];
  return validateField(field, value, rowData);
};

const getValidationClass = (field, rowData) => {
  const error = getValidationError(field, rowData);
  return error
    ? "border-red-500 focus:ring-red-500"
    : "border-slate-300 focus:ring-blue-500";
};

const isFormValid = (rowData) => {
  if (!editingData.value[rowData.ID]) return false;

  // Check AGAZA_RASID validation for regular view
  if (!isTransferredView.value) {
    const agazaError = getValidationError("AGAZA_RASID", rowData);
    if (agazaError) return false;
  }

  // Check RASID_MORAHAL validation for transferred view
  if (isTransferredView.value) {
    const transferredError = getValidationError("RASID_MORAHAL", rowData);
    if (transferredError) return false;
  }

  return true;
};

// Edit functions
const startEdit = (rowData) => {
  editingRows.value[rowData.ID] = true;
  originalData.value[rowData.ID] = { ...rowData };
  editingData.value[rowData.ID] = { ...rowData };
};

const cancelEdit = (rowData) => {
  editingRows.value[rowData.ID] = false;
  delete editingData.value[rowData.ID];
  delete originalData.value[rowData.ID];
};

const saveEdit = async (rowData) => {
  if (!isFormValid(rowData)) {
    return;
  }

  try {
    const updateData = {
      ID: rowData.ID,
      appointment_date: rowData.appointment_date,
      birth_date: rowData.birth_date,
      department_name: rowData.department_name,
      employee_name: rowData.employee_name,
      join_date: rowData.join_date,
    };

    // Add the editable fields based on view
    if (isTransferredView.value) {
      updateData.RASID_MORAHAL = editingData.value[rowData.ID].RASID_MORAHAL;
    } else {
      updateData.AGAZA_RASID = editingData.value[rowData.ID].AGAZA_RASID;
    }

    await leaveBalanceStore.updateLeaveBalance(updateData);

    // Update the actual data in the store
    const index = leaveBalanceStore.leaveBalances.findIndex(
      (item) => item.ID === rowData.ID
    );
    if (index !== -1) {
      Object.assign(
        leaveBalanceStore.leaveBalances[index],
        editingData.value[rowData.ID]
      );
    }

    // Clear edit state
    editingRows.value[rowData.ID] = false;
    delete editingData.value[rowData.ID];
    delete originalData.value[rowData.ID];
  } catch (error) {
    console.error("Error updating leave balance:", error);
    // Revert changes
    Object.assign(rowData, originalData.value[rowData.ID]);
    cancelEdit(rowData);
  }
};

// Mounted
onMounted(async () => {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }
  await leaveBalanceStore.fetchDepartments();
  await leaveBalanceStore.fetchDepartmentTypes();
});

// Cleanup on unmount

const paginatedBalances = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  return leaveBalanceStore.leaveBalances.slice(start, end);
});

// Methods

const syncEmployees = async () => {
  try {
    // Set loading state
    isSyncing.value = true;

    // Clear selections and data
    selectedEmployee.value = null;
    selectedDepartment.value = null;
    departmentEmployees.value = [];
    leaveBalanceStore.clearLeaveBalances();

    // Call the store sync function
    await leaveBalanceStore.syncEmployees();

    // Optional: Show success message or update UI state
  } catch (error) {

    // Optional: Show error toast or notification
    // You can add a toast notification here if you have a toast system
  } finally {
    // Always clear loading state
    isSyncing.value = false;
  }
};
const onDepartmentChange = async () => {
  if (selectedDepartment.value) {
    selectedEmployee.value = null; // Clear employee selection
    // Fetch leave balances by department with isTransferredView flag
    await leaveBalanceStore.fetchLeaveBalancesByDepartment(
      selectedDepartment.value,
      isTransferredView.value
    );

    // Store employees from the department for local filtering
    // Assuming the leave balances contain employee information
    departmentEmployees.value = leaveBalanceStore.leaveBalances.map(
      (balance) => ({
        emp_serial: balance.EMP_SERIAL,
        employee_name: balance.employee_name,
      })
    );

    // Remove duplicates based on emp_serial
    const uniqueEmployees = departmentEmployees.value.filter(
      (employee, index, self) =>
        index === self.findIndex((e) => e.emp_serial === employee.emp_serial)
    );
    departmentEmployees.value = uniqueEmployees;
  } else {
    leaveBalanceStore.clearLeaveBalances();
    departmentEmployees.value = [];
  }
};

const searchEmployees = async (event) => {
  const query = event.query;

  // Clear previous timeout
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }

  // If department is selected, filter locally
  if (selectedDepartment.value && departmentEmployees.value.length > 0) {
    const filtered = departmentEmployees.value.filter(
      (employee) =>
        employee.employee_name.toLowerCase().includes(query.toLowerCase()) ||
        employee.emp_serial.toString().includes(query)
    );
    filteredEmployees.value = filtered;
    return;
  }

  // If no department selected, search via API with debounce
  if (!query || query.length < 1) {
    filteredEmployees.value = [];
    return;
  }

  // Set loading state
  isSearchingEmployees.value = true;

  // Debounce API call by 500ms
  searchTimeout = setTimeout(async () => {
    try {
      // Pass the isTransferredView flag to search employees
      await leaveBalanceStore.searchEmployees(query);
      filteredEmployees.value = leaveBalanceStore.searchResults || [];
    } catch (error) {
      console.error("Error searching employees:", error);
      filteredEmployees.value = [];
    } finally {
      isSearchingEmployees.value = false;
    }
  }, 1000);
};

const onEmployeeSelect = async (event) => {
  selectedEmployee.value = event.value;

  // If employee is selected from department filter, don't clear department
  if (!selectedDepartment.value) {
    // Only fetch if not already filtered by department, pass isTransferredView flag
    await leaveBalanceStore.fetchLeaveBalancesByEmployee(
      event.value.emp_serial,
      isTransferredView.value
    );
  } else {
    // Filter existing department data by selected employee
    const employeeBalances = leaveBalanceStore.leaveBalances.filter(
      (balance) => balance.EMP_SERIAL === event.value.emp_serial
    );
    leaveBalanceStore.leaveBalances = employeeBalances;
  }
};

const onCellEditComplete = async (event) => {
  ;
  const { data, newValue, field } = event;

  try {
    // Prepare update data
    const updateData = {
      ID: data.ID,
      [field]: newValue,
      appointment_date: data.appointment_date,
      birth_date: data.birth_date,
      department_name: data.department_name,
      employee_name: data.employee_name,
      join_date: data.join_date,
    };

    await leaveBalanceStore.updateLeaveBalance(updateData);
  } catch (error) {
    console.error("Error updating leave balance:", error);
    // Revert the change if update failed
    data[field] = event.originalEvent.target.defaultValue;
  }
};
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

:deep(.modern-table .p-datatable-tbody > tr > td:hover) {
  background-color: #f8fafc;
}

:deep(.modern-table .p-paginator) {
  background: #f8fafc;
  border: none;
  padding: 1rem;
  border-top: 1px solid #e2e8f0;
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

/* Employee name truncation styling */
.employee-name-truncated {
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

