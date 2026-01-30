<template>
  <div class="h-full flex flex-col">
    <div v-if="!isAddMode"   class="px-4 py-3 border-b self-end  border-slate-100 bg-slate-50">
      <Button
        v-if="!isEmpty(selectedAgazaRequestGroup)"
        @click="openAddDialog"
        class="bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2 px-4 py-2"
      >
        <i class="pi pi-plus text-sm"></i>
        <span>إضافة عنصر</span>
      </Button>
    </div>

    <!-- Data Table -->
    <div class="flex-1 p-4" style="overflow: visible;">
      <!-- View Mode -->
      <div v-if="!isAddMode" class="h-full">
        <DataTable
        class="modern-evaluation-table w-full"
        :value="groupItemsGrid"
        sortField="ORDR"
        editMode="row"
        :sort-order="1"
        :scrollable="true"
        scrollHeight="500px"
        show-gridlines
        row-group-mode="rowspan"
        @row-edit-save="onRowEditSave"
        v-model:editingRows="editingRows"
        group-rows-by="KFAIA_ITEMS_CLASS_NAME"
        :globalFilterFields="[
          'AGAZA_STEPS_TYPES_NAME',
          'WORK_CYCLE_CAT_NAME',
          'ORDER_ID',
          'JOB_N',
        ]"
        v-model:filters="filters"
      >
        <template #empty>
          <div class="text-center py-16">
            <div
              class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <i class="pi pi-list text-2xl text-slate-400"></i>
            </div>
            <h3 class="text-lg font-semibold text-slate-700 mb-2">
              لا توجد عناصر تقييم
            </h3>
            <p class="text-slate-500">
              لم يتم العثور على عناصر تقييم مطابقة للبحث
            </p>
          </div>
        </template>

        <template #loading>
          <div class="text-center py-8">
            <i class="pi pi-spinner pi-spin text-2xl text-blue-600"></i>
            <p class="text-slate-600 mt-2">جاري تحميل البيانات...</p>
          </div>
        </template>

        <Column
          sortable
          field="KFAIA_ITEMS_CLASS_NAME"
          header="إسم التصنيف"
          :body-style="{ textAlign: 'right' }"
          style="width: 30%"
        >
          <template #body="{ data }">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span class="font-semibold text-slate-800">{{
                data.KFAIA_ITEMS_CLASS_NAME
              }}</span>
            </div>
          </template>
        </Column>

        <Column
          sortable
          field="KFAIA_ITEMS_NAME"
          header="بند التقييم"
          :body-style="{ textAlign: 'right' }"
          style="width: 25%"
        >
          <template #body="{ data }">
            <span class="font-medium text-slate-700">{{
              data.KFAIA_ITEMS_NAME
            }}</span>
          </template>
        </Column>

        <Column
          sortable
          field="FULL_MARK"
          header="درجة التقييم"
          :body-style="{ textAlign: 'right' }"
          style="max-width: 2rem"
        >
          <template #body="{ data }">
            <div class="flex items-center justify-center">
              <span
                class="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-blue-100 text-blue-800"
              >
                {{ data.FULL_MARK }}
              </span>
            </div>
          </template>
          <template #editor="{ data, field }">
            <InputNumber
              v-model="data[field]"
              style="max-width: 4rem; font-size: 1.2rem"
              class="text-center font-semibold"
            />
          </template>
        </Column>

        <Column
          sortable
          field="ORDR"
          header="الترتيب"
          :body-style="{ textAlign: 'right' }"
          style="max-width: 2rem"
        >
          <template #body="{ data }">
            <div class="flex items-center justify-center">
              <span
                class="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800"
              >
                {{ data.ORDR }}
              </span>
            </div>
          </template>
          <template #editor="{ data, field }">
            <InputNumber
              v-model="data[field]"
              style="max-width: 4rem; font-size: 1.2rem"
              class="text-center font-semibold"
            />
          </template>
        </Column>
      </DataTable>
      </div>

      <!-- Add Mode -->
      <div v-else class="h-full">
        <DataTable
          class="add-items-table w-full"
          ref="dataTable"
          :value="hrKfaiaGroupItemsAdd"
          editMode="row"
          sortField="KFAIA_ITEMS_CLASS_ID"
          :sort-order="1"
          :scrollable="true"
          scrollHeight="500px"
          show-gridlines
          selection-mode="single"
          row-group-mode="rowspan"
          group-rows-by="KFAIA_ITEMS_CLASS_NAME"
        >
          <template #empty>
            <div class="text-center py-16">
              <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i class="pi pi-list text-2xl text-slate-400"></i>
              </div>
              <h3 class="text-lg font-semibold text-slate-700 mb-2">
                لا توجد عناصر متاحة
              </h3>
              <p class="text-slate-500">
                لم يتم العثور على عناصر تقييم متاحة للإضافة
              </p>
            </div>
          </template>
          
          <template #loading>
            <div class="text-center py-8">
              <i class="pi pi-spinner pi-spin text-2xl text-blue-600"></i>
              <p class="text-slate-600 mt-2">جاري تحميل البيانات...</p>
            </div>
          </template>

          <Column sortable field="KFAIA_ITEMS_CLASS_NAME" header="إسم التصنيف" :body-style="{ textAlign: 'right' }" style="width: 25%;">
            <template #body="{ data }">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span class="font-semibold text-slate-800">{{ data.KFAIA_ITEMS_CLASS_NAME }}</span>
              </div>
            </template>
          </Column>
          
          <Column sortable field="KFAIA_ITEMS_NAME" header="بند التقييم" :body-style="{ textAlign: 'right' }" style="width: 25%;">
            <template #body="{ data }">
              <span class="font-medium text-slate-700">{{ data.KFAIA_ITEMS_NAME }}</span>
            </template>
          </Column>
          
          <Column sortable field="CHECKED_ITEM" header="مفعل" :body-style="{ textAlign: 'center' }" style="max-width: 2rem">
            <template #body="{ data, field }">
              <Checkbox 
                v-model="data[field]" 
                :binary="true" 
                class="w-5 h-5"
              />
            </template>
          </Column>
          
          <Column sortable field="FULL_MARK" header="درجة التقييم" :body-style="{ textAlign: 'center' }" style="max-width: 5rem">
            <template #body="{ data, field }">
              <InputNumber 
                v-model="data[field]" 
                class="w-full text-center font-semibold"
                placeholder="0"
              />  
            </template>
          </Column>
          
          <Column sortable field="ORDR" header="الترتيب" :body-style="{ textAlign: 'center' }" style="max-width: 5rem">
            <template #body="{ data, field }">
              <InputNumber 
                v-model="data[field]" 
                class="w-full text-center font-semibold"
                placeholder="0"
              />
            </template>
          </Column>
        </DataTable>
      </div>
    </div>
    
    <div class="flex justify-end gap-4 pt-4 border-t border-slate-200">
      <!-- View Mode Buttons -->
      <div v-if="!isAddMode">
        <Button
          label="إغلاق"
          severity="secondary"
          @click="closeDialog"
          class="px-6 py-2"
        />
      </div>
      
      <!-- Add Mode Buttons -->
      <div v-else class="flex justify-between w-full">
        <Button
          label="حفظ"
          @click="handleAddData"
          :disabled="!hasChanges"
          :class="
            hasChanges
              ? 'bg-blue-600 hover:bg-blue-700'
              : 'bg-gray-400 cursor-not-allowed'
          "
          class="px-6 py-2"
        />
        <Button
          label="إلغاء"
          severity="secondary"
          @click="closeAddMode"
          class="px-6 py-2"
        />
     
      </div>
    </div>
    </div>

