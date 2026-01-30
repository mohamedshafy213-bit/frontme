<template>
  <Dialog
    :visible="visible"
    @update:visible="$emit('update:visible', $event)"
    append-to="div>div"
    :breakpoints="{ '960px': '96vw', '640px': '120vw' }"
    :style="{ width: '30vw' }"
    style="max-width: none !important"
    :modal="true"
    :showHeader="false"
    :contentStyle="{ padding: '0' }"
    class="modern-add-dialog"
  >
    <!-- Custom Blue Header -->
    <div class="bg-blue-600 text-white px-6 py-4 flex items-center justify-between rounded-t-lg">
      <h3 class="text-lg font-bold m-0">
        {{ isAdd ? 'اضافة مجموعة تصديق' : 'تعديل مجموعة تصديق' }}
      </h3>
      <button 
        @click="handleCancelClick" 
        class="text-white hover:text-blue-200 transition-colors bg-transparent border-none cursor-pointer"
      >
        <i class="pi pi-times text-lg"></i>
      </button>
    </div>

    <div class="flex flex-col gap-3 p-6 w-full">
      <div class="flex flex-col gap-1">
        <label
          for="AGAZA_GROUP_NAME"
          class="font-semibold"
          style="font-size: 1.2rem; font-weight: bold"
          >اسم {{ pageName }}</label
        >
        <InputText
          id="AGAZA_GROUP_NAME"
          v-model="AGAZA_GROUP_NAME"
          class="form-input mt-1 block w-full"
          :invalid="errors.AGAZA_GROUP_NAME"
        />
        <ErrorHandelerMassage :message="errors.AGAZA_GROUP_NAME" />
      </div>
      <div class="flex flex-col gap-1">
        <label
          for="IS_DEFUALT"
          class="font-bold"
          style="font-size: 1.2rem; font-weight: bold"
          >مجموعة التصديق</label
        >
        <Select
          v-model="WorkCycleCat"
          :options="categories"
          filter
          optionLabel="WORK_CYCLE_CAT_NAME"
          optionValue="ID"
          placeholder="اختار مسؤل"
          class="w-full"
          :invalid="errors.WorkCycleCat"
          :disabled="IS_DEFUALT"
          :loading="isLoadingCategories"
        />
        <ErrorHandelerMassage :message="errors.WorkCycleCat" />
      </div>
    </div>
    <div class="flex justify-between items-start gap-4 px-6 pb-4">
      <!-- Default Section -->
      <div class="flex-1 space-y-2">
        <div class="flex gap-2 items-center text-lg font-bold">
          <label for="IS_DEFUALT" class="font-semibold">اساسي</label>
          <Checkbox v-model="IS_DEFUALT" class="scale-125" binary :value="false" />
        </div>
        <ErrorHandelerMassage 
          v-if="errors.IS_DEFUALT" 
          :message="errors.IS_DEFUALT" 
          class="text-sm text-red-500 mt-1 leading-tight" 
        />
      </div>

      <!-- Active Section -->
      <div class="flex-1 space-y-2">
        <div class="flex gap-2 items-center text-lg font-bold">
          <label 
            for="ACTIV_F" 
            class="font-semibold" 
            :class="{ 'text-gray-500': IS_DEFUALT || hasActiveGroupConflict }"
          >
            مفعل
          </label>
          <Checkbox 
            v-model="ACTIV_F" 
            class="scale-125" 
            binary 
            :value="false" 
            :disabled="IS_DEFUALT || hasActiveGroupConflict"
          />
          <span v-if="IS_DEFUALT" class="text-xs text-gray-500">(مفعل تلقائياً)</span>
          <span v-else-if="hasActiveGroupConflict" class="text-xs text-red-500">
            (المجموعة مفعلة)
          </span>
        </div>
        <ErrorHandelerMassage 
          v-if="errors.ACTIV_F" 
          :message="errors.ACTIV_F" 
          class="text-sm text-red-500 mt-1 leading-tight whitespace-nowrap" 
        />
      </div>
    </div>

    <div class="flex justify-between items-center px-6 pb-6">
      <Button
        label="حفظ"
        @click="saveData"
        class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
      />
      <Button
        label="الغاء"
        severity="secondary"
        @click="handleCancelClick"
      />
    </div>
    <Dialog
      v-model:visible="deleteDialogVisible"
      append-to="body"
      header="تحذير"
      modal
      :style="{ width: '28rem' }"
      :contentStyle="{ padding: '0' }"
      :headerStyle="{
        padding: '1rem 1.5rem',
        borderBottom: '1px solid #f1f5f9',
        backgroundColor: '#fef2f2',
      }"
      class="modern-dialog"
    >
      <!-- Custom Header Icon -->
      <template #header>
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center"
          >
            <i class="pi pi-exclamation-triangle text-red-600 text-lg"></i>
          </div>
          <div>
            <h3 class="text-white m-0">تغيير المجموعة الأساسية</h3>
          </div>
        </div>
      </template>

      <!-- Dialog Content -->
      <div class="p-6" style="direction: rtl">
        <div class="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
          <div class="flex items-start gap-3">
            <div
              class="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1"
            >
              <i class="pi pi-info-circle text-amber-600 text-sm"></i>
            </div>
            <div class="text-slate-700 leading-relaxed">
              <p class="mb-2 font-medium">المجموعة الأساسية الحالية:</p>
              <div class="bg-white border border-slate-200 rounded-md p-2 mb-3">
                <span class="font-bold text-blue-700">{{
                  props.selectedDefualt[0] == null
                    ? "لا يوجد"
                    : props.selectedDefualt[0].AGAZA_GROUP_NAME
                }}</span>
              </div>
              <p class="mb-2 font-medium">هل تريد تغييرها إلى:</p>
              <div class="bg-white border border-slate-200 rounded-md p-2">
                <span class="font-bold text-green-700">{{
                  AGAZA_GROUP_NAME
                }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex justify-between gap-3">
          <Button type="button" label="تأكيد التغيير" @click="onConfirmAdd()" />
          <Button
            type="button"
            label="إلغاء"
            severity="secondary"
            outlined
            @click="deleteDialogVisible = false"
          />
        </div>
      </div>
    </Dialog>
  </Dialog>
</template>

<script setup>
import { watch, ref, onMounted, computed, nextTick } from "vue";
import { useForm } from "vee-validate";
import * as yup from "yup";
import { useHrAgazaGroupStore } from "@/projects/hr_cycles/stores/hrAgazaGroupStore";
import { useHrWorkCatStore } from "@/projects/hr_cycles/stores/hrWorkCatStore.js";
import ErrorHandelerMassage from "@/components/ErrorHandelerMassage.vue";
// Select is auto-imported from src/volt

const initializeDialog = async () => {
  // Ensure categories are loaded
  if (!categories.value || categories.value.length === 0) {
    await hrWorkCatStore.getCategories();
  }

  // If editing and we have data, populate form
  if (!props.isAdd && props.selectedData) {
    await nextTick();
    populateFormData(props.selectedData, categories.value);
  }
};
const pageName = ref();

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  closeAddDialog: {
    type: Function,
    required: true,
  },
  isAdd: {
    type: Boolean,
    required: true,
  },
  selectedData: {
    type: Object,
    required: false,
  },
  selectedDefualt: {
    type: Object,
    required: false,
  },
  catId: {
    type: Number,
  },
});

