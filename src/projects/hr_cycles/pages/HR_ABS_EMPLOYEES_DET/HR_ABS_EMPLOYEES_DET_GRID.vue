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
                class="w-10 h-6 bg-blue-100 rounded-lg flex items-center justify-center"
              >
                <i class="pi pi-users text-blue-600 text-lg"></i>
              </div>
              <div>
                <h1 class="text-base font-bold text-slate-800">
                  {{ CATEGORY_NAME }}
                </h1>
                <p class="text-slate-600 text-xs">
                  عرض وإدارة طلبات {{ CATEGORY_NAME }} للموظفين
                </p>
              </div>
            </div>
            <!-- Refresh Button -->
            <div class="flex items-center gap-2">
              <Button
                @click="loadData"
                :loading="hrAbsEmployeesDetStore.isLoading"
                class="bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <i class="pi pi-refresh text-sm"></i>
                <span>تحديث البيانات</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <!-- Search and Filter Section -->
      <div
        class="bg-white rounded-xl shadow-sm border border-slate-200 mb-1 overflow-hidden"
      >
        <div class="p-2">
          <div class="w-1/4 gap-2">
            <!-- Search by Employee Name -->
            <div class="flex flex-col">
              <label class="text-sm font-semibold text-slate-800 mb-2">
                البحث عن الموظف
              </label>
              <div class="relative">
                <InputText
                  v-model="searchQuery"
                  placeholder="البحث باسم الموظف..."
                  class="w-full h-10 text-sm px-4 pr-10 bg-slate-50 border-2 border-slate-300 focus:bg-white focus:border-blue-500 rounded-xl transition-all duration-200"
                  @input="filterData"
                />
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

      <!-- HR ABS Employees Det Table -->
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
          <!-- Loading State -->
          <div v-if="hrAbsEmployeesDetStore.isLoading" class="text-center py-16">
            <div
              class="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <i class="pi pi-spin pi-spinner text-3xl text-blue-600"></i>
            </div>
            <h3 class="text-xl font-semibold text-slate-800 mb-3">
              جاري تحميل البيانات...
            </h3>
          </div>

          <!-- Error State -->
          <div v-else-if="hrAbsEmployeesDetStore.error" class="text-center py-16">
            <div
              class="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <i class="pi pi-exclamation-triangle text-3xl text-red-600"></i>
            </div>
            <h3 class="text-xl font-semibold text-slate-800 mb-3">
              حدث خطأ في تحميل البيانات
            </h3>
            <p class="text-slate-500 text-base mb-4">
              {{ hrAbsEmployeesDetStore.error }}
            </p>
            <Button
              @click="loadData"
              class="bg-blue-600 hover:bg-blue-700 text-white"
            >
              إعادة المحاولة
            </Button>
          </div>

          <!-- Data Table -->
          <DataTable
            v-else
            :value="paginatedData"
            dataKey="REQ_STEP_APPROVAL_ID"
            class="modern-table m-2"
            :scrollable="true"
            scrollHeight="600px"
            :sortable="true"
            sortField="ACT__DATE"
            :sort-order="-1"
          >
            <template #empty>
              <div class="text-center py-16">
                <div
                  class="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <i class="pi pi-users text-3xl text-slate-400"></i>
                </div>
                <h3 class="text-xl font-semibold text-slate-700 mb-3">
                  لا توجد طلبات
                </h3>
                <p class="text-slate-500 text-base">
                  لم يتم العثور على طلبات مطابقة للبحث
                </p>
              </div>
            </template>

            <!-- Employee Column -->
            <Column
              field="EMP_REQUEST_APPROVAL_NAME"
              :header="'طالب ' + CATEGORY_NAME"
              :sortable="true"
              class="min-w-[250px]"
              frozen
            >
              <template #body="slotProps">
                <div class="flex items-center gap-3">
                  <img 
                    v-if="slotProps.data.PROFILE_PIC" 
                    :src="slotProps.data.PROFILE_PIC" 
                    class="w-10 h-10 rounded-full object-cover border-2 border-slate-200"
                    alt="صورة الموظف"
                  />
                  <img 
                    v-else 
                    src="@/assets/images/emptyUser.jpg" 
                    class="w-10 h-10 rounded-full object-cover border-2 border-slate-200"
                    alt="صورة افتراضية"
                  />
                  <div>
                    <span class="font-semibold text-slate-800 block">
                      {{ slotProps.data.EMP_REQUEST_APPROVAL_NAME }}
                    </span>
                  </div>
                </div>
              </template>
            </Column>

            <!-- Request Type/Department Column -->
            <Column
              :header="CATEGORY_ID === 1 ? 'نوع الطلب' : 'الجهة'"
              :sortable="true"
              class="min-w-[150px]"
            >
              <template #body="slotProps">
                <div v-if="CATEGORY_ID === 1" class="font-medium text-slate-700">
                  {{ slotProps.data.ABS_TYPE_NAME }}
                </div>
                <div v-else-if="CATEGORY_ID === 2" class="font-medium text-slate-700">
                  {{ slotProps.data.DEPT_NAME }}
                </div>
                <div v-else class="font-medium text-slate-700">
                  {{ slotProps.data.ABS_TYPE_NAME || slotProps.data.DEPT_NAME }}
                </div>
              </template>
            </Column>

            <!-- Request Date -->
            <Column
              field="ACT__DATE"
              header="تاريخ الطلب"
              :sortable="true"
              class="min-w-[120px]"
            >
              <template #body="slotProps">
                <span class="text-sm font-medium text-slate-700">
                  {{ new Date(slotProps.data.ACT__DATE).toLocaleDateString() }}
                </span>
              </template>
            </Column>

            <!-- From Date -->
            <Column
              field="FROM__DATE"
              header="من تاريخ"
              :sortable="true"
              class="min-w-[120px]"
            >
              <template #body="slotProps">
                <span class="text-sm font-medium text-slate-700">
                  {{ new Date(slotProps.data.FROM__DATE).toLocaleDateString() }}
                </span>
              </template>
            </Column>

            <!-- To Date -->
            <Column
              field="TO__DATE"
              header="إلى تاريخ"
              :sortable="true"
              class="min-w-[120px]"
            >
              <template #body="slotProps">
                <span class="text-sm font-medium text-slate-700">
                  {{ new Date(slotProps.data.TO__DATE).toLocaleDateString() }}
                </span>
              </template>
            </Column>

            <!-- Days Count -->
            <Column
              field="DAYS_NO"
              header="عدد الأيام"
              :sortable="true"
              class="min-w-[100px]"
            >
              <template #body="slotProps">
                <Tag 
                  :value="formatDaysDuration(slotProps.data.DAYS_NO)"
                  severity="info"
                  class="text-xs"
                />
              </template>
            </Column>

            <!-- Actions Column -->
            <Column header="الإجراءات" :sortable="false" style="width: 15%;">
              <template #body="slotProps">
                <div class="flex gap-2">
                  <Button
                    @click="showConfirmDialog(slotProps.data, 1)"
                    size="small"
                    outlined
                    v-tooltip.top="'تصديق'"
                    class="bg-green-600 !border-green-600 hover:bg-green-100 !text-green-600 px-3 py-1 rounded-lg transition-colors flex items-center gap-1"
                    :loading="approvingRequests[slotProps.data.REQ_STEP_APPROVAL_ID]"
                  >
                    <i class="pi pi-check text-lg"></i>
                    <span>تصديق</span>
                  </Button>

                  <Button
                    @click="showConfirmDialog(slotProps.data, 0)"
                    size="small"
                    outlined
                    v-tooltip.top="'رفض'"
                    class="bg-red-600 hover:bg-red-100 !text-red-600 !border-red-600 px-3 py-1 rounded-lg transition-colors flex items-center gap-1"
                    :loading="approvingRequests[slotProps.data.REQ_STEP_APPROVAL_ID]"
                  >
                    <i class="pi pi-times text-lg"></i>
                    <span>رفض</span>
                  </Button>

                  <Button
                    v-if="slotProps.data.is_last === true"
                    @click="printQararnaebhayaa(slotProps.data)"
                    size="small"
                    outlined
                    severity="info"
                    v-tooltip.top="'طباعة'"
                    class="bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1 rounded-lg transition-colors"
                  >
                    <i class="pi pi-print text-lg"></i>
                  </Button>
                </div>
              </template>
            </Column>
          </DataTable>

          <!-- Pagination -->
          <div class="p-4 border-t border-slate-100">
            <Paginator
              :current-page="currentPage"
              :items-per-page="itemsPerPage"
              :total-items="filteredData.length"
              :previous-text="'السابق'"
              :next-text="'التالي'"
              :page-text="'صفحة'"
              :of-text="'من'"
              :total-text="'إجمالي'"
              :item-text="'طلب'"
              @page-change="handlePageChange"
            />
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Confirm Dialog -->
  <ConfirmDetDialog
    v-model:visible="confirmDialogVisible"
    :ResponseType="responseType"
    :employeeName="selectedRequest?.EMP_REQUEST_APPROVAL_NAME"
    @confirm="handleConfirm"
    @cancel="closeConfirmDialog"
  />
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useHrAbsEmployeesDetStore } from '@/projects/hr_cycles/stores/hrAbsEmployeesDetStore'
import ConfirmDetDialog from './ConfirmDetDialog.vue'

