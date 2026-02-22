<template>
  <Dialog
    v-model:visible="dialogVisible"
    :modal="true"
    @hide="handleClose"
    :style="{ width: '52rem', maxWidth: '92vw', maxHeight: '85vh' }"
    :contentStyle="{ overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: 0 }"
  >
    <template #header>
      <div class="flex items-center justify-between m-2 w-full ">
        <div class="flex flex-col min-w-0">
          <h2 class="text-lg font-semibold text-gray-900 truncate">
            {{ record?.empName ?? 'تفاصيل العقوبات' }}
          </h2>
          <p class="text-sm text-gray-500 truncate">
            {{ record?.crimeName }} · الحالة: {{ record?.status }}
          </p>
        </div>
        <Button
          v-if="canAddNew"
          label="إضافة عقوبة"
          @click="handleAddNew"
          class="p-button-success p-button-sm shrink-0"
        >
          <template #icon>
            <Plus class="w-4 h-4" />
          </template>
        </Button>
      </div>
    </template>

    <!-- Single scroll area -->
    <div class="flex-1 overflow-y-auto p-4 min-h-0" style="max-height: 60vh">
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
                      canSaveWithDeduction
                        ? 'bg-green-50 border-green-200'
                        : 'bg-amber-50 border-amber-200'
                    "
                  >
                    <div v-if="isLoadingCurrentDegree" class="text-sm text-gray-600">
                      جاري جلب الدرجة الحالية...
                    </div>
                    <div v-else-if="primaryCourseInfo" class="text-sm space-y-3">
                      <div class="font-semibold">الخصم المطلوب: {{ getPunishmentDeduction(punishment) }}</div>
                      <div class="p-2 rounded border bg-white">
                        {{ primaryCourseInfo.courseName }} — الدرجة الحالية: {{ primaryCourseInfo.degree }}
                        <span class="font-medium text-blue-600">
                          → سيتم خصم {{ Math.min(getPunishmentDeduction(punishment), primaryCourseInfo.degree) }} منها
                        </span>
                      </div>
                      <div
                        v-if="attendanceCourseInfo && Math.min(getPunishmentDeduction(punishment), primaryCourseInfo.degree) < getPunishmentDeduction(punishment)"
                        class="flex items-center gap-3 p-2 rounded border bg-white"
                        :class="{ 'border-green-500': deductRemainderFromAttendance }"
                      >
                        <Checkbox
                          v-model="deductRemainderFromAttendance"
                          :binary="true"
                        />
                        <span>
                          خصم الباقي ({{ getPunishmentDeduction(punishment) - Math.min(getPunishmentDeduction(punishment), primaryCourseInfo.degree) }}) من {{ attendanceCourseInfo.courseName }} — الدرجة الحالية: {{ attendanceCourseInfo.degree }}
                          <span v-if="deductRemainderFromAttendance" class="font-medium text-green-600">
                            (المتبقي في المادة بعد الخصم: {{ attendanceCourseInfo.degree - (getPunishmentDeduction(punishment) - Math.min(getPunishmentDeduction(punishment), primaryCourseInfo.degree)) }})
                          </span>
                        </span>
                      </div>
                      <div
                        v-if="deductRemainderFromAttendance"
                        class="flex items-center gap-2 p-2 rounded border border-amber-200 bg-amber-50"
                      >
                        <input
                          ref="specialDecisionReportInputRef"
                          type="file"
                          class="hidden"
                          accept=".pdf,.doc,.docx,image/*"
                          @change="onSpecialDecisionFileSelect"
                        />
                        <Button
                          type="button"
                          label="رفع قرار الخصم الخاص"
                          severity="secondary"
                          size="small"
                          class="p-button-outlined"
                          @click="specialDecisionReportInputRef?.click?.()"
                        >
                          <template #icon>
                            <FileUp class="w-4 h-4" />
                          </template>
                        </Button>
                        <span v-if="specialDecisionReportFile" class="text-xs text-gray-600 truncate max-w-[10rem]">
                          {{ specialDecisionReportFile.name }}
                        </span>
                      </div>
                      <div v-if="!canSaveWithDeduction && (getPunishmentDeduction(punishment) - Math.min(getPunishmentDeduction(punishment), primaryCourseInfo.degree)) > 0" class="text-red-600 font-semibold">
                        لا يمكن إضافة العقوبة — {{ attendanceCourseInfo ? 'يجب الموافقة على خصم الباقي من المادة البديلة' : 'لا توجد مادة بديلة كافية للخصم' }}
                      </div>
                    </div>
                    <div v-else class="text-sm text-red-600 font-semibold">
                      لا يمكن إضافة العقوبة - لا توجد درجة في المادة الأصلية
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
                      canSaveWithDeduction
                        ? 'bg-green-50 border-green-200'
                        : 'bg-amber-50 border-amber-200'
                    "
                  >
                    <div v-if="isLoadingCurrentDegree" class="text-sm text-gray-600">
                      جاري جلب الدرجة الحالية...
                    </div>
                    <div v-else-if="primaryCourseInfo" class="text-sm space-y-3">
                      <div class="font-semibold">الخصم المطلوب: {{ getPunishmentDeduction(punishment) }}</div>
                      <div class="p-2 rounded border bg-white">
                        {{ primaryCourseInfo.courseName }} — الدرجة الحالية: {{ primaryCourseInfo.degree }}
                        <span class="font-medium text-blue-600">
                          → سيتم خصم {{ Math.min(getPunishmentDeduction(punishment), primaryCourseInfo.degree) }} منها
                        </span>
                      </div>
                      <div
                        v-if="attendanceCourseInfo && Math.min(getPunishmentDeduction(punishment), primaryCourseInfo.degree) < getPunishmentDeduction(punishment)"
                        class="flex items-center gap-3 p-2 rounded border bg-white"
                        :class="{ 'border-green-500': deductRemainderFromAttendance }"
                      >
                        <Checkbox
                          v-model="deductRemainderFromAttendance"
                          :binary="true"
                        />
                        <span>
                          خصم الباقي ({{ getPunishmentDeduction(punishment) - Math.min(getPunishmentDeduction(punishment), primaryCourseInfo.degree) }}) من {{ attendanceCourseInfo.courseName }} — الدرجة الحالية: {{ attendanceCourseInfo.degree }}
                          <span v-if="deductRemainderFromAttendance" class="font-medium text-green-600">
                            (المتبقي في المادة بعد الخصم: {{ attendanceCourseInfo.degree - (getPunishmentDeduction(punishment) - Math.min(getPunishmentDeduction(punishment), primaryCourseInfo.degree)) }})
                          </span>
                        </span>
                      </div>
                      <div
                        v-if="deductRemainderFromAttendance"
                        class="flex items-center gap-2 p-2 rounded border border-amber-200 bg-amber-50"
                      >
                        <input
                          ref="specialDecisionReportInputRef"
                          type="file"
                          class="hidden"
                          accept=".pdf,.doc,.docx,image/*"
                          @change="onSpecialDecisionFileSelect"
                        />
                        <Button
                          type="button"
                          label="رفع قرار الخصم الخاص"
                          severity="secondary"
                          size="small"
                          class="p-button-outlined"
                          @click="specialDecisionReportInputRef?.click?.()"
                        >
                          <template #icon>
                            <FileUp class="w-4 h-4" />
                          </template>
                        </Button>
                        <span v-if="specialDecisionReportFile" class="text-xs text-gray-600 truncate max-w-[10rem]">
                          {{ specialDecisionReportFile.name }}
                        </span>
                      </div>
                      <div v-if="!canSaveWithDeduction && (getPunishmentDeduction(punishment) - Math.min(getPunishmentDeduction(punishment), primaryCourseInfo.degree)) > 0" class="text-red-600 font-semibold">
                        لا يمكن إضافة العقوبة — {{ attendanceCourseInfo ? 'يجب الموافقة على خصم الباقي من المادة البديلة' : 'لا توجد مادة بديلة كافية للخصم' }}
                      </div>
                    </div>
                    <div v-else class="text-sm text-red-600 font-semibold">
                      لا يمكن إضافة العقوبة - لا توجد درجة في المادة الأصلية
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
        <div v-else class="text-center py-8">
          <AlertCircle class="w-10 h-10 text-gray-400 mb-2 mx-auto" />
          <p class="text-sm text-gray-600">لا توجد عقوبات مسجلة</p>
        </div>
    </div>

    <template #footer>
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
    </template>
  </Dialog>