const emit = defineEmits(['showBlockingDialog', 'update:visible']);

const hrAgazaGroupStore = useHrAgazaGroupStore();
const hrWorkCatStore = useHrWorkCatStore();

// Watch for dialog visibility to load categories
watch(() => props.visible, async (newVisible) => {
  if (newVisible) {
    // Load categories when dialog opens
    await hrWorkCatStore.getCategories();
    
    // Set page name based on catId
    switch (props.catId) {
      case 1:
        pageName.value = "الأجازات";
        break;
      case 2:
        pageName.value = "المأموريات";
        break;
      case 3:
        pageName.value = "العيادات";
        break;
      default:
        break;
    }
  }
}, { immediate: true });

onMounted(async () => {
  // Initial load
  if (props.visible) {
    await hrWorkCatStore.getCategories();
  }

  switch (props.catId) {
    case 1:
      pageName.value = "الأجازات";
      break;
    case 2:
      pageName.value = "المأموريات";
      break;
    case 3:
      pageName.value = "العيادات";
      break;
    default:
      break;
  }
});
defineExpose({
  initializeDialog,
});
const categories = computed(() => hrWorkCatStore.catagories || []);
const isLoadingCategories = computed(() => hrWorkCatStore.loading);
const isRequestGroupHasDefualt = computed(
  () => hrAgazaGroupStore.isRequestGroupHasDefualt
);

