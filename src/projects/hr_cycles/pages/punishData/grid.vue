<template>
  <div class="min-h-full w-full bg-gradient-to-br from-slate-50 to-blue-50 p-6">
    <div class="mx-auto">
      <!-- Top Bar with Logo and Title -->
      <div class="bg-white rounded-2xl shadow-lg border border-slate-200 mb-3 overflow-hidden">
        <div class="p-2">
          <div class="flex items-center justify-between gap-6">
            <!-- Logo and Title Section -->
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <i class="pi pi-exclamation-triangle text-red-600 text-lg"></i>
              </div>
              <div>
                <h1 class="text-lg font-bold text-slate-800">مخالفات الموظفين</h1>
                <p class="text-slate-600 text-xs">إدارة مخالفات وعقوبات الموظفين</p>
              </div>
            </div>

            <!-- Add Button and Clear Punishments Button -->
            <div class="flex items-center gap-4">
             
              <Button
                @click="openClearPunishmentsDialog"
                class=" p-button-warning"
                outlined
                severity="warning"
              >
                <i class="pi pi-trash pl-2 text-sm"></i>
                <span>محو الجزائات</span>
              </Button>
              <Button
                @click="openCreateDialog"
                >
                <i class="pi pi-plus pl-2 text-sm"></i>
                <span>إضافة</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content Card -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-200 flex-1">
        <!-- Header with Count -->
        <div class="px-6 py-2 border-b border-slate-100">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-600">
                عدد المخالفات المسجلة: {{ filteredEntities.length }}
              </p>
            </div>
          </div>
        </div>

        <!-- Filters Section -->
        <div class="px-6 py-2 mx-2 border-b border-slate-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2">
            <!-- Employee Name Filter (Search) -->
            <div class="flex flex-col">
              <label class="text-xs font-semibold text-slate-800 mb-1 flex items-center gap-2">
                اسم الموظف
              </label>
              <AutoComplete
                v-model="selectedEmployee"
                :suggestions="filteredEmployees"
                @complete="searchEmployees"
                placeholder="ابحث عن موظف..."
                class="w-full"
                @item-select="applyFilters"
                @clear="clearEmployeeFilter"
                forceSelection
                dropdownMode="current"
                :showClear="true"
              />
            </div>

            <!-- Crime Type Filter -->
            <div class="flex flex-col">
              <label class="text-xs font-semibold text-slate-800 mb-1 flex items-center gap-2">
                نوع المخالفة
              </label>
              <Select
                v-model="selectedCrimeType"
                :options="crimeTypeOptions"
                optionLabel="label"
                optionValue="value"
                placeholder="اختر نوع المخالفة"
                class="w-full"
                :showClear="true"
                @change="applyFilters"
              />
            </div>

            <!-- Status Filter -->
            <div class="flex flex-col">
              <label class="text-xs font-semibold text-slate-800 mb-1 flex items-center gap-2">
                الحالة
              </label>
              <Select
                v-model="selectedStatus"
                :options="statusOptions"
                optionLabel="label"
                optionValue="value"
                placeholder="اختر الحالة"
                class="w-full"
                :showClear="true"
                @change="applyFilters"
              />
            </div>

            <!-- Date Range Filter - For Action Date (تاريخ العقوبة) -->
            <div class="flex flex-col">
              <label class="text-xs font-semibold text-slate-800 mb-1 flex items-center gap-2">
                من تاريخ العقوبة
              </label>
              <DatePicker
                v-model="dateFrom"
                placeholder="من تاريخ العقوبة"
                class="w-full"
                showButtonBar
                @date-select="applyFilters"
              />
            </div>

            <div class="flex flex-col">
              <label class="text-xs font-semibold text-slate-800 mb-1 flex items-center gap-2">
                إلى تاريخ العقوبة
              </label>
              <DatePicker
                v-model="dateTo"
                showButtonBar
                placeholder="إلى تاريخ العقوبة"
                class="w-full"
                @date-select="applyFilters"
              />
            </div>
          </div>
        </div>

        <!-- Data Table -->
        <div class="overflow-hidden">
          <DataTable
            :value="paginatedEntities"
            dataKey="id"
            :paginator="false"
            :filters="filters"
            :globalFilterFields="[
              'empName',
              'crimeName',
              'actionTxt',
              'status',
              'actionDate',
              'decisionNumber',
            ]"
            :rowClass="getRowClass"
            :pt="{
              bodyRow: ({ props }) => ({
                class: [
                  {
                    'bg-red-50 hover:bg-red-100 border-l-4 border-red-400':
                      props.data?.isCanceled,
                  },
                  {
                    'bg-green-50 hover:g-green-100 border-l-4 border-green-400':
                      props.data?.isSettled && !props.data?.isCanceled,
                  },
                ],
              }),
            }"
            class="modern-table m-2"
          >
            <template #empty>
              <div class="text-center py-16">
                <div class="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <i class="pi pi-exclamation-triangle text-3xl text-slate-400"></i>
                </div>
                <h3 class="text-xl font-semibold text-slate-700 mb-3">
                  لا توجد بيانات مخالفات الموظفين
                </h3>
                <p class="text-slate-500 text-base">
                  لم يتم تسجيل أي مخالفات بعد
                </p>
              </div>
            </template>

            <Column field="empName" :header="'اسم الموظف'" :sortable="true" class="min-w-[200px]">
              <template #body="slotProps">
                <div class="flex items-center">
                  <div class="w-4 h-4 bg-red-500 rounded-full ml-3"></div>
                  <span class="font-bold text-slate-800 text-lg">{{
                    slotProps.data.empName
                  }}</span>
                </div>
              </template>
            </Column>

            <Column field="crimeName" :header="'نوع المخالفة'" :sortable="true" class="min-w-[180px]">
              <template #body="slotProps">
                <span
                  class="inline-flex items-center px-4 py-2 rounded-full text-base font-semibold bg-orange-100 text-orange-800"
                >
                  {{ slotProps.data.crimeName }}
                </span>
              </template>
            </Column>

            <Column field="decisionNumber" :header="'رقم القرار'" :sortable="true" class="min-w-[150px]">
              <template #body="slotProps">
                <span
                  class="inline-flex items-center px-4 py-2 rounded-full text-base font-semibold bg-blue-100 text-blue-800"
                >
                  {{ slotProps.data.decisionNumber || '-' }}
                </span>
              </template>
            </Column>

            <Column field="actionDate" :header="'تاريخ الاجراء'" :sortable="true" class="min-w-[150px]">
              <template #body="slotProps">
                <span
                  class="inline-flex items-center px-4 py-2 rounded-full text-base font-semibold bg-purple-100 text-purple-800"
                >
                  {{ formatDate(slotProps.data.actionDate) }}
                </span>
              </template>
            </Column>

            <Column field="status" :header="'الحالة'" :sortable="true" class="min-w-[120px]">
              <template #body="slotProps">
                <span
                  :class="[
                    'inline-flex items-center px-4 py-2 rounded-full text-base font-semibold',
                    getStatusClass(slotProps.data)
                  ]"
                >
                  <i 
                    :class="[
                      'ml-2 text-sm',
                      slotProps.data.isCanceled ? 'pi pi-times-circle' : 
                      slotProps.data.isSettled ? 'pi pi-check-circle' : 'pi pi-clock'
                    ]"
                  ></i>
                  {{ slotProps.data.status }}
                </span>
              </template>
            </Column>

            <Column field="actions" header="الإجراءات" class="w-40">
              <template #body="slotProps">
                <div class="flex gap-2">
                  <Button
                    @click="viewDetails(slotProps.data)"
                    class="w-10 h-10 !bg-blue-50 !hover:bg-blue-100 !text-blue-600 border !border-blue-400 rounded-lg !transition-colors flex items-center justify-center"
                    v-tooltip.top="'عرض التفاصيل'"
                    outlined
                  >
                    <i class="pi pi-eye"></i>
                  </Button>
                  <Button
                    @click="viewPunishmentDetails(slotProps.data)"
                    class="w-10 h-10 !bg-green-50 !hover:bg-green-200 !text-green-700 border !border-green-600 rounded-lg !transition-colors flex items-center justify-center"
                    v-tooltip.top="'عرض تفاصيل العقوبة'"
                    outlined
                  >
                    <i class="pi pi-list"></i>
                  </Button>
                  <Button
                    @click="editItem(slotProps.data)"
                    class="w-10 h-10 !bg-orange-50 !hover:bg-orange-100 !text-orange-600 border !border-orange-400 rounded-lg !transition-colors flex items-center justify-center"
                    v-tooltip.top="'تعديل'"
                    outlined
                  >
                    <i class="pi pi-pen-to-square"></i>
                  </Button>
                  <Button
                    v-if="hasDeleteAuthority"
                    @click="openDeleteDialog(slotProps.data)"
                    class="w-10 h-10 !bg-red-50 !hover:bg-red-100 !text-red-600 border !border-red-400 rounded-lg !transition-colors flex items-center justify-center"
                    v-tooltip.top="'حذف'"
                    outlined
                  >
                    <i class="pi pi-trash"></i>
                  </Button>
                </div>
              </template>
            </Column>
          </DataTable>
        </div>

        <!-- Enhanced Custom Pagination -->
        <Paginator
          :current-page="currentPage"
          :items-per-page="itemsPerPage"
          :total-items="filteredEntities.length"
          @page-change="handlePageChange"
        />
      </div>
    </div>
  </div>

  <!-- Details Dialog Component -->
  <DetailsDialog
    v-model:visible="detailsVisible"
    :record="selectedRecord"
    @close="detailsVisible = false"
  />

  <!-- Punishment Details Dialog Component -->
  <PunishmentDetailsDialog
    v-model:visible="punishmentVisible"
    :record="selectedRecord"
    @refresh-data="refreshData"
    @close="punishmentVisible = false"
  />

  <!-- Add/Edit Form Dialog Component -->
  <EmployeeCrimeFormDialog
    v-model:visible="formVisible"
    :editData="selectedRecord"
    :isEdit="isEdit"
    @refresh="refreshData"
    @close="handleFormClose"
  />

  <!-- Clear Punishments Dialog Component -->
  <ClearPunishmentsDialog
    v-model:visible="clearPunishmentsVisible"
    @refresh-data="refreshData"
    @close="clearPunishmentsVisible = false"
  />

  <!-- Delete Confirmation Dialog -->
  <DeleteDialog
    v-model="deleteDialogVisible"
    v-if="deleteDialogVisible"
    @confirm="confirmDelete()"
    :itemName="deleteText"
    :itemType="'مخالفة'"
  />