</template>

<script setup>
import { ref, computed, watch } from "vue";
import { FilterMatchMode } from "@primevue/core/api";

import { usehrGroupItemsStore } from "@/projects/hr_cycles/stores/hrGroupItems";
import { useHrAgazaGroupStore } from "@/projects/hr_cycles/stores/hrAgazaGroupStore.js";
import { useHrKfaiaItemStore } from "@/projects/hr_cycles/stores/hrKfaiaItemStore.js";


const emit = defineEmits(["closeDialog"]);

const hrGroupItemsStore = usehrGroupItemsStore();
const hrAgazaGroupStore = useHrAgazaGroupStore();
const hrKfaiaItemStore = useHrKfaiaItemStore();

const editingRows = ref([]);
const isAddMode = ref(false);
const originalData = ref([]);

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
});

const selectedAgazaRequestGroup = computed(() => {
  return hrAgazaGroupStore.getAgazaRequestGroupSelected();
});

watch(
  () => selectedAgazaRequestGroup.value,
  async (newVal, oldVal) => {
    if (newVal && newVal.ID) {
      try {
        await hrGroupItemsStore.getGroupItemsGrid(newVal.ID);
      } catch (error) {
        throw error;
      }
    }
  },
  { immediate: true }
);
const groupItemsGrid = computed(() => hrGroupItemsStore.groupItemsGrid);
const hrKfaiaGroupItemsAdd = computed(() => hrKfaiaItemStore.hrKfaiaGroupItemsAdd);

