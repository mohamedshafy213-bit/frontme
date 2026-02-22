<template>
  <div class="min-h-full w-full bg-gradient-to-br from-slate-50 to-blue-50 p-1">
    <div class="">
      <!-- Top Bar with Logo and Title -->
      <div
        class="bg-white rounded-2xl shadow-lg border border-slate-200 mb-1 overflow-hidden"
      >
        <div class="p-2">
          <div class="flex items-center justify-between gap-6">
            <!-- Logo and Title Section -->
            <div class="flex items-center gap-3">
              <div
                class="w-10 h-6 bg-red-100 rounded-lg flex items-center justify-center"
              >
                <TriangleAlert class="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h1 class="text-base font-bold text-slate-800">
                  مخالفات الطلاب
                </h1>
                <p class="text-slate-600 text-xs">
                  إدارة مخالفات وعقوبات الطلاب
                </p>
              </div>
            </div>

            <!-- Add Button and Clear Punishments Button -->
            <div class="flex items-center gap-2">
              <Button
                @click="openClearPunishmentsDialog"
                class="bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors flex items-center gap-2 px-4 py-2"
              >
                <Trash class="w-4 h-4" />
                <span> محو الجزائات لفترة</span>
              </Button>
              <Button
                @click="openCreateDialog"
                class="bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2 px-4 py-2"
              >
                <Plus class="w-4 h-4" />
                <span>إضافة</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content Card -->
      <div
        class="bg-white flex flex-col w-full rounded-xl shadow-sm border border-slate-200 flex-1"
      >
        <!-- Header with Count -->
        <div class="px-3 py-1 border-b w-full border-slate-100">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-600">
                عدد المخالفات المسجلة: {{ filteredEntities.length }}
              </p>
            </div>
          </div>
        </div>

        <!-- Filters Section -->
        <div class="px-3 py-2 border-b w-full border-slate-100 bg-slate-50">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2">
            <!-- Employee Name Filter (Search) -->
            <div class="flex flex-col">
              <label class="text-sm font-semibold text-slate-800 mb-2">
                اسم الطالب
              </label>
              <div class="relative">
                <AutoComplete
                  v-model="selectedEmployee"
                  :suggestions="filteredEmployees"
                  @complete="searchEmployees"
                  placeholder="ابحث عن طالب..."
                  class="w-full"
                  @item-select="applyFilters"
                  @clear="clearEmployeeFilter"
                  forceSelection
                  dropdownMode="current"
                  :showClear="true"
                />
                <div
                  class="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 pointer-events-none"
                >
                  <Search class="w-4 h-4" />
                </div>
              </div>
            </div>

            <!-- Crime Type Filter -->
            <div class="flex flex-col">
              <label class="text-sm font-semibold text-slate-800 mb-2">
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
              <label class="text-sm font-semibold text-slate-800 mb-2">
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
              <label class="text-sm font-semibold text-slate-800 mb-2">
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
              <label class="text-sm font-semibold text-slate-800 mb-2">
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
        <div class="pt-4 overflow-hidden w-full">
          <DataTable
            :value="paginatedEntities"
            dataKey="id"
            class="modern-table w-full p-2"
            :paginator="false"
            :filters="filters"
            :globalFilterFields="[
              'empName',
              'crimeName',
              'PUNISHER_NAME',
              'status',
              'actionDate',
              'sectionName',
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
          >
            <Column
              headerClass="selection-col-header"
              bodyClass="selection-col-body"
              :headerStyle="{ width: '1rem', minWidth: '1rem' }"
              :bodyStyle="{ paddingInlineEnd: '1.5rem' }"
            >
              <template #body="{ data }">
                <Checkbox
                  :model-value="selectedCrimes.some((r) => r.id === data.id)"
                  :binary="true"
                  @update:model-value="toggleRowSelection(data)"
                />
              </template>
            </Column>

            <template #empty>
              <div class="text-center py-12">
                <div
                  class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4"
                >
                  <TriangleAlert class="w-10 h-10 text-slate-400" />
                </div>
                <h3 class="text-lg font-semibold text-slate-700 mb-2">
                  لا توجد بيانات مخالفات الطلاب
                </h3>
                <p class="text-slate-500 text-sm">
                  لم يتم تسجيل أي مخالفات بعد
                </p>
              </div>
            </template>

            <Column
              field="empName"
              :header="'اسم الطالب'"
              :sortable="true"
              class="w-4/12"
            >
              <template #body="slotProps">
                <div class="flex items-center gap-2">
                  <div class="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span class="font-semibold text-slate-800">{{
                    slotProps.data.empName
                  }}</span>
                </div>
              </template>
            </Column>

            <Column
              field="crimeName"
              :header="'نوع المخالفة'"
              :sortable="true"
              class="w-3/12 text-center"
            >
              <template #body="slotProps">
                <div class="flex justify-center">
                  <span
                    class="inline-flex justify-center items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800"
                  >
                    {{ slotProps.data.crimeName }}
                  </span>
                </div>
              </template>
            </Column>

            <!-- <Column field="decisionNumber" :header="'رقم القرار'" :sortable="true" class="min-w-[150px]">
              <template #body="slotProps">
                <span
                  class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                >
                  {{ slotProps.data.decisionNumber || '-' }}
                </span>
              </template>
            </Column> -->

            <Column
              field="actionDate"
              :header="'تاريخ الاجراء'"
              :sortable="true"
              class="w-1/12 text-center"
            >
              <template #body="slotProps">
                <div class="flex justify-center">
                  <span class="text-slate-700">
                    {{ formatDate(slotProps.data.actionDate) }}
                  </span>
                </div>
              </template>
            </Column>

            <Column
              field="PUNISHER_NAME"
              :header="'المعاقب'"
              :sortable="true"
              class="w-2/12 text-center"
            >
              <template #body="slotProps">
                <div class="flex justify-center">
                  <span
                    v-if="slotProps.data.PUNISHER_NAME"
                    class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800"
                  >
                    {{ slotProps.data.PUNISHER_NAME }}
                  </span>
                  <span v-else class="text-slate-400">-</span>
                </div>
              </template>
            </Column>

            <Column
              field="sectionName"
              :header="'طابور'"
              :sortable="true"
              class="w-2/12 text-center min-w-20"
            >
              <template #body="slotProps">
                <div class="flex justify-center">
                  <span
                    v-if="slotProps.data.sectionName"
                    class="inline-flex items-center px-1.5 py-0.5 rounded text-xs bg-indigo-100 text-indigo-800"
                  >
                    {{ slotProps.data.sectionName }}
                  </span>
                  <span v-else class="text-slate-400 text-xs">-</span>
                </div>
              </template>
            </Column>

            <Column
              field="status"
              :header="'الحالة'"
              :sortable="true"
              class="w-2/12 text-center min-w-20"
            >
              <template #body="slotProps">
                <div class="flex justify-center">
                  <span
                    :class="[
                      'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs',
                      getStatusClass(slotProps.data),
                    ]"
                  >
                    <XCircle
                      v-if="slotProps.data.isCanceled"
                      class="w-3 h-3 shrink-0"
                    />
                    <CheckCircle
                      v-else-if="slotProps.data.isSettled"
                      class="w-3 h-3 shrink-0"
                    />
                    <Clock v-else class="w-3 h-3 shrink-0" />
                    {{ slotProps.data.status }}
                  </span>
                </div>
              </template>
            </Column>

            <Column field="actions" header="الإجراءات" class="w-1/12">
              <template #body="slotProps">
                <div class="flex flex-row gap-2 items-center justify-center">
                  <Button
                    @click="viewDetails(slotProps.data)"
                    class="h-9 w-9"
                    text
                    raised
                    rounded
                    severity="info"
                    v-tooltip.top="'عرض التفاصيل'"
                  >
                    <template #icon>
                      <Eye class="w-4 h-4" />
                    </template>
                  </Button>
                  <Button
                    @click="viewPunishmentDetails(slotProps.data)"
                    class="h-9 w-9"
                    text
                    raised
                    rounded
                    severity="success"
                    v-tooltip.top="'عرض تفاصيل العقوبة'"
                  >
                    <template #icon>
                      <List class="w-4 h-4" />
                    </template>
                  </Button>
                  <Button
                    @click="editItem(slotProps.data)"
                    class="h-9 w-9"
                    text
                    raised
                    rounded
                    severity="info"
                    v-tooltip.top="'تعديل'"
                  >
                    <template #icon>
                      <Pencil class="w-4 h-4" />
                    </template>
                  </Button>
                  <Button
                    v-if="hasDeleteAuthority"
                    @click="openDeleteDialog(slotProps.data)"
                    class="h-9 w-9"
                    text
                    raised
                    rounded
                    severity="danger"
                    v-tooltip.top="'حذف'"
                  >
                    <template #icon>
                      <Trash class="w-4 h-4" />
                    </template>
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
    :confirm="confirmDelete"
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
import { usePunishmentStore } from "../../stores/punishmentStore";

