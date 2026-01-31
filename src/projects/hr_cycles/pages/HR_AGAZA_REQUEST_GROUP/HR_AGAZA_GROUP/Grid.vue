<template>
  <div class="bg-white rounded-xl shadow-sm border border-slate-200 flex-1">
    <!-- Header Section -->
    <div class="px-3 py-3 border-b border-slate-100">
      <div class="flex items-center justify-between gap-6">
        <!-- Title Section -->
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Users class="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 class="text-lg font-bold text-slate-800">
              {{ groupTitle }}
            </h1>
            <p class="text-slate-500 text-sm">
              اختر مجموعة لعرض خطوات التصديق الخاصة بها
            </p>
          </div>
        </div>
        <!-- Add Button -->
        <Button
          @click="openAddDialog"
          class="bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2 px-4 py-2"
        >
          <Plus class="w-4 h-4" />
          <span>إضافة مجموعة</span>
        </Button>
      </div>
    </div>

    <!-- Search Section -->
    <div class="px-3 py-2 border-b border-slate-100 bg-slate-50">
      <div class="flex justify-between items-center">
        <div class="relative max-w-md flex-1">
          <InputText 
            v-model="filters['global'].value" 
            placeholder="البحث في المجموعات..."
            class="w-full h-10 text-sm px-4 pr-10 bg-white border-2 border-slate-300 focus:border-blue-500 rounded-xl transition-all duration-200"
          />
          <div class="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
            <Search class="w-4 h-4" />
          </div>
        </div>
        <div class="text-sm text-slate-600 mr-4">
          عدد المجموعات: {{ filterdAgazaRequestGruops.length }}
        </div>
      </div>
    </div>

    <!-- Data Table -->
    <div class="overflow-hidden">
      <DataTable
        v-model:selection="selectedAgazaRequestGroup"
        :value="filterdAgazaRequestGruops"
        selectionMode="single"
        :globalFilterFields="['AGAZA_GROUP_NAME', 'WORK_CYCLE_CAT_NAME']"
        v-model:filters="filters"
        :rows="5"
        scrollable
        scrollHeight="400px"
        class="modern-table w-full"
        @rowSelect="onRowSelect"
      >
        <template #empty>
          <div class="text-center py-16">
            <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users class="w-8 h-8 text-slate-400" />
            </div>
            <h3 class="text-lg font-semibold text-slate-700 mb-2">
              لا توجد مجموعات
            </h3>
            <p class="text-slate-500">
              لم يتم العثور على مجموعات مطابقة للبحث
            </p>
          </div>
        </template>

        <Column field="AGAZA_GROUP_NAME" header="اسم المجموعة" style="text-align: start">
          <template #body="slotProps">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span class="font-semibold text-slate-800">{{ slotProps.data.AGAZA_GROUP_NAME }}</span>
            </div>
          </template>
        </Column>
        
        <Column field="WORK_CYCLE_CAT_NAME" header="المطلوب التصديق لهم" style="text-align: start">
          <template #body="slotProps">
            <span class="text-slate-600">{{ slotProps.data.WORK_CYCLE_CAT_NAME }}</span>
          </template>
        </Column>
        
        <Column field="ACTIV_F" header="مفعلة" style="text-align: start; width: 10%;">
          <template #body="slotProps">
            <span
              :class="{
                'bg-green-100 text-green-800': slotProps.data.ACTIV_F,
                'bg-red-100 text-red-800': !slotProps.data.ACTIV_F
              }"
              class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
            >
              <CheckCircle v-if="slotProps.data.ACTIV_F" class="w-4 h-4" />
              <X v-else class="w-4 h-4" />
            </span>
          </template>
        </Column>
        
        <Column field="IS_DEFUALT" header="الاساسية" style="text-align: start; width: 10%">
          <template #body="slotProps">
            <span
              v-if="slotProps.data.IS_DEFUALT"
              class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800"
            >
              <CheckCircle class="w-4 h-4" />
            </span>
          </template>
        </Column>
        
        <Column style="width: 10%" v-if="catId == 4 && false">
          <template #body="slotProps">
            <Button 
              text 
              raised 
              rounded 
              severity="warning" 
              @click="toggleConfigDialog(slotProps.data)"
              class="h-9 w-9"
              v-tooltip.top="'إعدادات الكفاءة'"
            >
              <template #icon>
                <Trophy class="w-4 h-4" />
              </template>
            </Button>
          </template>
        </Column>
        
        <Column style="width: 15%" header="الإجراءات">
          <template #body="slotProps">
            <div class="flex flex-row gap-2 items-center justify-center">
              <Button 
                class="h-9 w-9" 
                text 
                raised 
                rounded 
                severity="info" 
                @click="openEditDialog(slotProps.data)"
                v-tooltip.top="'تعديل'"
              >
                <template #icon>
                  <Pencil class="w-4 h-4" />
                </template>
              </Button>
              <Button 
                class="h-9 w-9" 
                text 
                raised 
                rounded 
                severity="danger" 
                @click="openDeleteDialog(slotProps.data)"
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
  </div>
  
  <DeleteDialog
    v-model="deleteDialogVisible"
    :message="'هل تريد الحذف؟'" 
    :itemName="deletePersonName || 'غير محدد'"
    :confirm="confirmDelete"
    @closeDialog="deleteDialogVisible = false"
  />

  <Add
    ref="addDialogRef"
    v-model:visible="addDialogVisible"
    :closeAddDialog="toggleAddDialog"
    :isAdd="IsAddFlag"
    :selectedData="updateData"
    :selectedDefualt="lockedIsDefualt"
    :catId="catId"
    @showBlockingDialog="handleShowBlockingDialog"
  />

  <!-- Blocking Records Dialog -->
  <BlockingRecordsDialog
    v-model="blockingDialogVisible"
    :blockedEmployees="blockedEmployees"
    :operationType="currentOperationType"
    @forceDelete="handleForceDelete"
    @cancel="closeBlockingDialog"
  />

  <hr-kfaia-config-dialog
    :GROUPID="GROUPID"
    :OldConfig="OldConfig"
    v-model:visible="configDialogVisible"
    :configDialogVisible="configDialogVisible"
    @closeConfigDialog="configDialogVisible = false"
  ></hr-kfaia-config-dialog>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { FilterMatchMode } from '@primevue/core/api'