</template>

<script setup>
import { computed, watch, ref, onMounted } from "vue";
import { useDebounceFn } from "@vueuse/core";
import { usePunishmentStore } from "../../stores/punishmentStore";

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

// Editing state
const editingIndex = ref(-1);
const originalData = ref({});
const saving = ref(false);

// Deduction: primary first, remainder from attendance
const primaryCourseInfo = ref(null); // { courseId, courseName, degree }
const attendanceCourseInfo = ref(null); // { courseId, courseName, degree } when remainder > 0
const deductRemainderFromAttendance = ref(false);
const specialDecisionReportFile = ref(null);
const specialDecisionReportInputRef = ref(null);
const isLoadingCurrentDegree = ref(false);

const canSaveWithDeduction = computed(() => {
  const total = getDeductionTotal();
  if (!total || !primaryCourseInfo.value) return false;
  const primaryDeg = primaryCourseInfo.value.degree ?? 0;
  const primaryDeduction = Math.min(total, primaryDeg);
  const remainder = total - primaryDeduction;
  if (remainder <= 0) return true;
  if (!attendanceCourseInfo.value) return false;
  return (
    deductRemainderFromAttendance.value &&
    (attendanceCourseInfo.value.degree ?? 0) >= remainder
  );
});

function getDeductionTotal(punishment) {
  if (!punishment) {
    const idx = editingIndex.value;
    punishment = punishmentsList.value[idx];
  }
  return punishment ? getPunishmentDeduction(punishment) : 0;
}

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
  if (!punishment?.isNew || !punishmentHasDegreeDeduction(punishment))
    return false;
  if (isLoadingCurrentDegree.value) return true;
  return !canSaveWithDeduction.value;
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

