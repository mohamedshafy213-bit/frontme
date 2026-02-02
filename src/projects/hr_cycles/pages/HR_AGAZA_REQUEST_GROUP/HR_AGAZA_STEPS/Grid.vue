<template>
  <div class="bg-white rounded-xl shadow-sm border border-slate-200 flex-1">
    <!-- Header Section -->
    <div class="px-3 py-3 border-b border-slate-100">
      <div class="flex items-center justify-between gap-6">
        <!-- Title Section -->
        <div class="flex items-center gap-3">
          <div
            class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center"
          >
            <Layers2 class="w-5 h-5 text-green-600" />
          </div>
          <div v-if="hasValidSelectedGroup()">
            <h1 class="text-lg font-bold text-slate-800">
              خطوات تصديق: {{ selectedAgazaRequestGroup.AGAZA_GROUP_NAME }}
            </h1>
          </div>
          <div v-else>
            <h1 class="text-lg font-bold text-slate-600">خطوات التصديق</h1>
            <p class="text-slate-500 text-sm">
              يرجى اختيار مجموعة من القائمة لعرض خطوات التصديق
            </p>
          </div>
        </div>
        <!-- Action Buttons -->
        <div
          class="flex flex-row gap-2"
          v-if="hasValidSelectedGroup()"
        >
          <!-- Evaluation Items Button (only for category 4) -->
          <Button
            v-if="props.showEvaluationItemsButton"
            outlined
            :disabled="!props.hasSelectedGroup"
            :class="[
              'px-4 py-2 flex items-center gap-2',
              props.hasSelectedGroup 
                ? 'bg-blue-600 hover:bg-blue-100 text-blue-600' 
                : 'bg-gray-400 text-gray-200 cursor-not-allowed'
            ]"
            @click="openGroupItemsDialog"
          >
            <List class="w-4 h-4" />
            <span>عناصر التقييم</span>
          </Button>

          <Button
            v-if="
              selectedAgazaRequestGroup.HR_AGAZA_STEPs?.length > 0 ||
              selectedAgazaRequestGroup.isDelete
            "
            @click="openDeleteDialog(true, 0), (edit = false)"
            severity="danger"
            class="px-4 py-2 flex items-center gap-2"
          >
            <Trash class="w-4 h-4" />
            <span>حذف الكل</span>
          </Button>

          <Button
            @click="openAddDialog"
            class="bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center gap-2 px-4 py-2"
          >
            <Plus class="w-4 h-4" />
            <span>إضافة خطوة</span>
          </Button>
        </div>
      </div>
    </div>

    <!-- Search Section -->
    <div
      class="px-3 py-2 border-b border-slate-100 bg-slate-50"
      v-if="hasValidSelectedGroup()"
    >
      <div class="flex justify-between items-center">
        <div class="relative max-w-md flex-1">
          <InputText
            v-model="filters['global'].value"
            placeholder="البحث في الخطوات..."
            class="w-full h-10 text-sm px-4 pr-10 bg-white border-2 border-slate-300 focus:border-green-500 rounded-xl transition-all duration-200"
          />
          <div
            class="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"
          >
            <Search class="w-4 h-4" />
          </div>
        </div>
        <div class="text-sm text-slate-600 mr-4">
          عدد الخطوات: {{ sortedAgazaSteps.length }}
        </div>
      </div>
    </div>

    <!-- Content Area -->
    <div class="p-4">
      <!-- Empty State - No Group Selected -->
      <div v-if="isEmpty(selectedAgazaRequestGroup)" class="text-center py-20">
        <div
          class="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <ArrowRight class="w-12 h-12 text-slate-400" />
        </div>
        <h3 class="text-xl font-semibold text-slate-700 mb-3">
          اختر مجموعة للبدء
        </h3>
        <p class="text-slate-500 text-base max-w-md mx-auto">
          يرجى اختيار مجموعة من القائمة الجانبية لعرض وإدارة خطوات التصديق
          الخاصة بها
        </p>
      </div>

      <!-- Empty State - No Steps -->
      <div v-else-if="sortedAgazaSteps.length === 0" class="text-center py-20">
        <div
          class="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <Plus class="w-12 h-12 text-green-600" />
        </div>
        <h3 class="text-xl font-semibold text-slate-700 mb-3">
          لا توجد خطوات بعد
        </h3>
        <p class="text-slate-500 text-base mb-6 max-w-md mx-auto">
          ابدأ بإضافة خطوات التصديق للمجموعة "{{
            selectedAgazaRequestGroup.AGAZA_GROUP_NAME
          }}"
        </p>
        <Button
          @click="openAddDialog"
          class="bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center gap-2 px-6 py-3 mx-auto"
        >
          <Plus class="w-4 h-4" />
          <span>إضافة أول خطوة</span>
        </Button>
      </div>

      <!-- Steps Display -->
      <div v-else>
        <CustomStepper :steps="sortedAgazaSteps" :Edit="edit" :index="index">
          <template #body="{ Data, Index }">
            <div
              :class="[
                'flex rounded-lg flex-row gap-1 justify-between flex-grow border-2 border-slate-200 p-2 transition-all duration-300 bg-white hover:shadow-md',
                edit && Index == index
                  ? 'border-orange-400 bg-orange-50'
                  : 'hover:border-slate-300',
              ]"
            >
              <!-- Edit Mode -->
              <div
                v-if="edit && Index == index"
                class="flex flex-row w-full items-center gap-1 justify-between"
              >
                <div class="flex flex-row items-center">
                  <div
                    v-for="(item, index) in hrAgazaGroup.agazaStepsTypes.filter(
                      (x) => {
                        // Hide step type 3 (القائم بالاعمال) if catId is not 1 or 2
                        if (x.ID == 3 && route.params.catId != 1 && route.params.catId != 2) {
                          return false;
                        }
                        // Filter out step type 1 (القائد المباشر) if already used
                        if (x.ID == 1) {
                          return !sortedAgazaSteps
                            .filter((step, stepIndex) => {
                              return step.AGAZA_STEPS_TYPES_ID == 1 && stepIndex != index;
                            })
                            .length > 0;
                        }
                        // Filter out step type 3 (القائم بالاعمال) if already used
                        if (x.ID == 3) {
                          return !sortedAgazaSteps
                            .filter((step, stepIndex) => {
                              return step.AGAZA_STEPS_TYPES_ID == 3 && stepIndex != index;
                            })
                            .length > 0;
                        }
                        return true;
                      }
                    )"
                    :key="index"
                    class="flex space-x-2 mr-1 font-bold"
                  >
                    <label class="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        class="form-radio text-orange-600"
                        name="options"
                        v-model="selectedStep.AGAZA_STEPS_TYPES"
                        :value="item"
                      />
                      <span class="text-sm">{{
                        item.AGAZA_STEPS_TYPES_NAME
                      }}</span>
                    </label>
                  </div>
                </div>

                <div class="items-center">
                  <!--PrimeVue Dropdown with search for Jobs (step type 2)-->
                  <div
                    v-if="selectedStep.AGAZA_STEPS_TYPES && selectedStep.AGAZA_STEPS_TYPES.ID == 2"
                    class="items-center gap-1"
                  >
                    <Select
                      v-model="selectedStep.JOBS"
                      :options="filteredJobs"
                      optionLabel="Name"
                      placeholder="اختر وظيفة..."
                      filter
                      filterPlaceholder="البحث عن وظيفة..."
                      :filterMatchMode="FilterMatchMode.CONTAINS"
                      :filterLocale="'ar'"
                      class="w-1/3 min-w-[150px] justify-center"
                      
                      :emptyFilterMessage="'لا توجد نتائج'"
                      :emptyMessage="'لا توجد خيارات متاحة'"
                    />
                  </div>
                </div>

                <div class="flex flex-row items-center gap-2 justify-items-end">
                  <div class="flex flex-row items-center w-full gap-2">
                    <Button
                      class="h-9 w-9"
                      @click="increament"
                      severity="warning"
                      raised
                    >
                      <template #icon>
                        <Plus class="w-4 h-4" />
                      </template>
                    </Button>
                    <div
                      class="border border-slate-300 rounded-lg px-3 py-1 w-16 flex justify-center items-center text-lg h-9 bg-white"
                    >
                      <p class="font-semibold">{{ selectedStep.ORDER_ID }}</p>
                    </div>
                    <Button
                      class="h-9 w-9"
                      @click="decreament"
                      severity="warning"
                      raised
                    >
                      <span class="text-lg font-bold">-</span>
                    </Button>

                    <Button
                      @click="
                        () => {
                          edit = false;
                          index = null;
                        }
                      "
                      class="h-9 w-9"
                      text
                      rounded
                      severity="secondary"
                      v-tooltip.top="'إلغاء'"
                    >
                      <template #icon>
                        <X class="w-4 h-4" />
                      </template>
                    </Button>
                    <Button
                      @click="
                        () => {
                          savechanges(Data);
                          edit = false;
                          index = null;
                        }
                      "
                      :disabled="!hasChanges(Data)"
                      class="h-9 w-9"
                      text
                      rounded
                      :severity="hasChanges(Data) ? 'success' : 'secondary'"
                      v-tooltip.top="hasChanges(Data) ? 'حفظ' : 'لم يتم تغيير أي قيمة'"
                    >
                      <template #icon>
                        <CheckCircle class="w-4 h-4" />
                      </template>
                    </Button>
                  </div>
                </div>
              </div>
              <!-- Display Mode -->
              <div
                v-else
                class="flex flex-row w-full items-center justify-between"
              >
                <div class="flex flex-col items-start flex-1">
                  <div class="flex items-center gap-2 mb-1">
                    <div
                      class="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold"
                    >
                      {{ Data.ORDER_ID }}
                    </div>
                    <span class="font-semibold text-lg text-slate-800">
                      {{ Data.AGAZA_STEPS_TYPES.AGAZA_STEPS_TYPES_NAME }}
                    </span>
                    <span
                      v-if="Data.AGAZA_STEPS_TYPES.ID == 2"
                      class="inline-flex items-center px-2 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                    >
                      {{ Data.job_n }}
                    </span>
                    <span
                      v-if="
                        Data.AGAZA_STEPS_TYPES.AGAZA_STEPS_TYPES_NAME ==
                        'مجموعة عمل'
                      "
                      class="inline-flex items-center px-2 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800"
                    >
                      {{ Data.APPROVAL_CYCLE_CAT.WORK_CYCLE_CAT_NAME }}
                    </span>
                  </div>
                </div>
                <div class="flex flex-row gap-2">
                  <Button
                    @click="ToggleEdit(Index)"
                    class="h-9 w-9"
                    text
                    rounded
                    severity="info"
                    v-tooltip.top="'تعديل'"
                  >
                    <template #icon>
                      <Pencil class="w-4 h-4" />
                    </template>
                  </Button>
                  <Button
                    v-if="ButtonsShow"
                    @click="
                      openDeleteDialog(false, Index, Data), (edit = false)
                    "
                    class="h-9 w-9"
                    text
                    rounded
                    severity="danger"
                    v-tooltip.top="'حذف'"
                  >
                    <template #icon>
                      <Trash class="w-4 h-4" />
                    </template>
                  </Button>
                </div>
              </div>
            </div>
          </template>
        </CustomStepper>
      </div>
    </div>
  </div>

  <!-- Delete Dialog -->
  <DeleteDialog
    v-model="deleteDialogVisible"
    v-if="deleteDialogVisible"
    :confirm="confirmDelete"
    :itemName="getDeleteItemName()"
    :itemType="'خطوة التصديق'"
    @closeDialog="deleteDialogVisible = false"
  />


  <Add
    v-model:visible="addDialogVisible"
    :closeDialog="toggleAddDialog"
    :isAdd="IsAddFlag"
    :selectedData="updateData"
    :selectedAgazaRequestGroup="selectedAgazaRequestGroup"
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
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { FilterMatchMode } from "@primevue/core/api";
import { useHrAgazaGroupStore } from "@/projects/hr_cycles/stores/hrAgazaGroupStore.js";
import { useHrWorkCatStore } from "@/projects/hr_cycles/stores/hrWorkCatStore";
import Add from "./Add.vue";
import CustomStepper from "@/components/CustomStepper.vue";
import { onMounted } from "vue";
import { useRoute } from "vue-router";
import BlockingRecordsDialog from "@/components/BlockingRecordsDialog.vue";