import { useHrAgazaGroupStore } from '@/projects/hr_cycles/stores/hrAgazaGroupStore.js'
import Add from './Add.vue'
import { useRoute } from 'vue-router'
import hrKfaiaConfigDialog from './HR_KFAIA_CONFIG/HR_KFAIA_CONFIG_DIALOG.vue'
import { useHrKfaiaItemStore } from '@/projects/hr_cycles/stores/hrKfaiaItemStore.js'
import { useHrWorkCatStore } from '@/projects/hr_cycles/stores/hrWorkCatStore.js'
import BlockingRecordsDialog from '@/components/BlockingRecordsDialog.vue'
import DeleteDialog from '@/components/DeleteDialog.vue'
import Column from 'primevue/column'
import InputText from 'primevue/inputtext'
import Button from 'primevue/button'

const addDialogRef = ref(null)

const HrKfaiaConfigStore = useHrKfaiaItemStore()
const route = useRoute()
const GROUPID = ref(null)
const OldConfig = ref(null)
const groupTitle = ref()
const configDialogVisible = ref(false)
const hrAgazaGroup = useHrAgazaGroupStore()
const hrWorkCat = useHrWorkCatStore()

const toggleConfigDialog = async (groupData) => {
  GROUPID.value = groupData.ID
  await HrKfaiaConfigStore.GetConfigStat(groupData.ID)
  OldConfig.value = HrKfaiaConfigStore.ConfigData
  configDialogVisible.value = true
}

const catId = ref()
const resetSteps = () => {}

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

const selectedAgazaRequestGroup = ref()
const onRowSelect = async (event) => {
  hrAgazaGroup.setAgazaRequestGroupSelected(selectedAgazaRequestGroup.value)
}

// Fixed computed properties with proper null/undefined checks
const agazaRequestGruops = computed(() => hrAgazaGroup.agazaRequestGruops || [])
const filterdAgazaRequestGruops = computed(() => hrAgazaGroup.agazaRequestGruops.listOfObjects || [])
const lockedIsDefualt = computed(() => { 
  const groups = agazaRequestGruops.value.listOfObjects
  return Array.isArray(groups) ? groups.filter((cos) => cos.IS_DEFUALT === true) : []
})

// Initialize data on component mount
onMounted(async () => {
  await initializeData()
})

const initializeData = async () => {
  catId.value = Number(route.params.catId)
  hrAgazaGroup.catId = catId.value
  
  switch (catId.value) {
    case 1:
      groupTitle.value = 'مجموعة تصديق الأجازات'
      break
    case 2:
      groupTitle.value = 'مجموعة تصديق المأموريات'
      break
    case 3:
      groupTitle.value = 'مجموعة تصديق العيادات'
      break
    case 4:
      groupTitle.value = 'مجموعة تصديق تقرير الكفاية'
      break
    default:
      break
  }
  
  try {
    await hrAgazaGroup.getAgazaRequestGroups(catId.value)
    resetSteps()
  } catch (error) {
    console.error('Error fetching agaza request groups:', error)
  }
}

// delete dialog
const deleteDialogVisible = ref(false)
const deletedData = ref()
const deletePersonName = ref()

// Blocking records dialog state
const blockingDialogVisible = ref(false);
const blockedEmployees = ref([]);
const currentOperationType = ref('delete');
const groupToDelete = ref(null);
const pendingOperation = ref(null);

const confirmDelete = async () => { 
  try {
    const result = await hrAgazaGroup.deleteAgazaRequestGroup(deletedData.value.ID);
    
    if (result && result.IsDone === true) {
      deleteDialogVisible.value = false;
    }
  } catch (error) {
    console.error('Error deleting group:', error);
    
    if (error.response && error.response.data && error.response.data.HasBlockingRecords === true) {
      groupToDelete.value = deletedData.value.ID;
      pendingOperation.value = { type: 'delete', data: deletedData.value };
      
      const enrichedBlockedEmployees = enrichBlockedEmployeesWithNames(error.response.data.BlockedEmployees);
      currentOperationType.value = 'delete';
      blockedEmployees.value = enrichedBlockedEmployees;
      deleteDialogVisible.value = false;
      blockingDialogVisible.value = true;
    } else {
      deleteDialogVisible.value = false;
    }
  }
};