// Fetch primary and attendance degrees; primary first, remainder from attendance if needed
const fetchCurrentCourseDegree = async (courseId, deduction, actionCodeId) => {
  const empSerial = props.record?.emp_serial;
  if (!empSerial || !courseId) {
    primaryCourseInfo.value = null;
    attendanceCourseInfo.value = null;
    deductRemainderFromAttendance.value = false;
    return;
  }
  isLoadingCurrentDegree.value = true;
  primaryCourseInfo.value = null;
  attendanceCourseInfo.value = null;
  deductRemainderFromAttendance.value = false;
  try {
    const totalRequired = deduction || 0;
    const type = punishmentTypes.value.find((t) => t.id === actionCodeId);
    const primaryName = type?.COURSE_NAME ?? "المادة الأصلية";

    const primaryDegree = await punishmentStore.getCurrentCourseDegree(
      empSerial,
      courseId
    );
    primaryCourseInfo.value = {
      courseId,
      courseName: primaryName,
      degree: primaryDegree ?? 0,
    };

    const primaryDeduction = Math.min(totalRequired, primaryDegree ?? 0);
    const remainder = totalRequired - primaryDeduction;

    if (remainder > 0) {
      const attendanceCourses = await punishmentStore.getCoursesByTypeFlags({
        isAttendance: true,
      });
      const attendanceCourse = Array.isArray(attendanceCourses)
        ? attendanceCourses[0]
        : null;
      if (attendanceCourse) {
        const attendanceId = attendanceCourse.id ?? attendanceCourse.ID;
        if (attendanceId !== courseId) {
          const attendanceDegree = await punishmentStore.getCurrentCourseDegree(
            empSerial,
            attendanceId
          );
          const attendanceName =
            attendanceCourse.title ??
            attendanceCourse.TITLE ??
            attendanceCourse.name ??
            "السلوك والمواظبة";
          if ((attendanceDegree ?? 0) >= remainder) {
            attendanceCourseInfo.value = {
              courseId: attendanceId,
              courseName: attendanceName,
              degree: attendanceDegree ?? 0,
            };
          }
        }
      }
    }
  } catch (error) {
    primaryCourseInfo.value = null;
    attendanceCourseInfo.value = null;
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

// Debounced fetch to avoid calling GetCurrentDegree on every days keystroke
const debouncedFetchDegree = useDebounceFn(async (val) => {
  if (val?.courseId != null) {
    const p = punishmentsList.value[editingIndex.value];
    await fetchCurrentCourseDegree(
      val.courseId,
      val.deduction,
      p?.actionCodeId
    );
    } else {
      primaryCourseInfo.value = null;
      attendanceCourseInfo.value = null;
      deductRemainderFromAttendance.value = false;
      specialDecisionReportFile.value = null;
    }
  }, 400);

watch(deductRemainderFromAttendance, (val) => {
  if (!val) specialDecisionReportFile.value = null;
});

const onSpecialDecisionFileSelect = (e) => {
  specialDecisionReportFile.value = e.target?.files?.[0] || null;
  e.target.value = "";
};

// When editing a new punishment with degree deduction, fetch current degree
watch(
  () => {
    const idx = editingIndex.value;
    const p = punishmentsList.value[idx];
    if (!p || !p.isNew || !punishmentHasDegreeDeduction(p)) return null;
    return {
      courseId: getPunishmentTypeCourseId(p),
      deduction: getPunishmentDeduction(p),
      actionCodeId: p.actionCodeId,
    };
  },
  (val) => {
    debouncedFetchDegree(val);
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
  primaryCourseInfo.value = null;
  attendanceCourseInfo.value = null;
  deductRemainderFromAttendance.value = false;
  specialDecisionReportFile.value = null;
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

    // Validate: if action deducts from a course, ensure we can deduct (primary + optional attendance remainder)
    if (punishment.isNew && punishmentHasDegreeDeduction(punishment)) {
      if (!canSaveWithDeduction.value) {
        punishmentStore.setError(
          "لا يمكن إضافة العقوبة - لا توجد درجة كافية أو يجب الموافقة على خصم الباقي من المادة البديلة"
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
      // Deduct from primary first, then remainder from attendance — call createFinalGradeFromDisciplineAction per course
      const totalDegree =
        duration != null
          ? Number(selectedPunishmentType.DEGREE ?? 0) * Number(duration)
          : 0;
      if (totalDegree > 0 && primaryCourseInfo.value) {
        const primaryDeg = primaryCourseInfo.value.degree ?? 0;
        const primaryDeduction = Math.min(totalDegree, primaryDeg);
        const remainder = totalDegree - primaryDeduction;
        const payload = {
          PersonId: Number(props.record?.emp_serial),
          ActionName: selectedPunishmentType.name,
          CrimeId: props.record?.crimeCodeId,
        };
        try {
          if (primaryDeduction > 0) {
            await punishmentStore.createFinalGradeFromDisciplineAction({
              ...payload,
              CourseId: primaryCourseInfo.value.courseId,
              Degree: primaryDeduction,
            });
          }
          if (remainder > 0 && deductRemainderFromAttendance.value && attendanceCourseInfo.value) {
            await punishmentStore.createFinalGradeFromDisciplineAction({
              ...payload,
              CourseId: attendanceCourseInfo.value.courseId,
              Degree: remainder,
            });
          }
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
  }
  editingIndex.value = -1;
  originalData.value = {};
};

</script>