// Initialize stores and route
const hrAbsEmployeesDetStore = useHrAbsEmployeesDetStore()
const route = useRoute()

// Component state
const searchQuery = ref('')
const selectedStatus = ref(null)
const currentPage = ref(1)
const itemsPerPage = 6
const approvingRequests = ref({})

// Confirm dialog state
const confirmDialogVisible = ref(false)
const responseType = ref(null)
const selectedRequest = ref(null)



// Computed properties
const CATEGORY_ID = computed(() => Number(route.params.CATEGORY_ID))

const CATEGORY_NAME = computed(() => {
  switch (CATEGORY_ID.value) {
    case 1:
      return 'الإجازة'
    case 2:
      return 'المأمورية'
    case 3:
      return 'العيادة'
    default:
      return 'الطلب'
  }
})

const filteredData = computed(() => {
  let data = hrAbsEmployeesDetStore.getFilteredHrAbsEmployeesDetData()
  
  // Filter by search query
  if (searchQuery.value) {
    data = data.filter(item => 
      item.EMP_REQUEST_APPROVAL_NAME?.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }
  
  // Filter by status (if implemented in your data)
  if (selectedStatus.value) {
    // Add status filtering logic based on your data structure
    // data = data.filter(item => item.status === selectedStatus.value)
  }
  
  return data
})

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredData.value.slice(start, end)
})