</template>

<script setup>
import { FilterMatchMode } from "@primevue/core/api";
import { ref, onMounted, computed } from "vue";
import DetailsDialog from "./DetailsDialog.vue";
import PunishmentDetailsDialog from "./PunishmentDetailsDialog.vue";
import EmployeeCrimeFormDialog from "./EmployeeCrimeFormDialog.vue";
import ClearPunishmentsDialog from "./ClearPunishmentsDialog.vue";
import DeleteDialog from "@/components/DeleteDialog.vue";
import Paginator from "@/components/paginator.vue";
import { usePunishmentStore } from "../../stores/punishmentStore";

const punishmentStore = usePunishmentStore();

const entities = ref([]);
const detailsVisible = ref(false);
const punishmentVisible = ref(false);
const formVisible = ref(false);
const clearPunishmentsVisible = ref(false);
const selectedRecord = ref(null);
const isEdit = ref(false);

// Delete dialog state
const deleteDialogVisible = ref(false);
const deleteText = ref("");
const deleteRecord = ref(null);

// Filter state
const selectedEmployee = ref(null);
const selectedCrimeType = ref(null);
const selectedStatus = ref(null);
const dateFrom = ref(null);
const dateTo = ref(null);

// Employee search functionality
const allEmployees = ref([]);
const filteredEmployees = ref([]);

