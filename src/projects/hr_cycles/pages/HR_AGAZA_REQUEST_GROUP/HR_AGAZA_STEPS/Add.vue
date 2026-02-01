<template>
  <Dialog class="w-1/3" :modal="true">
    <template #header>
      <div class="flex gap-3">
        <div>
          <h2 class="font-bold text-lg text-white">إدارة خطوات التصديق</h2>
        </div>
      </div>
    </template>

    <div class="min-h-[400px]">
      <!-- Empty State -->
      <div
        v-if="sortedsteps.length === 0"
        class="flex flex-col items-center justify-center py-16"
      >
        <div
          class="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6"
        >
          <Layers2 class="w-12 h-12 text-green-600" />
        </div>
        <h3 class="text-xl font-semibold text-slate-700 mb-3">
          لا توجد خطوات بعد
        </h3>
        <p class="text-slate-500 text-center mb-8 max-w-sm">
          ابدأ بإضافة خطوات التصديق للمجموعة. يمكنك إضافة عدة خطوات وترتيبها حسب
          الحاجة.
        </p>
        <Button
          label="إضافة أول خطوة"
          class="bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center gap-2 px-6 py-3"
          @click="
            push({
              ...initialValues,
              ORDER_ID: sortedsteps.length + 1,
            }),
              (flag = false)
          "
        >
          <template #icon>
            <Plus class="w-4 h-4" />
          </template>
        </Button>
      </div>

      <!-- Steps Form -->
      <form v-else class="w-full">
        <div class="flex flex-col  items-center" dir="rtl">
          <!-- Steps List -->
          <div
            v-for="(field, idx) in sortedsteps"
            :key="field.key"
            class="w-full bg-white mt-2 border border-slate-200 rounded-lg p-3 hover:shadow-md transition-shadow mb-3"
          >
            <!-- Header Row -->
            <div class="flex items-center gap-3 mb-3">
              <div
                class="w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              >
                {{ idx + 1 }}
              </div>
              <span class="font-medium text-slate-700 text-sm"
                >الخطوة {{ idx + 1 }}</span
              >
              <div class="flex-1"></div>
              <Button
                severity="danger"
                text
                rounded
                size="small"
                @click="Remove(idx)"
                class="h-7 w-7"
              >
                <template #icon>
                  <Trash class="w-4 h-4" />
                </template>
              </Button>
            </div>

            <!-- Form Fields Row -->
            <div class="flex flex-wrap items-start gap-3">
              <!-- Step Type -->
              <div class="flex-1 min-w-48">
                <label class="text-xs font-medium text-slate-600 mb-1 block"
                  >نوع التصديق</label
                >
                <Select
                  filter
                  show-clear
                  v-model="field.value.ID"
                  :options="
                    (agazaSteps || []).filter((x) => {
                      // Hide step type 3 (القائم بالاعمال) if catId is not 1 or 2
                      if (x.ID == 3 && router.params.catId != 1 && router.params.catId != 2) {
                        return false;
                      }
                      // Filter out step type 1 (القائد المباشر) if already used
                      if (x.ID == 1) {
                        return !sortedsteps
                          .filter((z, index) => {
                            return index != idx;
                          })
                          .some((y) => y.value.ID?.ID == 1);
                      }
                      // Filter out step type 3 (القائم بالاعمال) if already used
                      if (x.ID == 3) {
                        return !sortedsteps
                          .filter((z, index) => {
                            return index != idx;
                          })
                          .some((y) => y.value.ID?.ID == 3);
                      }
                      return true;
                    })
                  "
                  :invalid="errors[`STEPS[${idx}].ID`] ? true : false"
                  optionLabel="AGAZA_STEPS_TYPES_NAME"
                  class="w-full h-9"
                  placeholder="اختر نوع التصديق"
                />
                <small
                  v-if="errors[`STEPS[${idx}].ID`]"
                  class="text-red-500 text-xs mt-1 block"
                >
                  {{ errors[`STEPS[${idx}].ID`] }}
                </small>
              </div>

              <!-- Jobs Dropdown -->
              <div v-if="show_JOBS(field.value.ID)" class="flex-1 min-w-48">
                <label class="text-xs font-medium text-slate-600 mb-1 block"
                  >الوظيفة</label
                >
                <Select
                  show-clear
                  filter
                  @change="pushValue(field.value.JOBS, 1, field.value.ORDER_ID)"
                  v-model="field.value.JOBS"
                  :options="
                    (jobs || []).filter((x) => {
                      return !selected.jobs
                        .filter((z) => {
                          return idx != z.order_id - 1;
                        })
                        .some((z) => {
                          return z.Value?.Id == x.Id;
                        });
                    })
                  "
                  :invalid="errors[`STEPS[${idx}].JOBS`] ? true : false"
                  optionLabel="Name"
                  placeholder="اختر الوظيفة"
                  class="w-full h-9"
                />
                <small
                  v-if="errors[`STEPS[${idx}].JOBS`]"
                  class="text-red-500 text-xs mt-1 block"
                >
                  {{ errors[`STEPS[${idx}].JOBS`] }}
                </small>
              </div>

              <!-- Approval Employee (for category 4) -->
              <div v-if="router.params.catId == 4" class="flex-1 min-w-48">
                <label class="text-xs font-medium text-slate-600 mb-1 block"
                  >مسئول التصديق</label
                >
                <Select
                  show-clear
                  filter
                  v-model="field.value.WORK_CAT_APPROVAL_EMP_ID"
                  :options="
                    (workCatGroup.workCatEmps || []).filter((s) => {
                      return (
                        field.value.APPROVAL_CYCLE_CAT_ID != undefined &&
                        s.WorkCat ==
                          (field.value.APPROVAL_CYCLE_CAT_ID
                            .WORK_CYCLE_CAT_ID || '')
                      );
                    })
                  "
                  :invalid="
                    errors[`STEPS[${idx}].APPROVAL_CYCLE_CAT_ID`] ? true : false
                  "
                  optionLabel="Emp_N"
                  optionValue="EmpSerial"
                  placeholder="اختر المسئول"
                  class="w-full h-9"
                />
                <small
                  v-if="errors[`STEPS[${idx}].APPROVAL_CYCLE_CAT_ID`]"
                  class="text-red-500 text-xs mt-1 block"
                >
                  {{ errors[`STEPS[${idx}].APPROVAL_CYCLE_CAT_ID`] }}
                </small>
              </div>
            </div>
          </div>

          <!-- Add Another Step Button (when steps exist) -->
          <div
            v-if="sortedsteps.length > 0"
            class="w-full m-1 flex justify-center"
          >
            <Button
              :disabled="sortedsteps.length != 0 && flag == true"
              label="إضافة خطوة أخرى"
              outlined
              class="border-2 border-dashed border-green-300 text-green-600 hover:bg-green-50 rounded-lg transition-colors px-6 py-3"
              @click="
                push({
                  ...initialValues,
                  ORDER_ID: sortedsteps.length + 1,
                }),
                  (flag = false)
              "
            />
          </div>
        </div>
      </form>
    </div>

    <!-- Dialog Footer -->
   
    
      <div class="flex items-center justify-between ">
     
        <Button
          label="حفظ الخطوات"
          @click="ADD"
          :disabled="sortedsteps.length === 0 || !hasChanges()"
          :class="[
            'px-6 py-2',
            hasChanges() && sortedsteps.length > 0 
              ? 'bg-blue-600 hover:bg-blue-700 text-white' 
              : 'bg-gray-400 text-gray-200 cursor-not-allowed'
          ]"
          v-tooltip.top="!hasChanges() && sortedsteps.length > 0 ? 'لم يتم تغيير أي قيمة' : ''"
        />
        <Button
        label="إلغاء"
        @click="closeDialog"
        severity="secondary"

        class="px-6 py-2"
      />
      </div>
  </Dialog>