// Methods
const loadData = async () => {
  try {
    await hrAbsEmployeesDetStore.fetchHrAbsEmployeesDetData(CATEGORY_ID.value)
    // Reset pagination to first page when data is refreshed
    currentPage.value = 1
  } catch (error) {
    console.error('Error loading data:', error)
  }
}

const filterData = () => {
  currentPage.value = 1 // Reset to first page when filtering
}

const handlePageChange = (page) => {
  currentPage.value = page
}

const showConfirmDialog = (data, decision) => {
  selectedRequest.value = data
  responseType.value = decision
  confirmDialogVisible.value = true
}

const formatDaysDuration = (totalDays) => {
  if (totalDays === null || totalDays === undefined || isNaN(totalDays)) {
    return 'غير متاح'
  }

  const safeDays = Math.max(0, Number(totalDays))
  const years = Math.floor(safeDays / 365)
  let remainder = safeDays % 365
  const months = Math.floor(remainder / 30)
  remainder %= 30
  const days = remainder

  const formatUnit = (value, singular, plural) => {
    if (!value) return null
    return `${value} ${value === 1 ? singular : plural}`
  }

  const parts = [
    formatUnit(years, 'سنة', 'سنوات'),
    formatUnit(months, 'شهر', 'أشهر'),
    formatUnit(days, 'يوم', 'أيام')
  ].filter(Boolean)

  return parts.length ? parts.join(' ') : '0 يوم'
}

const approveRequest = async (data, decision, notes = null) => {
  const requestId = data.REQ_STEP_APPROVAL_ID
  approvingRequests.value[requestId] = true
  
  try {
    const result = await hrAbsEmployeesDetStore.approveRequest(data, decision, CATEGORY_ID.value, notes)
   
    
  } catch (error) {

  } finally {
    approvingRequests.value[requestId] = false
  }
}

const handleConfirm = (confirmed, notes) => {
  if (selectedRequest.value && responseType.value !== null) {
    approveRequest(selectedRequest.value, responseType.value, notes)
  }
  closeConfirmDialog()
}

const closeConfirmDialog = () => {
  confirmDialogVisible.value = false
  selectedRequest.value = null
  responseType.value = null
}

const printQararnaebhayaa = (rowData) => {
  try { debugger;
    const requestId = rowData.REQUEST_ID;
    // Try common field names for employee ID
    const empId = rowData.EMP_SERIAL || rowData.emp_serial || rowData.EMP_EMP_SERIAL || rowData.employeeSerial || rowData.employeeId;
    
    if (!requestId) {
      console.error("Missing request ID");
      return;
    }
    
    if (!empId) {
      console.error("Missing employee ID");
      return;
    }
    
    // Call store method to print qararnaebhayaa report
    hrAbsEmployeesDetStore.qararnaebhayaa(requestId, empId);
  } catch (error) {
    console.error("Error printing qararnaebhayaa report:", error);
  }
}

// Watch for route changes to reload data
watch(() => route.params.CATEGORY_ID, () => {
  loadData()
  currentPage.value = 1
})

// Mounted - Load data
onMounted(async () => {
  await Promise.all([
    loadData()
  ])
})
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

/* Button loading state */
:deep(.p-button.p-button-loading) {
  opacity: 0.7;
  pointer-events: none;
}
</style>