// Filter options
const crimeTypeOptions = ref([]);
const statusOptions = ref([
  { label: "جميع الحالات", value: null },
  { label: "معدل", value: "settled" },
  { label: "مرفوع", value: "canceled" },
  { label: "نشط", value: "pending" },
]);

// Check if user has delete authority
const hasDeleteAuthority = computed(() => {
  try {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    const controls = userInfo.CONTROLS || '';
    return controls.includes('DELETE');
  } catch (error) {
    console.error('Error checking delete authority:', error);
    return false;
  }
});

// Pagination
const itemsPerPage = 10;
const currentPage = ref(1);

onMounted(() => {
  fetchData().then(() => {
    generateFilterOptions();
  });
});

const fetchData = async () => {
  await punishmentStore.getPunishments();
  entities.value = punishmentStore.PunishmentData;
};

const generateFilterOptions = () => {
  // Generate unique employee list for search
  const uniqueEmployees = [
    ...new Set(entities.value.map((item) => item.empName)),
  ];
  allEmployees.value = uniqueEmployees;
  filteredEmployees.value = uniqueEmployees;

  // Generate unique crime type options
  const uniqueCrimeTypes = [
    ...new Set(entities.value.map((item) => item.crimeName)),
  ];
  crimeTypeOptions.value = [
    { label: "جميع أنواع المخالفات", value: null },
    ...uniqueCrimeTypes.map((name) => ({ label: name, value: name })),
  ];
};