</template>

<script setup>
import { ref, watch, computed, onMounted } from "vue";
import { Form, useFieldArray, useForm } from "vee-validate";
import { useHrAgazaGroupStore } from "@/projects/hr_cycles/stores/hrAgazaGroupStore";
import { useHrWorkCatStore } from "@/projects/hr_cycles/stores/hrWorkCatStore";
import { useRoute } from "vue-router";
import * as Yup from "yup";

const router = useRoute();
const flag = ref(false);
const originalStepsData = ref([]);

const workCatGroup = useHrWorkCatStore();
const hrAgazaGroupStore = useHrAgazaGroupStore();

const Remove = async (index) => {
  remove(index);

  if (sortedsteps.value.length >= index) {
    for (let i = sortedsteps.value.length - 1; i >= index; i--) {
      fields.value[i].value.ORDER_ID = fields.value[i].value.ORDER_ID - 1;
      update(i, fields.value[i].value);
    }
  }
};

const agazaSteps = computed(() => {
  return hrAgazaGroupStore.agazaStepsTypes || [];
});

onMounted(async () => {
 
});

const jobs = computed(() => hrAgazaGroupStore.jobs || []);

const props = defineProps({
 
  isAdd: {
    type: Boolean,
    default: true,
  },
  closeDialog: {
    type: Function,
    required: true,
  },
  selectedAgazaRequestGroup: {
    type: Object,
    required: false,
  },
  selectedData: {
    type: Object,
    required: false,
  },
});