const onRowEditSave = async (event) => {
  let { newData, index } = event;
  let formData = new FormData();
  formData.append("AGAZA_GROUP_ID", newData.AGAZA_GROUP_ID);
  formData.append("KFAIA_ITEMS_ID", newData.KFAIA_ITEMS_ID);
  formData.append("KFAIA_ITEMS_CLASS_ID", newData.KFAIA_ITEMS_CLASS_ID);
  formData.append("ORDR", newData.ORDR);
  formData.append("FULL_MARK", newData.FULL_MARK);

  try {
    await hrGroupItemsStore.editRowItemGroup(formData);
    groupItemsGrid.value[index] = newData;
 
  } catch (error) {
    
  }
};


const openAddDialog = async () => {
  isAddMode.value = true;
  // Only load add items data when switching to add mode
  if (selectedAgazaRequestGroup.value?.ID) {
    await hrKfaiaItemStore.getGroupItems(selectedAgazaRequestGroup.value.ID);
    // Store a deep copy of the original data
    originalData.value = JSON.parse(JSON.stringify(hrKfaiaGroupItemsAdd.value));
  }
};

const closeAddMode = () => {
  isAddMode.value = false;
  originalData.value = [];
};

const handleAddSuccess = async () => {
  await hrGroupItemsStore.getGroupItemsGrid(selectedAgazaRequestGroup.value.ID);
  isAddMode.value = false;
  originalData.value = [];
};

const handleAddData = async () => {
  hrKfaiaGroupItemsAdd.value.forEach(item => {
    item.CHECKED_ITEM = item.CHECKED_ITEM ? 1 : 0;
  });

  const payload = {
    agazaGroupId: selectedAgazaRequestGroup.value.ID,
    groupItems: hrKfaiaGroupItemsAdd.value
  }
  
  try {
    await hrKfaiaItemStore.addGroupItems(payload);
    await handleAddSuccess();
    
  
  } catch (error) {
   
  }
};

const isEmpty = (obj) => {
  return Object.keys(obj).length === 0 && obj.constructor === Object;
};

// Check if data has been modified
const hasChanges = computed(() => {
  if (!isAddMode.value || originalData.value.length === 0) {
    return false;
  }

  const current = hrKfaiaGroupItemsAdd.value;
  const original = originalData.value;

  if (current.length !== original.length) {
    return true;
  }

  // Check if at least one item is checked
  const hasCheckedItems = current.some(item => item.CHECKED_ITEM === true || item.CHECKED_ITEM === 1);
  
  if (!hasCheckedItems) {
    return false; // No items checked, no valid changes
  }

  // Check for any changes in relevant fields
  let hasActualChanges = false;
  for (let i = 0; i < current.length; i++) {
    const currentItem = current[i];
    const originalItem = original[i];

    // Check for checkbox changes
    if (currentItem.CHECKED_ITEM !== originalItem.CHECKED_ITEM) {
      hasActualChanges = true;
      break;
    }

    // Check for value changes on rows that were already checked
    const wasOriginallyChecked = originalItem.CHECKED_ITEM === true || originalItem.CHECKED_ITEM === 1;
    const isCurrentlyChecked = currentItem.CHECKED_ITEM === true || currentItem.CHECKED_ITEM === 1;
    
    if (wasOriginallyChecked && isCurrentlyChecked) {
      // For already checked items, check if FULL_MARK or ORDR changed
      if (
        currentItem.FULL_MARK !== originalItem.FULL_MARK ||
        currentItem.ORDR !== originalItem.ORDR
      ) {
        hasActualChanges = true;
        break;
      }
    }
  }

  return hasActualChanges;
});