// Props
const props = defineProps({
  showEvaluationItemsButton: {
    type: Boolean,
    default: false
  },
  hasSelectedGroup: {
    type: Boolean,
    default: false
  }
})

// Emits
const emit = defineEmits(['openGroupItemsDialog'])

const index = ref(null);

const route = useRoute();
const isDeleteAll = ref(false);
const ButtonsShow = ref(true);
const hrAgazaGroup = useHrAgazaGroupStore();
const hrworkGroup = useHrWorkCatStore();
const edit = ref(false);

const openGroupItemsDialog = () => {
  emit('openGroupItemsDialog')
}

const selectedAgazaRequestGroup = computed(() => {
  return hrAgazaGroup.getAgazaRequestGroupSelected();
});

onMounted(async () => {
  WorkCatEmps();
});

watch(
  () => selectedAgazaRequestGroup.value,
  async (newVal, oldVal) => {
    // Check if newVal exists and has an ID before trying to fetch steps
    if (newVal && newVal.ID) {
      try {
        await hrAgazaGroup.getAllHrAgazaStepByAgazaGroupId(newVal.ID);
      } catch (error) {
        console.error("Error fetching agaza steps:", error);
        // Optionally show user-friendly error message
      }
    } else {
      // Clear steps when no group is selected or group is deleted
      hrAgazaGroup.agazaSteps = [];
      // Reset any editing states
      edit.value = false;
      index.value = null;
    }
  },
  { immediate: true }
);