const emit = defineEmits(['showBlockingDialog']);

const schema = Yup.object().shape({
  STEPS: Yup.array()
    .of(
      Yup.object().shape({
        ID: Yup.object().required("نوع التصديق مطلوب").label(""),

        APPROVAL_CYCLE_CAT_ID: Yup.object().notRequired(),
        JOBS: Yup.object().when("ID", (ID, schema) => {
          if (ID[0] != undefined) {
            if (ID[0].ID === 2) return schema.required("");
          }
          return schema;
        }),

        AGAZA_GROUP_ID: Yup.number().notRequired(),
        AGAZA_STEPS_ID: Yup.number().notRequired(),
      })
    )
    .strict(),
});

const initialValues = ref(
  { ID: { ID: null } },
  { JOBS: null },
  { APPROVAL_CYCLE_CAT_ID: { ID: null } }
);

const { handleSubmit, resetForm, errors } = useForm({
  validationSchema: schema,
});

const { remove, push, fields, replace, update } = useFieldArray("STEPS");
const sortedsteps = computed(() => {
  return fields.value.sort((a, b) => a.value.ORDER_ID - b.value.ORDER_ID);
});



const show_JOBS = function (param) {
  if (param != null) {
    if (param.ID === 2) {
      return true;
    } else {
      return false;
    }
  } else return false;
};



const ADD = handleSubmit(async (values) => {
  try { 
    if (values.STEPS.length == 0) {
      return;
    } else {
      // Always send all steps as bulk operation
      const mappedArray = values.STEPS.map((item) => ({
        ID: item.AGAZA_STEPS_ID || null, // Include ID for existing steps, null for new ones
        AGAZA_GROUP_ID: props.selectedAgazaRequestGroup.ID,
        ORDER_ID: item.ORDER_ID || 0,
        AGAZA_STEPS_TYPES_ID: item.ID.ID,
        APPROVAL_CYCLE_CAT_ID: item.APPROVAL_CYCLE_CAT_ID
          ? item.APPROVAL_CYCLE_CAT_ID.ID
          : null,
        WORK_CAT_APPROVAL_EMP_ID: item.WORK_CAT_APPROVAL_EMP_ID,
        JOB_C: item.JOBS ? item.JOBS.Id : null,
      }));
      
      // Send all steps as bulk
      const result = await hrAgazaGroupStore.createAgazaSteps(mappedArray);
      
      // If we reach here without error, the operation was successful
      // (since createAgazaSteps would throw an error if it failed)
      replace([]);
      resetForm();
      props.closeDialog();
    }
  
  } catch (error) {
    console.error('Error saving steps:', error);
    
    // Check if the error response contains blocking records
    if (error.response && error.response.data && error.response.data.HasBlockingRecords === true) {
      // Emit blocking dialog event to parent
      emit('showBlockingDialog', {
        operationType: 'add',
        blockedEmployees: error.response.data.BlockedEmployees,
        pendingOperation: {
          type: 'addSteps',
          data: values.STEPS,
          groupId: props.selectedAgazaRequestGroup.ID
        }
      });
    }
    // Don't clear form or close dialog on error - keep the data for user to retry
  }
});



