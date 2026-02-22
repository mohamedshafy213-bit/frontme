<template>
  <Dialog
    v-model:visible="dialogVisible"
    :header="'تفاصيل العقوبات'"
    :modal="true"
    @hide="handleClose"
    style="width: 60rem; max-width: 90vw; max-height: 90vh"
  >
    <!-- Scrollable content container -->
    <div class="flex flex-col h-full max-h-[75vh] overflow-hidden">
      <!-- Fixed header section -->
      <div class="p-3 border-b border-gray-200">
        <div v-if="record" class="mb-2 flex justify-between items-center">
          <div>
            <h3 class="text-base font-bold mb-1">{{ record.empName }}</h3>
            <p class="text-gray-600 text-base">{{ record.crimeName }}</p>
            <p class="text-blue-600 text-base font-medium">
              الحالة: {{ record.status }}
            </p>
          </div>
          <div class="flex justify-end items-center">
            <Button
              label="إضافة عقوبة جديدة"
              @click="handleAddNew"
              v-if="canAddNew"
              class="p-button-success p-button-sm"
            >
                <template #icon>
                    <Plus class="w-4 h-4" />
                </template>
            </Button>
          </div>
        </div>
      </div>

      <!-- Scrollable punishments list -->
      <div
        class="flex-1 overflow-y-auto p-3"
        style="max-height: calc(75vh - 140px)"
      >
        <div v-if="punishmentsList.length > 0" class="flex flex-col gap-2">
          <div
            v-for="(punishment, index) in punishmentsList"
            :key="punishment.id || `new-${index}`"
            class="border rounded-md flex-shrink-0"
            :class="{
              'border-blue-300': editingIndex === index,
              'border-gray-200': editingIndex !== index && !punishment.isExpired,
              'border-red-400 bg-red-50': punishment.isExpired,
            }"
          >
            <!-- Punishment Header -->
            <div
              class="flex justify-between items-center p-3 border-b"
              :class="punishment.isExpired 
                ? 'bg-gradient-to-r from-red-50 to-red-100 border-red-200' 
                : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200'"
            >
              <div class="flex items-center gap-3">
                <!-- Status Dot -->
                <div 
                  class="w-3 h-3 rounded-full flex-shrink-0"
                  :class="punishment.isExpired 
                    ? 'bg-red-500' 
                    : 'bg-blue-500'"
                ></div>
                <div>
                  <h4 class="text-base font-semibold text-gray-800">
                    {{ getActionName(punishment) || "عقوبة جديدة" }}
                  </h4>
                  <div class="flex items-center gap-2">
                    <p class="text-xs text-gray-600">
                      العقوبة رقم {{ index + 1 }}
                    </p>
                    <span v-if="punishment.days !== null && punishment.days !== undefined && punishment.days > 0" class="text-xs font-semibold text-blue-600">
                      • {{ punishment.days }} يوم
                    </span>
                  </div>
                </div>

                <!-- Show History Button and Expiration Date -->
                <div class="flex items-center gap-3">
                  <Button
                    v-if="showHistoryButton(punishment)"
                    :label="
                      punishment.showHistory ? 'إخفاء السير' : 'عرض السير'
                    "
                    @click="toggleHistory(punishment.id, index)"
                    class="p-button-info p-button-sm"
                    :class="{ 'p-button-outlined': !punishment.showHistory }"
                    size="small"
                  >
                    <template #icon>
                      <Eye v-if="punishment.showHistory" class="w-4 h-4" />
                      <Clock v-else class="w-4 h-4" />
                    </template>
                  </Button>
                  <!-- Expiry date display -->
                  <div
                    v-if="getExpirationDate(punishment) || punishment.isExpired"
                    class="flex items-center gap-2"
                  >
                    <div
                      class="w-6 h-6 rounded-full flex items-center justify-center"
                      :class="
                        punishment.isExpired ? 'bg-red-100' : 'bg-orange-100'
                      "
                    >
                      <X v-if="punishment.isExpired" class="w-3 h-3 text-red-600" />
                      <Calendar v-else class="w-3 h-3 text-orange-600" />
                    </div>
                    <span
                      class="text-sm font-semibold"
                      :class="
                        punishment.isExpired
                          ? 'text-red-700'
                          : 'text-orange-700'
                      "
                    >
                      {{
                        punishment.isExpired
                          ? `منتهية الصلاحية ${getExpirationDate(punishment)}`
                          : `ينتهي في: ${getExpirationDate(punishment)}`
                      }}
                    </span>
                  </div>
                </div>
              </div>
              <div class="flex gap-2">
                <template v-if="editingIndex === index && canEdit">
                  <Button
                    @click="handleSave(index)"
                    class="p-button-success p-button-sm"
                    :loading="saving"
                    :disabled="isSaveDisabled(index)"
                    v-tooltip="isSaveDisabled(index) ? 'لا يمكن الحفظ - الدرجة غير كافية' : 'حفظ التغييرات'"
                  >
                    <template #icon>
                      <CheckCircle class="w-4 h-4" />
                    </template>
                  </Button>
                  <Button
                    severity="secondary"
                    @click="handleCancel(index)"
                    class="p-button-secondary p-button-sm"
                    v-tooltip="'إلغاء التعديل'"
                  >
                    <template #icon>
                      <X class="w-4 h-4" />
                    </template>
                  </Button>
                </template>
                <template v-else-if="canEdit && !punishment.isExpired">
                  <Button
                    outlined
                    @click="handleEdit(index)"
                    class="p-button-warning p-button-sm"
                    :disabled="isEditing"
                    v-tooltip="'تعديل العقوبة'"
                    v-if="record.status != 'مرفوع'"
                  >
                    <template #icon>
                      <Pencil class="w-4 h-4" />
                    </template>
                  </Button>
                  <Button
                    outlined
                    severity="danger"
                    v-if="record.status != 'مرفوع'"
                    @click="handleDelete(index)"
                    class="p-button-danger p-button-sm"
                    :disabled="isEditing"
                    v-tooltip="'حذف العقوبة'"
                  >
                    <template #icon>
                      <Trash class="w-4 h-4" />
                    </template>
                  </Button>
                </template>
              </div>
            </div>

            <!-- Current Punishment Form -->
            <div
              v-if="shouldShowTimeInputs(punishment) || (editingIndex === index && canEdit)"
              class="p-4"
              :class="{ 
                'bg-blue-50': editingIndex === index && !punishment.isExpired,
                'bg-red-50': punishment.isExpired,
                'bg-white': editingIndex !== index && !punishment.isExpired
              }"
            >
              <!-- Show time inputs only when hasValue=true -->
              <div v-if="shouldShowTimeInputs(punishment)" class="grid grid-cols-2 gap-x-6 gap-y-4">
                <!-- نوع العقوبة - Only show when editing -->
                <div v-if="editingIndex === index && canEdit" class="flex gap-3 items-center col-span-2">
                  <label class="font-semibold text-gray-700 text-sm whitespace-nowrap">نوع العقوبة:</label>
                  <div class="flex-1">
                    <Select
                      v-model="punishment.actionCodeId"
                      :options="availablePunishmentTypes"
                      optionLabel="name"
                      optionValue="id"
                      placeholder="اختر نوع العقوبة"
                      class="w-full p-inputtext-sm"
                    />
                  </div>
                </div>
                  <!-- الأيام -->
                  <div class="flex gap-7 items-center">
                    <label class="font-semibold text-gray-700 text-sm whitespace-nowrap">الأيام:</label>
                    <div v-if="editingIndex === index && canEdit" class="flex-1">
                      <InputNumber
                        v-model="punishment.days"
                        :min="0"
                        :max="365"
                        :useGrouping="false"
                        style="height: 32px"
                        class="p-inputtext-sm w-full"
                        placeholder="0"
                      />
                    </div>
                    <span
                      v-else
                      class="text-sm p-2 bg-gray-50 rounded border flex-1 flex items-center justify-center font-bold text-blue-600"
                    >
                      {{ punishment.days || 0 }}
                    </span>
                  </div>

                  <!-- الساعات -->
                  <div class="flex gap-3 items-center">
                    <label class="font-semibold text-gray-700 text-sm whitespace-nowrap">الساعات:</label>
                    <div v-if="editingIndex === index && canEdit" class="flex-1">
                      <InputNumber
                        v-model="punishment.hours"
                        :min="0"
                        :max="23"
                        :useGrouping="false"
                        class="p-inputtext-sm w-full"
                        style="height: 32px"
                        placeholder="0"
                      />
                    </div>
                    <span
                      v-else
                      class="text-sm p-2 bg-gray-50 rounded border flex-1 flex items-center justify-center font-bold text-blue-600"
                    >
                      {{ punishment.hours || 0 }}
                    </span>
                  </div>

                  <!-- الدقائق -->
                  <div class="flex gap-3 items-center">
                    <label class="font-semibold text-gray-700 text-sm whitespace-nowrap">الدقائق:</label>
                    <div v-if="editingIndex === index && canEdit" class="flex-1">
                      <InputNumber
                        v-model="punishment.mins"
                        :min="0"
                        :max="59"
                        :useGrouping="false"
                        class="p-inputtext-sm w-full"
                        style="height: 32px"
                        placeholder="0"
                      />
                    </div>
                    <span
                      v-else
                      class="text-sm p-2 bg-gray-50 rounded border flex-1 flex items-center justify-center font-bold text-blue-600"
                    >
                      {{ punishment.mins || 0 }}
                    </span>
                  </div>
                  <!-- Current degree & validation when adding punishment with course deduction (hasValue type) -->
                  <div
                    v-if="editingIndex === index && punishment.isNew && punishmentHasDegreeDeduction(punishment)"
                    class="col-span-2 mt-3 p-3 rounded-lg border"
                    :class="
                      currentCourseDegree != null && getPunishmentDeduction(punishment) <= currentCourseDegree
                        ? 'bg-green-50 border-green-200'
                        : 'bg-amber-50 border-amber-200'
                    "
                  >
                    <div v-if="isLoadingCurrentDegree" class="text-sm text-gray-600">
                      جاري جلب الدرجة الحالية...
                    </div>
                    <div v-else-if="currentCourseDegree != null" class="text-sm">
                      <span class="font-semibold">الدرجة الحالية في المادة:</span>
                      {{ currentCourseDegree }}
                      <span class="mx-2">|</span>
                      <span class="font-semibold">الخصم:</span>
                      {{ getPunishmentDeduction(punishment) }}
                      <span
                        v-if="getPunishmentDeduction(punishment) > currentCourseDegree"
                        class="block mt-2 text-red-600 font-semibold"
                      >
                        لا يمكن إضافة العقوبة - الدرجة الحالية أقل من الخصم المطلوب
                      </span>
                      <span
                        v-else
                        class="block mt-2 text-green-700 font-medium"
                      >
                        يمكن إضافة العقوبة (الدرجة المتبقية: {{ currentCourseDegree - getPunishmentDeduction(punishment) }})
                      </span>
                    </div>
                    <div v-else class="text-sm text-red-600 font-semibold">
                      لا توجد درجة حالية في المادة - لا يمكن إضافة العقوبة
                    </div>
                  </div>
              </div>

              <!-- Show when no time inputs are needed OR when adding new punishment -->
              <div v-else-if="editingIndex === index && canEdit" class="p-4">
                <div class="grid grid-cols-2 gap-x-6 gap-y-4">
                  <!-- نوع العقوبة -->
                  <div class="flex gap-3 items-center col-span-2">
                    <label class="font-semibold text-gray-700 text-sm whitespace-nowrap">نوع العقوبة:</label>
                    <div class="flex-1">
                      <Select
                        v-model="punishment.actionCodeId"
                        :options="availablePunishmentTypes"
                        optionLabel="name"
                        optionValue="id"
                        :placeholder="availablePunishmentTypes.length === 0 ? 'لا يوجد نوع عقوبات' : 'اختر نوع العقوبة'"
                        class="w-full p-inputtext-sm"
                        :disabled="availablePunishmentTypes.length === 0"
                      />
                    </div>
                  </div>
                  
                  <!-- الأيام - Always show when adding new punishment or editing -->
                  <div class="flex gap-7 items-center">
                    <label class="font-semibold text-gray-700 text-sm whitespace-nowrap">الأيام:</label>
                    <div class="flex-1">
                      <InputNumber
                        v-model="punishment.days"
                        :min="0"
                        :max="365"
                        :useGrouping="false"
                        style="height: 32px"
                        class="p-inputtext-sm w-full"
                        placeholder="0"
                      />
                    </div>
                  </div>
                  <!-- Current degree & validation when adding punishment with course deduction -->
                  <div
                    v-if="punishment.isNew && punishmentHasDegreeDeduction(punishment)"
                    class="col-span-2 mt-3 p-3 rounded-lg border"
                    :class="
                      currentCourseDegree != null && getPunishmentDeduction(punishment) <= currentCourseDegree
                        ? 'bg-green-50 border-green-200'
                        : 'bg-amber-50 border-amber-200'
                    "
                  >
                    <div v-if="isLoadingCurrentDegree" class="text-sm text-gray-600">
                      جاري جلب الدرجة الحالية...
                    </div>
                    <div v-else-if="currentCourseDegree != null" class="text-sm">
                      <span class="font-semibold">الدرجة الحالية في المادة:</span>
                      {{ currentCourseDegree }}
                      <span class="mx-2">|</span>
                      <span class="font-semibold">الخصم:</span>
                      {{ getPunishmentDeduction(punishment) }}
                      <span
                        v-if="getPunishmentDeduction(punishment) > currentCourseDegree"
                        class="block mt-2 text-red-600 font-semibold"
                      >
                        لا يمكن إضافة العقوبة - الدرجة الحالية أقل من الخصم المطلوب
                      </span>
                      <span
                        v-else
                        class="block mt-2 text-green-700 font-medium"
                      >
                        يمكن إضافة العقوبة (الدرجة المتبقية: {{ currentCourseDegree - getPunishmentDeduction(punishment) }})
                      </span>
                    </div>
                    <div v-else class="text-sm text-red-600 font-semibold">
                      لا توجد درجة حالية في المادة - لا يمكن إضافة العقوبة
                    </div>
                  </div>
                </div>
              </div>

              <!-- Show days when not editing and shouldShowTimeInputs is false -->
              <div v-else-if="!shouldShowTimeInputs(punishment) && editingIndex !== index" class="p-4">
                <div class="grid grid-cols-2 gap-x-6 gap-y-4">
                  <!-- الأيام -->
                  <div class="flex gap-7 items-center">
                    <label class="font-semibold text-gray-700 text-sm whitespace-nowrap">الأيام:</label>
                    <span
                      class="text-sm p-2 bg-gray-50 rounded border flex-1 flex items-center justify-center font-bold text-blue-600"
                    >
                      {{ punishment.days || 0 }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- History Section -->
            <div
              v-if="punishment.showHistory && filteredHistory(punishment).length > 0"
              class="border-t bg-gradient-to-r from-orange-50 to-amber-50"
            >
              <div class="p-3">
                <h5 class="text-sm font-bold mb-3 text-orange-800 flex items-center gap-2">
                  <Clock class="w-4 h-4" />
                  السير السابق ({{ filteredHistory(punishment).length }} إصدار)
                </h5>
                <div class="space-y-2">
                  <div
                    v-for="(historyItem, hIndex) in filteredHistory(punishment)"
                    :key="hIndex"
                    class="bg-white border border-orange-200 rounded-lg p-3 shadow-sm"
                  >
                    <div class="flex justify-between items-center">
                      <div class="flex items-center gap-4">
                        <span class="font-semibold text-orange-700 text-sm">
                          إصدار {{ filteredHistory(punishment).length - hIndex }}
                        </span>
                        <div class="flex items-center gap-2">
                          <span class="text-xs font-semibold text-gray-600">النوع:</span>
                          <span class="text-sm text-gray-800 font-medium">{{ getActionName(historyItem) || "-" }}</span>
                        </div>
                        <div class="flex items-center gap-2">
                          <span class="text-xs font-semibold text-gray-600">الأيام:</span>
                          <span class="text-sm text-gray-800 font-bold">{{ historyItem.days || 0 }}</span>
                        </div>
                        <div class="flex items-center gap-2">
                          <span class="text-xs font-semibold text-gray-600">الساعات:</span>
                          <span class="text-sm text-gray-800 font-bold">{{ historyItem.hours || 0 }}</span>
                        </div>
                        <div class="flex items-center gap-2">
                          <span class="text-xs font-semibold text-gray-600">الدقائق:</span>
                          <span class="text-sm text-gray-800 font-bold">{{ historyItem.mins || 0 }}</span>
                        </div>
                      </div>
                      <span class="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
                        {{ formatDate(historyItem.punishDataDetailDate) }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- No History Message -->
            <div
              v-else-if="punishment.showHistory && filteredHistory(punishment).length === 0"
              class="border-t bg-gray-50 p-2"
            >
              <p class="text-base text-gray-600 text-center flex items-center justify-center gap-2">
                <AlertCircle class="w-4 h-4" />
                لا يوجد سير سابق لهذه العقوبة
              </p>
            </div>
          </div>
        </div>

        <!-- No Records State -->
        <div v-else class="text-center py-6">
          <div class="mb-3">
            <AlertCircle class="w-12 h-12 text-gray-400 mb-3" />
            <p class="text-gray-600">لا توجد عقوبات مسجلة</p>
          </div>
        </div>
      </div>

      <!-- Fixed footer -->
      <div class="flex-shrink-0 p-2 border-t border-gray-200 flex justify-end">
        <Button
          label="إغلاق"
          severity="secondary"
          @click="handleClose"
          class="p-button-secondary p-button-sm"
        >
            <template #icon>
                <X class="w-4 h-4" />
            </template>
        </Button>
      </div>
    </div>
  </Dialog>

  <!-- Delete Confirmation Dialog -->
  <DeleteDialog
    v-model="deleteDialogVisible"
    v-if="deleteDialogVisible"
    @confirm="confirmDelete"
    :itemName="deleteText"
    :itemType="'العقوبة'"
  />
</template>

<script setup>
import { computed, watch, ref, onMounted } from "vue";
import { usePunishmentStore } from "../../stores/punishmentStore";
import DeleteDialog from "@/components/DeleteDialog.vue";

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  record: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(["update:visible", "close", "refresh-data"]);

const punishmentStore = usePunishmentStore();

const dialogVisible = ref(props.visible);
const deleteDialogVisible = ref(false);
const deleteText = ref("");
const deleteIndex = ref(-1);

// Editing state
const editingIndex = ref(-1);
const originalData = ref({});
const saving = ref(false);

// Current course degree (for validation when adding punishment)
const currentCourseDegree = ref(null);
const isLoadingCurrentDegree = ref(false);

// Punishments data
const punishmentsList = ref([]);

// Options for dropdowns
const punishmentTypes = computed(() => punishmentStore.getPunishmentTypesData);

// Filtered punishment types to prevent duplicates
const availablePunishmentTypes = computed(() => {
  if (!punishmentTypes.value || punishmentTypes.value.length === 0) return [];

  const usedActionCodeIds = punishmentsList.value
    .filter((p, index) => p.actionCodeId && !p.isNew && index !== editingIndex.value)
    .map((p) => p.actionCodeId);

  return punishmentTypes.value.filter(
    (type) => !usedActionCodeIds.includes(type.id)
  );
});

// Computed properties
const isEditing = computed(() => editingIndex.value !== -1);

// Check if user can add new punishments
const canAddNew = computed(() => {
  if (!props.record) return false;
  const status = props.record.status;
  return status === "نشط" || status === "معدل";
});

// Determine if user can edit
const canEdit = computed(() => {
  if (!props.record) return false;
  const status = props.record.status;
  return status === "نشط" || status === "معدل";
});

// Check if history button should be shown
const showHistoryButton = (punishment) => {
  if (!props.record) return false;
  const status = props.record.status;
  
  const punishmentType = punishmentTypes.value.find(
    (type) => type.id === punishment.actionCodeId
  );
  
  if (!punishmentType || !punishmentType.hasValue) return false;
  
  return (status === "معدل" || status === "مرفوع") && !punishment.isNew;
};

// Filter history to exclude current record
const filteredHistory = (punishment) => {
  if (!punishment.history || punishment.history.length === 0) {
    return [];
  }

  return punishment.history
    .filter((historyItem) => {
      const isDifferent =
        historyItem.actionCodeId !== punishment.actionCodeId ||
        historyItem.days !== punishment.days ||
        historyItem.hours !== punishment.hours ||
        historyItem.mins !== punishment.mins;

      return isDifferent;
    })
    .sort((a, b) => {
      if (a.punishDataDetailDate && b.punishDataDetailDate) {
        return new Date(b.punishDataDetailDate) - new Date(a.punishDataDetailDate);
      }
      return 0;
    });
};

// Helper function to get action name
const getActionName = (punishment) => {
  if (punishment.actionName) return punishment.actionName;

  if (punishment.actionCodeId && punishmentTypes.value.length > 0) {
    const punishmentType = punishmentTypes.value.find(
      (type) => type.id === punishment.actionCodeId
    );
    return punishmentType ? punishmentType.name : null;
  }

  return null;
};

// Helper: get COURSE_ID from selected punishment type (for degree validation)
const getPunishmentTypeCourseId = (punishment) => {
  const type = punishmentTypes.value.find((t) => t.id === punishment.actionCodeId);
  return type?.COURSE_ID ?? null;
};

// Helper: true only when punishment deducts from course (has COURSE_ID and DEGREE > 0)
// Punishments with DEGREE null/0 (e.g. طابور زيادة) do not deduct degrees
const punishmentHasDegreeDeduction = (punishment) => {
  const type = punishmentTypes.value.find((t) => t.id === punishment.actionCodeId);
  if (!type?.COURSE_ID) return false;
  const d = type.DEGREE;
  return d != null && d !== "" && Number(d) > 0;
};

// Helper: get punishment deduction (days * DEGREE) for selected type
const getPunishmentDeduction = (punishment) => {
  const type = punishmentTypes.value.find((t) => t.id === punishment.actionCodeId);
  const degree = type?.DEGREE || 0;
  const days = punishment.days || 0;
  return Number(degree) * Number(days);
};

// Disable save when adding new punishment that deducts degrees and limit exceeded
const isSaveDisabled = (index) => {
  const punishment = punishmentsList.value[index];
  if (!punishment?.isNew || !punishmentHasDegreeDeduction(punishment)) return false;
  if (isLoadingCurrentDegree.value) return true;
  const deduction = getPunishmentDeduction(punishment);
  const current = currentCourseDegree.value;
  return current == null || deduction > current;
};

// Helper function to check if time inputs should be shown
const shouldShowTimeInputs = (punishment) => {
  const punishmentType = punishmentTypes.value.find(
    (type) => type.id === punishment.actionCodeId
  );

  if (!punishmentType) return false;

  return punishmentType.hasValue;
};

// Helper function to calculate years until punishment removal
const getYearsUntilRemoval = (punishment) => {
  if (!punishment.actionCodeId) return null;

  const punishmentType = punishmentTypes.value.find(
    (type) => type.id === punishment.actionCodeId
  );

  if (!punishmentType) return null;

  if (punishmentType.hasValue && punishmentType.isPeriod) {
    const userDays = punishment.days || 0;
    const userHours = punishment.hours || 0;
    const userMinutes = punishment.mins || 0;
    
    const totalDays = userDays + (userHours / 24) + (userMinutes / (24 * 60));

    if (punishmentType.details && punishmentType.details.length > 0) {
      for (const detail of punishmentType.details) {
        if (totalDays >= detail.start && totalDays <= detail.end) {
          return detail.value;
        }
      }
    }
    return null;
  }

  if (punishmentType.hasValue && !punishmentType.isPeriod) {
    return punishmentType.details?.[0]?.value || null;
  }

  return punishmentType.details?.[0]?.value || null;
};

// Helper function to get expiration date
const getExpirationDate = (punishment) => {
  if (punishment.expiryDate) {
    return new Date(punishment.expiryDate).toLocaleDateString("ar-EG");
  }

  const years = getYearsUntilRemoval(punishment);
  if (years === null || !props.record?.actionDate) return null;

  const actionDate = new Date(props.record.actionDate);
  const expirationDate = new Date(actionDate);

  const wholeYears = Math.floor(years);
  const decimalPart = years - wholeYears;

  expirationDate.setFullYear(expirationDate.getFullYear() + wholeYears);

  const monthsToAdd = Math.round(decimalPart * 12);
  expirationDate.setMonth(expirationDate.getMonth() + monthsToAdd);

  return expirationDate.toLocaleDateString("ar-EG");
};

// Load punishment types on component mount
onMounted(async () => {
  if (punishmentTypes.value.length === 0) {
    await punishmentStore.getPunishmentTypes();
  }
});

// Function to fetch latest punishment details
const fetchLatestPunishmentDetails = async (recordId) => {
  if (!recordId) return;

  try {
    const response = await punishmentStore.getPunishmentDetails(recordId);

    let punishmentData = null;

    if (response?.punishDataDetails && response.punishDataDetails.length > 0) {
      punishmentData = response.punishDataDetails;
    } else if (Array.isArray(response)) {
      punishmentData = response;
    } else {
      punishmentData = [];
    }

    punishmentsList.value = punishmentData;

    punishmentsList.value.forEach((punishment) => {
      punishment.showHistory = false;
      punishment.history = [];
      if (!punishment.actionName && punishment.actionCodeId) {
        const punishmentType = punishmentTypes.value.find(
          (type) => type.id === punishment.actionCodeId
        );
        if (punishmentType) {
          punishment.actionName = punishmentType.name;
        }
      }
    });
  } catch (error) {
    console.error("Error fetching punishment details:", error);
    punishmentsList.value = [];
  }
};

// Fetch person's current final grade for a course (to validate punishment can be added)
const fetchCurrentCourseDegree = async (courseId) => {
  const empSerial = props.record?.emp_serial;
  if (!empSerial || !courseId) {
    currentCourseDegree.value = null;
    return;
  }
  isLoadingCurrentDegree.value = true;
  currentCourseDegree.value = null;
  try {
    currentCourseDegree.value = await punishmentStore.getCurrentCourseDegree(
      empSerial,
      courseId
    );
  } catch (error) {
    currentCourseDegree.value = null;
  } finally {
    isLoadingCurrentDegree.value = false;
  }
};

// Function to fetch history for a specific punishment
const fetchPunishmentHistory = async (punishmentId) => {
  try {
    const response = await punishmentStore.getPunishmentHistory(punishmentId);

    if (response?.data) {
      return Array.isArray(response.data) ? response.data : [response.data];
    } else if (Array.isArray(response)) {
      return response;
    } else if (response?.singleObject) {
      return [response.singleObject];
    }

    return [];
  } catch (error) {
    console.error("Error fetching punishment history:", error);
    return [];
  }
};

// Toggle history visibility and fetch history if needed
const toggleHistory = async (punishmentId, index) => {
  const punishment = punishmentsList.value[index];

  if (!punishment.showHistory) {
    if (!punishment.history || punishment.history.length === 0) {
      punishment.history = await fetchPunishmentHistory(punishmentId);
    }
    punishment.showHistory = true;
  } else {
    punishment.showHistory = false;
  }
};

watch(
  () => props.visible,
  (newValue) => {
    dialogVisible.value = newValue;

    if (props.record?.id) {
      fetchLatestPunishmentDetails(props.record.id);
    }
  },
  { immediate: true }
);

// When editing a new punishment with degree deduction, fetch current degree
watch(
  () => {
    const idx = editingIndex.value;
    const p = punishmentsList.value[idx];
    if (!p || !p.isNew || !punishmentHasDegreeDeduction(p)) return null;
    return getPunishmentTypeCourseId(p);
  },
  async (courseId) => {
    if (courseId) {
      await fetchCurrentCourseDegree(courseId);
    } else {
      currentCourseDegree.value = null;
    }
  },
  { immediate: true }
);

// Utility functions
const formatDate = (dateString) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleDateString("ar-EG");
};

const resetState = () => {
  editingIndex.value = -1;
  originalData.value = {};
  saving.value = false;
  punishmentsList.value = [];
  currentCourseDegree.value = null;
};

const handleClose = () => {
  resetState();
  dialogVisible.value = false;
  emit("close");
};

// CRUD Operations
const handleAddNew = () => {
  if (!canAddNew.value) return;

  const newPunishment = {
    id: null,
    punishDataId: null,
    actionCodeId: null,
    actionName: null,
    days: 0,
    expiryDate: null,
    hours: 0,
    mins: 0,
    isNew: true,
    showHistory: false,
    history: [],
  };

  punishmentsList.value.unshift(newPunishment);
  editingIndex.value = 0;
  originalData.value = { ...newPunishment };
};

const handleEdit = (index) => {
  if (!canEdit.value) return;
  editingIndex.value = index;
  originalData.value = { ...punishmentsList.value[index] };

  const punishment = punishmentsList.value[index];
  punishment.days = punishment.days || 0;
  punishment.hours = punishment.hours || 0;
  punishment.mins = punishment.mins || 0;
};

const handleSave = async (index) => {
  if (!canEdit.value) return;

  try {
    saving.value = true;
    punishmentStore.clearError();
    const punishment = punishmentsList.value[index];

    if (!punishment.actionCodeId) {
      console.warn("يجب اختيار نوع العقوبة");
      return;
    }

    const selectedPunishmentType = punishmentTypes.value.find(
      (type) => type.id === punishment.actionCodeId
    );

    if (!selectedPunishmentType) {
      console.warn("نوع العقوبة المحدد غير صحيح");
      return;
    }

    // Calculate expiry date
    const years = getYearsUntilRemoval(punishment);
    let expiryDate = null;
    if (years && props.record?.actionDate) {
      const actionDate = new Date(props.record.actionDate);
      const calculatedExpiryDate = new Date(actionDate);
      
      const wholeYears = Math.floor(years);
      const decimalPart = years - wholeYears;
      
      calculatedExpiryDate.setFullYear(calculatedExpiryDate.getFullYear() + wholeYears);
      
      const monthsToAdd = Math.round(decimalPart * 12);
      calculatedExpiryDate.setMonth(calculatedExpiryDate.getMonth() + monthsToAdd);
      
      expiryDate = calculatedExpiryDate.toISOString();
    }

    const hasValue = selectedPunishmentType.hasValue;
    // Calculate DURATION (days only)
    let duration = null;
    duration = punishment.days || 0;

    if (hasValue) {
    }

    // Validate: if action deducts from a course, ensure person has enough degree
    if (punishment.isNew && punishmentHasDegreeDeduction(punishment)) {
      const baseDegreePerDay = selectedPunishmentType.DEGREE || 0;
      const totalDeduction =
        duration != null ? Number(baseDegreePerDay) * Number(duration) : 0;
      const currentDegree = currentCourseDegree.value;
      if (
        currentDegree === null ||
        currentDegree === undefined ||
        totalDeduction > currentDegree
      ) {
        punishmentStore.setError(
          currentDegree == null
            ? "لا يمكن إضافة العقوبة - لا توجد درجة حالية في المادة"
            : `لا يمكن إضافة العقوبة - الدرجة الحالية (${currentDegree}) أقل من الخصم المطلوب (${totalDeduction})`
        );
        saving.value = false;
        return;
      }
    }

    if (punishment.isNew) {
      // Prepare data according to PunishDataDetailCreateDto
      const newRecordData = {
        PUNISH_DATA_ID: props.record.id || 0,
        ACTION_CODE_ID: selectedPunishmentType.id,
        DURATION: duration,
        EXPIRY_DATE: expiryDate,
        IS_CURRENT: 1,
        IS_EXPIRED: 0,
        START_DATE: props.record?.actionDate ? new Date(props.record.actionDate).toISOString() : null,
        END_DATE: null,
        NOTES: null,
        EDIT_REASON: null,
      };

      await punishmentStore.addPunishment(newRecordData);
      // Call SIS API to create final grade detail when punishment deducts degrees
      const baseDegreePerDay = selectedPunishmentType.DEGREE ?? 0;
      const totalDegree =
        duration != null ? Number(baseDegreePerDay) * Number(duration) : 0;
      if (totalDegree > 0 && selectedPunishmentType.COURSE_ID) {
        try {
          await punishmentStore.createFinalGradeFromDisciplineAction({
            PersonId: Number(props.record?.emp_serial),
            CourseId: selectedPunishmentType.COURSE_ID,
            Degree: totalDegree,
            ActionName: selectedPunishmentType.name,
            CrimeId: props.record?.crimeCodeId,
          });
        } catch (error) {
          // لا نرمي الخطأ حتى لا نفشل حفظ العقوبة
        }
      }

      console.log("تم إضافة العقوبة بنجاح");
      fetchLatestPunishmentDetails(props.record.id);
    } else {
      // For update, keep the existing structure but add DURATION
      const dataToSave = {
        actionCodeId: selectedPunishmentType.id,
        days: punishment.days || 0,
        hours: punishment.hours || 0,
        mins: punishment.mins || 0,
        DURATION: duration,
        expiryDate: expiryDate,
        isExpired: false,
      };
      const updateData = {
        id: punishment.id,
        punishDataId: punishment.punishDataId,
        ...dataToSave,
      };

      await punishmentStore.updatePunishmentDetail(punishment.id, updateData);

      punishment.actionCodeId = selectedPunishmentType.id;
      punishment.actionName = selectedPunishmentType.name;
      punishment.expiryDate = expiryDate;
      punishment.isExpired = false;

      console.log("تم تحديث العقوبة بنجاح");

      await fetchLatestPunishmentDetails(props.record.id);
    }

    editingIndex.value = -1;
    originalData.value = {};

    emit("refresh-data");
  } catch (error) {
    console.error("Error saving punishment:", error);
    console.warn("حدث خطأ أثناء حفظ العقوبة. يرجى المحاولة مرة أخرى.");
  } finally {
    saving.value = false;
  }
};

const handleCancel = (index) => {
  const punishment = punishmentsList.value[index];

  if (punishment.isNew) {
    punishmentsList.value.splice(index, 1);
  } else {
    Object.assign(punishmentsList.value[index], originalData.value);
  }

  editingIndex.value = -1;
  originalData.value = {};
};

const handleDelete = (index) => {
  if (!canEdit.value) return;

  const punishment = punishmentsList.value[index];

  if (punishment.isNew) {
    punishmentsList.value.splice(index, 1);
    return;
  }

  deleteText.value = getActionName(punishment) || "هذه العقوبة";
  deleteIndex.value = index;
  deleteDialogVisible.value = true;
};

const confirmDelete = async () => {
  if (!canEdit.value) return;

  try {
    const punishment = punishmentsList.value[deleteIndex.value];

    await punishmentStore.deletePunishmentDetail(punishment.id);

    punishmentsList.value.splice(deleteIndex.value, 1);

    console.log("تم حذف العقوبة بنجاح");

    deleteDialogVisible.value = false;
    deleteText.value = "";
    deleteIndex.value = -1;

    emit("refresh-data");
  } catch (error) {
    console.error("Error deleting punishment:", error);
  }
};
</script>