const openDeleteDialog = (data) => { 
  deletedData.value = data
  deletePersonName.value = data.AGAZA_GROUP_NAME
  deleteDialogVisible.value = true
}

// add/edit dialog
const addDialogVisible = ref(false)
const IsAddFlag = ref(true)
const updateData = ref()

const toggleAddDialog = () => {
  addDialogVisible.value = !addDialogVisible.value
}

const openAddDialog = () => {
  IsAddFlag.value = true
  updateData.value = null
  toggleAddDialog()
}

const openEditDialog = async (data) => {
  IsAddFlag.value = false
  updateData.value = data
  toggleAddDialog()
  
  await nextTick()
  if (addDialogRef.value?.initializeDialog) {
    await addDialogRef.value.initializeDialog()
  }
}

// Helper function to enrich blocked employees with names
const enrichBlockedEmployeesWithNames = (blockedEmployees) => {
  return blockedEmployees.map(blockedEmp => {
    const employeeData = hrWorkCat.employees.find(emp => 
      emp.EMP_SERIAL === blockedEmp.EmpSerial || 
      emp.emp_serial === blockedEmp.EmpSerial ||
      emp.Id === blockedEmp.EmpSerial
    );
    
    return {
      ...blockedEmp,
      EmployeeName: employeeData?.EMP_N || 
                   employeeData?.emp_n || 
                   employeeData?.EmployeeName || 
                   employeeData?.name || 
                   'غير محدد'
    };
  });
};

// Handle force delete from blocking dialog
const handleForceDelete = async (empSerials) => {
  try {
    await hrWorkCat.forceDeleteHrWorkCycleEmployee(empSerials);
    
    if (pendingOperation.value) {
      const { type, data } = pendingOperation.value;
      
      if (type === 'delete') {
        await hrAgazaGroup.deleteAgazaRequestGroup(groupToDelete.value);
      } else if (type === 'addGroup') {
        const formData = new FormData();
        formData.append("AGAZA_GROUP_NAME", data.AGAZA_GROUP_NAME);
        formData.append("IS_DEFUALT", data.IS_DEFUALT ? true : false);
        formData.append("ACTIV_F", data.ACTIV_F ? true : false);
        if (data.WorkCycleCat) {
          formData.append("REQUEST_CYCLE_CAT_ID", data.WorkCycleCat);
        }
        formData.append("CATEGORY_ID", catId.value);
        await hrAgazaGroup.createAgazaRequestGroup(formData);
      } else if (type === 'updateGroup') {
        const formData = new FormData();
        formData.append("AGAZA_GROUP_NAME", data.AGAZA_GROUP_NAME);
        formData.append("IS_DEFUALT", data.IS_DEFUALT ? true : false);
        formData.append("ACTIV_F", data.ACTIV_F ? true : false);
        if (data.WorkCycleCat) {
          formData.append("REQUEST_CYCLE_CAT_ID", data.WorkCycleCat);
        }
        formData.append("CATEGORY_ID", catId.value);
        formData.append("ID", data.ID);
        await hrAgazaGroup.updateAgazaRequestGroup(data.ID, formData);
      }
    }
    
    closeBlockingDialog();
    addDialogVisible.value = false;
    await hrAgazaGroup.getAgazaRequestGroups(catId.value);
  } catch (error) {
    console.error("Error in force delete:", error);
    closeBlockingDialog();
  }
};

// Handle blocking dialog from Add component
const handleShowBlockingDialog = (data) => {
  currentOperationType.value = data.operationType || 'add';
  pendingOperation.value = data.pendingOperation;
  blockedEmployees.value = data.blockedEmployees;
  blockingDialogVisible.value = true;
};

// Close blocking dialog
const closeBlockingDialog = () => {
  blockingDialogVisible.value = false;
  blockedEmployees.value = [];
  currentOperationType.value = 'delete';
  groupToDelete.value = null;
  pendingOperation.value = null;
};
</script>

<style scoped>
:deep(.modern-table) {
  border-radius: 0;
}

:deep(.modern-table .p-datatable-thead > tr > th) {
  background: #f8fafc;
  color: #334155;
  font-weight: 600;
  font-size: 0.875rem;
  border: none;
  padding: 0.75rem;
  text-align: right;
}

:deep(.modern-table .p-datatable-tbody > tr > td) {
  border: none;
  border-bottom: 1px solid #f1f5f9;
  padding: 0.75rem;
  text-align: right;
}

:deep(.modern-table .p-datatable-tbody > tr:hover) {
  background-color: #f8fafc;
}

:deep(.modern-table .p-datatable-tbody > tr.p-highlight) {
  background-color: #dbeafe !important;
  color: #1e40af;
}
</style>