const agazaSteps = computed(() => { 
  return hrAgazaGroup.agazaSteps;
});

const sortedAgazaSteps = computed(() => {
  // Enrich the steps with related data from lookup
  const enrichedSteps = agazaSteps.value.map(step => {
    // Find the step type from lookup data
    const stepType = hrAgazaGroup.agazaStepsTypes.find(
      type => type.ID === step.AGAZA_STEPS_TYPES_ID
    );
    
    // Find the job from lookup data if JOB_C exists
    const job = step.JOB_C ? hrAgazaGroup.jobs.find(
      job => job.Id === step.JOB_C
    ) : null;
    
    return {
      ...step,
      AGAZA_STEPS_TYPES: stepType || null,
      JOBS: job || null,
      job_n: job ? job.Name : 'Unknown'
    };
  });
  
  return enrichedSteps.sort((a, b) => a.ORDER_ID - b.ORDER_ID);
});

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
});

const jobs = computed(() => hrAgazaGroup.jobs);

// Computed property for filtered jobs based on already selected jobs in other steps
const filteredJobs = computed(() => {
  return jobs.value.filter((job) => {
    return !sortedAgazaSteps.value
      .filter((step, stepIndex) => {
        return (
          step.AGAZA_STEPS_TYPES && 
          step.AGAZA_STEPS_TYPES.ID == 2 && 
          stepIndex != index.value
        );
      })
      .some((usedStep) => {
        return usedStep.JOB_C == job.Id;
      });
  });
});