const closeDialog = () => {
  // Emit event to parent to close the dialog
  emit("closeDialog");
};
</script>

<style scoped>
/* Modern evaluation table styling */
:deep(.modern-evaluation-table) {
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}

:deep(.modern-evaluation-table .p-datatable-wrapper) {
  border-radius: 0.75rem;
}

:deep(.modern-evaluation-table .p-datatable-header) {
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  border: none;
  padding: 1.5rem;
  border-radius: 0.75rem 0.75rem 0 0;
}

:deep(.modern-evaluation-table .p-datatable-thead > tr > th) {
  background: #f1f5f9;
  color: #334155;
  font-weight: 600;
  font-size: 0.875rem;
  border: none;
  padding: 1rem 0.75rem;
  text-align: right;
  border-bottom: 2px solid #e2e8f0;
}

:deep(.modern-evaluation-table .p-datatable-tbody > tr > td) {
  border: none;
  border-bottom: 1px solid #f1f5f9;
  padding: 1rem 0.75rem;
  text-align: right;
  vertical-align: middle;
}

:deep(.modern-evaluation-table .p-datatable-tbody > tr:hover > td) {
  background-color: #f8fafc;
}

:deep(.modern-evaluation-table .p-datatable-tbody > tr.p-highlight > td) {
  background-color: #dbeafe !important;
  color: #1e40af;
}

/* Row grouping styling */
:deep(.modern-evaluation-table .p-rowgroup-header) {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  font-weight: 600;
  font-size: 0.9rem;
}

:deep(.modern-evaluation-table .p-rowgroup-header td) {
  background: transparent !important;
  color: white !important;
  border: none !important;
  padding: 1rem 1.5rem;
  font-size: 1rem;
}

/* Edit mode styling */
:deep(
    .modern-evaluation-table
      .p-datatable-tbody
      > tr.p-datatable-row-editing
      > td
  ) {
  background-color: #fef3c7 !important;
  border: 2px solid #f59e0b !important;
}

/* Button styling */
:deep(.modern-evaluation-table .p-button) {
  border-radius: 0.5rem;
  transition: all 0.2s ease;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

:deep(.modern-evaluation-table .p-button:hover) {
  transform: translateY(-1px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

/* Input styling */
:deep(.modern-evaluation-table .p-inputtext) {
  border-radius: 0.5rem;
  border: 1px solid #d1d5db;
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;
  transition: all 0.2s ease;
}

:deep(.modern-evaluation-table .p-inputtext:focus) {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* Badge styling improvements */
:deep(.modern-evaluation-table .inline-flex) {
  font-weight: 600;
  letter-spacing: 0.025em;
}

/* Add items table styling */
:deep(.add-items-table) {
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}

:deep(.add-items-table .p-datatable-wrapper) {
  border-radius: 0.75rem;
}

:deep(.add-items-table .p-datatable-thead > tr > th) {
  background: #f1f5f9;
  color: #334155;
  font-weight: 600;
  font-size: 0.875rem;
  border: none;
  padding: 1rem 0.75rem;
  text-align: right;
  border-bottom: 2px solid #e2e8f0;
}

:deep(.add-items-table .p-datatable-tbody > tr > td) {
  border: none;
  border-bottom: 1px solid #f1f5f9;
  padding: 1rem 0.75rem;
  text-align: right;
  vertical-align: middle;
}

:deep(.add-items-table .p-datatable-tbody > tr:hover > td) {
  background-color: #f8fafc;
}
</style>