const schema = yup.object({
  AGAZA_GROUP_NAME: yup.string().required("الاسم مطلوب"),
  WorkCycleCat: yup.number().nullable(),
  IS_DEFUALT: yup.boolean().default(false),
  ACTIV_F: yup.boolean().default(false),
});

const {
  defineField,
  handleSubmit,
  resetForm,
  errors,
  setValues,
  setFieldValue,
  setFieldError,
} = useForm({
  validationSchema: schema,
});

const [AGAZA_GROUP_NAME] = defineField("AGAZA_GROUP_NAME");
const [IS_DEFUALT] = defineField("IS_DEFUALT");
const [ACTIV_F] = defineField("ACTIV_F");
const [WorkCycleCat] = defineField("WorkCycleCat");

// Computed property to check if there's a conflict with existing active group
const hasActiveGroupConflict = computed(() => {
  if (!WorkCycleCat.value) return false;
  
  const existingActiveGroup = hrAgazaGroupStore.agazaRequestGruops?.listOfObjects?.find(group => 
    group.REQUEST_CYCLE_CAT_ID === WorkCycleCat.value && 
    group.ACTIV_F === true && 
    (props.isAdd || group.ID !== props.selectedData?.ID)
  );
  
  return !!existingActiveGroup;
});

// Computed property to get the conflicting group name
const conflictingGroupName = computed(() => {
  if (!WorkCycleCat.value) return '';
  
  const existingActiveGroup = hrAgazaGroupStore.agazaRequestGruops?.listOfObjects?.find(group => 
    group.REQUEST_CYCLE_CAT_ID === WorkCycleCat.value && 
    group.ACTIV_F === true && 
    (props.isAdd || group.ID !== props.selectedData?.ID)
  );
  
  return existingActiveGroup?.AGAZA_GROUP_NAME || '';
});

// Watch for changes in IS_DEFUALT and clear WorkCycleCat when it becomes true
watch(IS_DEFUALT, (newValue) => {
  if (newValue) {
    setFieldValue("WorkCycleCat", null);
    setFieldValue("ACTIV_F", true); // Automatically set active to true when default is checked
  }
});

// Watch for changes in WorkCycleCat to check for conflicts
watch(WorkCycleCat, (newValue) => {
  if (newValue && hasActiveGroupConflict.value && !IS_DEFUALT.value) {
    setFieldValue("ACTIV_F", false);
    setFieldError("ACTIV_F", `لا يمكن تفعيل هذه المجموعة. المجموعة "${conflictingGroupName.value}" مفعلة بالفعل لنفس مجموعة العمل`);
  } else if (newValue && !hasActiveGroupConflict.value) {
    // Clear any existing error when conflict is resolved
    setFieldError("ACTIV_F", null);
  }
});

// Handle cancel button click
const handleCancelClick = () => {
  resetForm();
  props.closeAddDialog();
};