const WorkCatEmps = () => {
  if (route.params.catId == 4) {
    hrworkGroup.GetAllWorkCatEmps();
  }
};

const deleteDialogVisible = ref(false);
const confirmDelete = async (Data) => {
  try {
    let result;
    if (isDeleteAll.value) {
      result = await hrAgazaGroup.DeleteHrAgazaStepByGroupId(
        selectedAgazaRequestGroup.value.ID
      );
    } else {
      result = await hrAgazaGroup.DeleteHrAgazaStepById(
        agazaSteps.value[index.value].ID,
        selectedAgazaRequestGroup.value.ID
      );
    }
    
    // Only handle success case
    if (result && result.IsDone === true) {
      // Reset editing state after successful deletion
      edit.value = false;
      index.value = null;
      deleteDialogVisible.value = false;
    }
  } catch (error) {
    console.error("Error deleting:", error);
    
    // Check if the error response contains blocking records
    if (error.response && error.response.data && error.response.data.HasBlockingRecords === true) {
      // Store operation for later
      pendingOperation.value = { 
        type: isDeleteAll.value ? 'deleteAll' : 'deleteSingle',
        data: isDeleteAll.value ? selectedAgazaRequestGroup.value.ID : agazaSteps.value[index.value].ID,
        groupId: selectedAgazaRequestGroup.value.ID
      };
      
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

const ToggleEdit = (index1) => {
  index.value = index1;
  // Use enriched data from sortedAgazaSteps instead of raw agazaSteps
  selectedStep.value = { ...sortedAgazaSteps.value[index1] };
  edit.value = true;
};

const increament = () => {
  if (selectedStep.value.ORDER_ID < agazaSteps.value.length) {
    selectedStep.value.ORDER_ID = selectedStep.value.ORDER_ID + 1;
  }
};

const decreament = () => {
  if (selectedStep.value.ORDER_ID > 1) {
    selectedStep.value.ORDER_ID = selectedStep.value.ORDER_ID - 1;
  }
};

const openDeleteDialog = (data, index1, Data) => {
  isDeleteAll.value = data;
  index.value = index1;
  if (!data && Data) {
    // For individual step deletion, store the step data
    selectedStep.value = { ...Data };
  }
  deleteDialogVisible.value = true;
};

const hrAgazaGroupStore = useHrAgazaGroupStore();
const addDialogVisible = ref(false);
const IsAddFlag = ref(true);
const updateData = ref();

// Blocking records dialog state
const blockingDialogVisible = ref(false);
const blockedEmployees = ref([]);
const currentOperationType = ref('delete');
const pendingOperation = ref(null);

const toggleAddDialog = async () => {
  addDialogVisible.value = !addDialogVisible.value;
  
  // If dialog is closing, refresh the data so next time it opens with fresh data
  if (!addDialogVisible.value && selectedAgazaRequestGroup.value?.ID) {
    try {
      await hrAgazaGroup.getAllHrAgazaStepByAgazaGroupId(selectedAgazaRequestGroup.value.ID);
      // Update the data that will be passed to the dialog
      updateData.value = sortedAgazaSteps.value;
    } catch (error) {
      console.error("Error refreshing steps:", error);
    }
  }
};

const openAddDialog = () => {
  IsAddFlag.value = false; // Always edit mode to show current steps
  // Use enriched data from sortedAgazaSteps to show current steps
  updateData.value = sortedAgazaSteps.value;
  toggleAddDialog();
};

const isEmpty = (obj) => {
  return Object.keys(obj).length === 0 && obj.constructor === Object;
};

const selectedStep = ref({});

const savechanges = async (Data) => {
  // Check if we still have a valid selected group
  if (!selectedAgazaRequestGroup.value || !selectedAgazaRequestGroup.value.ID) {
    console.error("No valid group selected");
    edit.value = false;
    index.value = null;
    return;
  }

  var stepindex = agazaSteps.value.findIndex((step) => step.ID === Data.ID);
  if (stepindex !== -1) {
    try {
      const result = await hrAgazaGroupStore.saveHrAgazaStep(selectedStep.value);
      console.log(result);
      // Only update local state if the API call was successful
      if (result && result.IsDone === true && result.ErrorCode === 200) {
        agazaSteps.value[stepindex] = { ...selectedStep.value };
        await hrAgazaGroupStore.getAllHrAgazaStepByAgazaGroupId(
          selectedStep.value.AGAZA_GROUP_ID
        );
        agazaSteps.value.sort((a, b) => a.ORDER_ID - b.ORDER_ID);
        edit.value = false;
        index.value = null;
      }
      
    } catch (error) {
      console.error("Error saving changes:", error);
      
      // Check if the error response contains blocking records
      if (error.response && error.response.data && error.response.data.HasBlockingRecords === true) {
        // Store operation for later
        pendingOperation.value = { 
          type: 'editStep',
          data: selectedStep.value,
          groupId: selectedAgazaRequestGroup.value.ID
        };
        
        const enrichedBlockedEmployees = enrichBlockedEmployeesWithNames(error.response.data.BlockedEmployees);
        currentOperationType.value = 'update';
        blockedEmployees.value = enrichedBlockedEmployees;
        blockingDialogVisible.value = true;
      }
      
      edit.value = false;
      index.value = null;
    }
  }
};

const hasValidSelectedGroup = () => {
  return selectedAgazaRequestGroup.value && 
         selectedAgazaRequestGroup.value.ID && 
         !isEmpty(selectedAgazaRequestGroup.value);
};  

const getDeleteItemName = () => {
  if (isDeleteAll.value) {
    return 'الكل';
  }
  
  if (!selectedStep.value || !selectedStep.value.AGAZA_STEPS_TYPES) {
    return 'العنصر';
  }
  
  const stepType = selectedStep.value.AGAZA_STEPS_TYPES;
  
  // For job-based steps (step type 2), show the job name
  if (stepType.ID === 2 && selectedStep.value.job_n && selectedStep.value.job_n !== 'Unknown') {
    return selectedStep.value.job_n;
  }
  
  // For work group steps (step type 4), show the work cycle category name
  if (stepType.ID === 4 && selectedStep.value.APPROVAL_CYCLE_CAT) {
    return selectedStep.value.APPROVAL_CYCLE_CAT.WORK_CYCLE_CAT_NAME;
  }
  
  // For other step types, show the step type name
  return stepType.AGAZA_STEPS_TYPES_NAME || 'العنصر';
};

const hasChanges = (originalData) => {
  if (!originalData || !selectedStep.value) {
    return false;
  }
  
  // Check if step type has changed
  const originalStepTypeId = originalData.AGAZA_STEPS_TYPES_ID;
  const currentStepTypeId = selectedStep.value.AGAZA_STEPS_TYPES?.ID;
  if (originalStepTypeId !== currentStepTypeId) {
    return true;
  }
  
  // Check if order ID has changed
  if (originalData.ORDER_ID !== selectedStep.value.ORDER_ID) {
    return true;
  }
  
  // Check if job has changed (for step type 2)
  if (originalStepTypeId === 2) {
    const originalJobId = originalData.JOB_C;
    const currentJobId = selectedStep.value.JOBS?.Id;
    if (originalJobId !== currentJobId) {
      return true;
    }
  }
  
  return false;
};

// Helper function to enrich blocked employees with names
const enrichBlockedEmployeesWithNames = (blockedEmployees) => {
  return blockedEmployees.map(blockedEmp => {
    // Find employee in the employees list
    const employeeData = hrworkGroup.employees.find(emp => 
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
    // Call the force delete method to remove blocking records
    await hrworkGroup.forceDeleteHrWorkCycleEmployee(empSerials);
    
    // Execute the pending operation
    if (pendingOperation.value) {
      const { type, data, groupId } = pendingOperation.value;
      
      if (type === 'deleteAll') {
        await hrAgazaGroup.DeleteHrAgazaStepByGroupId(groupId);
      } else if (type === 'deleteSingle') {
        await hrAgazaGroup.DeleteHrAgazaStepById(data, groupId);
      } else if (type === 'addSteps') {
        // Handle add steps operation
        const mappedArray = data.map((item) => ({
          ID: item.AGAZA_STEPS_ID || null,
          AGAZA_GROUP_ID: groupId,
          ORDER_ID: item.ORDER_ID || 0,
          AGAZA_STEPS_TYPES_ID: item.ID.ID,
          APPROVAL_CYCLE_CAT_ID: item.APPROVAL_CYCLE_CAT_ID
            ? item.APPROVAL_CYCLE_CAT_ID.ID
            : null,
          WORK_CAT_APPROVAL_EMP_ID: item.WORK_CAT_APPROVAL_EMP_ID,
          JOB_C: item.JOBS ? item.JOBS.Id : null,
        }));
        await hrAgazaGroupStore.createAgazaSteps(mappedArray);
      } else if (type === 'editStep') {
        // Handle edit step operation
        await hrAgazaGroupStore.saveHrAgazaStep(data);
      }
    }
    
    // Close the blocking dialog
    closeBlockingDialog();
    
    // Refresh the steps list
    if (selectedAgazaRequestGroup.value?.ID) {
      await hrAgazaGroup.getAllHrAgazaStepByAgazaGroupId(selectedAgazaRequestGroup.value.ID);
    }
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
  pendingOperation.value = null;
};

</script>

<style scoped>
.step-number {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 5px;
  font-size: 1.5rem;
}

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

/* Custom dropdown styles */
:deep(.p-dropdown) {
  background: white;
}

:deep(.p-dropdown:not(.p-disabled).p-focus) {
  border-color: #f97316 !important;
  box-shadow: 0 0 0 1px #f97316 !important;
}

:deep(.p-dropdown-filter-container input) {
  padding-right: 2.5rem;
}

:deep(.p-dropdown-filter-icon) {
  right: 0.75rem;
  left: auto;
}
</style>