const punishmentStore = usePunishmentStore();

const entities = ref([]);
const detailsVisible = ref(false);
const punishmentVisible = ref(false);
const formVisible = ref(false);
const clearPunishmentsVisible = ref(false);
const selectedRecord = ref(null);
const selectedCrimes = ref([]);
const isEdit = ref(false);

// Delete dialog state
const deleteDialogVisible = ref(false);
const deleteText = ref("");
const deleteRecord = ref(null);
const isBulkDelete = ref(false);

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
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const controls = userInfo.CONTROLS || "";
    return controls.includes("DELETE");
  } catch (error) {
    console.error("Error checking delete authority:", error);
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
      employee.toLowerCase().includes(event.query.toLowerCase()),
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
      (item) => item.empName === selectedEmployee.value,
    );
  }

  // Filter by crime type
  if (selectedCrimeType.value) {
    filtered = filtered.filter(
      (item) => item.crimeName === selectedCrimeType.value,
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
  if (data.isCanceled)
    return "bg-red-50 hover:bg-red-100 border-l-4 border-red-400";
  if (data.isSettled && !data.isCanceled)
    return "bg-green-50 hover:bg-green-100 border-l-4 border-green-400";
  return "";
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
  isBulkDelete.value = false;
  deleteRecord.value = record;
  deleteText.value = `${record.empName} - ${record.crimeName}`;
  deleteDialogVisible.value = true;
};

const openBulkDeleteDialog = () => {
  if (!selectedCrimes.value?.length) return;
  isBulkDelete.value = true;
  deleteRecord.value = null;
  deleteText.value = `المخالفات المحددة (${selectedCrimes.value.length})`;
  deleteDialogVisible.value = true;
};

const clearSelection = () => {
  selectedCrimes.value = [];
};

const confirmDelete = async () => {
  try {
    if (isBulkDelete.value && selectedCrimes.value?.length) {
      for (const record of selectedCrimes.value) {
        await punishmentStore.deletePunishment(record.id);
      }
      await refreshData();
      selectedCrimes.value = [];
    } else if (!isBulkDelete.value && deleteRecord.value) {
      await punishmentStore.deletePunishment(deleteRecord.value.id);
      await refreshData();
    }
  } catch (error) {
    console.error("Error deleting punishment(s):", error);
  } finally {
    deleteDialogVisible.value = false;
    deleteRecord.value = null;
    deleteText.value = "";
    isBulkDelete.value = false;
  }
};
</script>

<style scoped>
/* Custom styles for the modern table */
:deep(.modern-table) {
  border-radius: 0.75rem;
  overflow: hidden;
  width: 100%;
}

:deep(.modern-table .p-datatable-wrapper) {
  width: 100%;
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

/* Center all columns except the first one */
:deep(.modern-table .p-datatable-tbody > tr > td:not(:first-child)) {
  text-align: center;
}

/* Center header for all columns except the first one */
:deep(.modern-table .p-datatable-thead > tr > th:not(:first-child)) {
  text-align: center;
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
</style>