const saveData = handleSubmit(async (values) => {
  try {
    await hrAgazaGroupStore.isAgazaRequestGroupHasDefualt();
  } catch (error) {}

  if (!values.IS_DEFUALT && !isRequestGroupHasDefualt.value) {
    return;
  } else if (
    (props.isAdd && isRequestGroupHasDefualt.value && values.IS_DEFUALT) ||
    (!props.isAdd &&
      isRequestGroupHasDefualt.value &&
      values.IS_DEFUALT &&
      props.selectedDefualt[0].ID != values.ID)
  ) {
    deleteDialogVisible.value = true;
    return;
  } else {
    await onValidSubmit(values);
  }
});

const onConfirmAdd = handleSubmit(async (values) => {
  await onValidSubmit(values);
});

const onValidSubmit = async (values) => {
  try {
    const formData = new FormData();
    formData.append("AGAZA_GROUP_NAME", values.AGAZA_GROUP_NAME);
    formData.append("IS_DEFUALT", values.IS_DEFUALT ? true : false);
    formData.append("ACTIV_F", values.ACTIV_F ? true : false);
    if (values.WorkCycleCat) {
      formData.append("REQUEST_CYCLE_CAT_ID", values.WorkCycleCat);
    }
    formData.append("CATEGORY_ID", props.catId);

    if (props.isAdd) {
      await hrAgazaGroupStore.createAgazaRequestGroup(formData);
    } else {
      formData.append("ID", values.ID);
      await hrAgazaGroupStore.updateAgazaRequestGroup(values.ID, formData);
    }

    deleteDialogVisible.value = false;
    resetForm();
    props.closeAddDialog();
  } catch (error) {
  
    // Check if the error response contains blocking records
    if (error.response && error.response.data && error.response.data.HasBlockingRecords === true) {
      
      try {
        // Emit blocking dialog event to parent
        emit('showBlockingDialog', {
          operationType: props.isAdd ? 'add' : 'update',
          blockedEmployees: error.response.data.BlockedEmployees,
          pendingOperation: {
            type: props.isAdd ? 'addGroup' : 'updateGroup',
            data: values
          }
        });
      } catch (emitError) {
      }
    } else {
      deleteDialogVisible.value = false;
      resetForm();
      props.closeAddDialog();
    }
  }
};

watch(
  [() => props.selectedData, () => categories.value],
  ([newSelectedData, newCategories]) => {
    if (!props.isAdd && newSelectedData && newCategories?.length > 0) {
      populateFormData(newSelectedData, newCategories);
    } else if (props.isAdd) {
      resetForm();
    }
  },
  { immediate: true }
);
const populateFormData = (selectedData, categories) => {
  let selectedCategory = null;

  if (selectedData.REQUEST_CYCLE_CAT_ID && categories.length > 0) {
    selectedCategory = categories.find(
      (cat) =>
        cat.WORK_CYCLE_CAT_ID === selectedData.REQUEST_CYCLE_CAT_ID ||
        cat.ID === selectedData.REQUEST_CYCLE_CAT_ID
    );
  }

  const isDefault = selectedData.IS_DEFUALT === 1 || selectedData.IS_DEFUALT === true;
  const isActive = selectedData.ACTIV_F === 1 || selectedData.ACTIV_F === true;

  setValues({
    ID: selectedData.ID,
    AGAZA_GROUP_NAME: selectedData.AGAZA_GROUP_NAME || "",
    IS_DEFUALT: isDefault,
    ACTIV_F: isDefault ? true : isActive, // If default is true, force active to true
    WorkCycleCat: selectedCategory ? selectedCategory.ID : null,
  });
};

const deleteDialogVisible = ref(false);
</script>

<style scoped>
/* Custom dialog styling for blue header */
:deep(.modern-add-dialog .p-dialog-content) {
  padding: 0 !important;
  border-radius: 0.5rem;
  overflow: hidden;
}

:deep(.modern-add-dialog) {
  border-radius: 0.5rem;
  overflow: hidden;
}
</style>