// Employee search function
const searchEmployees = (event) => {
  if (!event.query.trim().length) {
    filteredEmployees.value = [...allEmployees.value];
  } else {
    filteredEmployees.value = allEmployees.value.filter((employee) =>
      employee.toLowerCase().includes(event.query.toLowerCase())
    );
  }
};

const clearEmployeeFilter = () => {
  selectedEmployee.value = null;
  applyFilters();
};

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
});

// Filtered entities based on dropdown selections
const filteredEntities = computed(() => {
  let filtered = entities.value;

  // Filter by employee
  if (selectedEmployee.value) {
    filtered = filtered.filter(
      (item) => item.empName === selectedEmployee.value
    );
  }

  // Filter by crime type
  if (selectedCrimeType.value) {
    filtered = filtered.filter(
      (item) => item.crimeName === selectedCrimeType.value
    );
  }

  // Filter by status
  if (selectedStatus.value) {
    filtered = filtered.filter((item) => {
      if (selectedStatus.value === "settled")
        return item.isSettled && !item.isCanceled;
      if (selectedStatus.value === "canceled") return item.isCanceled;
      if (selectedStatus.value === "pending")
        return !item.isSettled && !item.isCanceled;
      return true;
    });
  }

  // Filter by date range - Based on Action Date (تاريخ العقوبة)
  if (dateFrom.value) {
    filtered = filtered.filter((item) => {
      const itemDate = new Date(item.actionDate);
      return itemDate >= new Date(dateFrom.value);
    });
  }

  if (dateTo.value) {
    filtered = filtered.filter((item) => {
      const itemDate = new Date(item.actionDate);
      return itemDate <= new Date(dateTo.value);
    });
  }

  return filtered;
});

// Computed properties for pagination
const totalPages = computed(() => {
  return Math.ceil(filteredEntities.value.length / itemsPerPage);
});

const paginatedEntities = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  return filteredEntities.value.slice(start, end);
});

const handlePageChange = (page) => {
  currentPage.value = page;
};

// Filter functions
const applyFilters = () => {
  currentPage.value = 1; // Reset to first page when filters change
};

// Utility functions
const formatDate = (dateString) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleDateString("ar-EG");
};

const getStatusClass = (record) => {
  if (record.isCanceled) return "bg-red-100 text-red-800";
  if (record.isSettled) return "bg-green-100 text-green-800";
  return "bg-blue-100 text-blue-800";
};

const getRowClass = (data) => {
  if (data.isCanceled) return 'bg-red-50 hover:bg-red-100 border-l-4 border-red-400';
  if (data.isSettled && !data.isCanceled) return 'bg-green-50 hover:bg-green-100 border-l-4 border-green-400';
  return '';
};

// Dialog functions
const viewDetails = (record) => {
  selectedRecord.value = record;
  detailsVisible.value = true;
};

const viewPunishmentDetails = (record) => {
  selectedRecord.value = record;
  punishmentVisible.value = true;
};

const openCreateDialog = () => {
  selectedRecord.value = null;
  isEdit.value = false;
  formVisible.value = true;
};

const editItem = (record) => {
  selectedRecord.value = record;
  isEdit.value = true;
  formVisible.value = true;
};

const handleFormClose = () => {
  formVisible.value = false;
  selectedRecord.value = null;
  isEdit.value = false;
};

const refreshData = async () => {
  await fetchData();
  generateFilterOptions();
};

const openClearPunishmentsDialog = () => {
  clearPunishmentsVisible.value = true;
};

// Delete functions
const openDeleteDialog = (record) => {
  deleteRecord.value = record;
  deleteText.value = `${record.empName} - ${record.crimeName}`;
  deleteDialogVisible.value = true;
};

const confirmDelete = async () => {
  if (!deleteRecord.value) return;
  
  try {
    await punishmentStore.deletePunishment(deleteRecord.value.id);
    await refreshData();
    console.log("تم حذف المخالفة بنجاح");
  } catch (error) {
    console.error("Error deleting punishment:", error);
  } finally {
    deleteDialogVisible.value = false;
    deleteRecord.value = null;
    deleteText.value = "";
  }
};
</script>