watch(
  () => props.selectedData,
  (newVal, oldVal) => {
    // Always reload when selectedData changes (including when dialog reopens)
    if (newVal) {
      replace([]);
      resetForm();
      
      // Store original data for change detection
      originalStepsData.value = [...newVal];

      let mappedArray = newVal.map((item) => ({
        AGAZA_STEPS_ID: item.ID, // Use the step ID for editing
        ORDER_ID: item.ORDER_ID || 0,
        ID: item.AGAZA_STEPS_TYPES, // This should be the step type object
        APPROVAL_CYCLE_CAT_ID: item.APPROVAL_CYCLE_CAT || undefined,
        JOBS: item.JOBS || undefined,
        WORK_CAT_APPROVAL_EMP_ID: item.WORK_CAT_APPROVAL_EMP_ID,
      }));

      mappedArray.map((item) => push(item));
    } else {
      replace([]);
      resetForm();
      originalStepsData.value = [];
    }
  },
  { immediate: true }
);

let selected = {
  groups: [],
  jobs: [],
};

const pushValue = (value, id, ORDER_ID) => {
  let newValue = {
    Value: value,
    order_id: ORDER_ID,
  };
  id == 0 ? selected.groups.push(newValue) : selected.jobs.push(newValue);
};

const hasChanges = () => {
  // If no original steps, enable save when there are current steps
  if (originalStepsData.value.length === 0) {
    return sortedsteps.value.length > 0;
  }
  
  const currentSteps = sortedsteps.value;
  const originalSteps = originalStepsData.value;
  
  // Check if number of steps changed
  if (currentSteps.length !== originalSteps.length) {
    return true;
  }
  
  // Check each step for changes
  for (let i = 0; i < currentSteps.length; i++) {
    const current = currentSteps[i].value;
    const original = originalSteps[i];
    
    // Check step type change
    const currentStepTypeId = current.ID?.ID;
    const originalStepTypeId = original.AGAZA_STEPS_TYPES?.ID;
    if (currentStepTypeId !== originalStepTypeId) {
      return true;
    }
    
    // Check order change
    if (current.ORDER_ID !== original.ORDER_ID) {
      return true;
    }
    
    // Check job change (for step type 2)
    if (currentStepTypeId === 2) {
      const currentJobId = current.JOBS?.Id;
      const originalJobId = original.JOBS?.Id;
      if (currentJobId !== originalJobId) {
        return true;
      }
    }
    
    // Check approval cycle category change (for step type 4)
    if (currentStepTypeId === 4) {
      const currentCatId = current.APPROVAL_CYCLE_CAT_ID?.ID;
      const originalCatId = original.APPROVAL_CYCLE_CAT?.ID;
      if (currentCatId !== originalCatId) {
        return true;
      }
    }
    
    // Check work cat approval employee change (for category 4)
    if (router.params.catId == 4) {
      if (current.WORK_CAT_APPROVAL_EMP_ID !== original.WORK_CAT_APPROVAL_EMP_ID) {
        return true;
      }
    }
  }
  
  return false;
};
</script>

<style scoped>
:deep(.p-inputtext) {
  width: 100%;
}
:deep(.p-dialog) {
  width: 88rem;
  max-height: 90vh;
}
:deep(.p-dialog-content) {
  padding: 0;
}
:deep(.p-dialog-header) {
  padding: 1.5rem 1.5rem 0 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}
:deep(.p-dialog-footer) {
  padding: 0 1.5rem 1.5rem 1.5rem;
}
</style>
