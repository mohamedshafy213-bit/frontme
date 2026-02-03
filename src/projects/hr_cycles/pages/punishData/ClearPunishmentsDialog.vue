<template>
  <Dialog
    v-model:visible="dialogVisible"
    :header="'محو الجزائات'"
    :modal="true"
    @hide="handleClose"
    style="width: 40rem; max-width: 90vw"
  >
    <div class="p-4">
      <!-- Date Range Selection -->
      <div class="space-y-4">
        <div class="flex flex-col">
          <label class="text-sm font-semibold text-gray-700 mb-2">
            من تاريخ
          </label>
          <DatePicker
            v-model="dateFrom"
            placeholder="اختر التاريخ من"
            class="w-full"
            showButtonBar
            dateFormat="dd/mm/yy"
          />
        </div>

        <div class="flex flex-col">
          <label class="text-sm font-semibold text-gray-700 mb-2">
            إلى تاريخ
          </label>
          <DatePicker
            v-model="dateTo"
            dateFormat="dd/mm/yy"
            placeholder="اختر التاريخ إلى"
            class="w-full"
            showButtonBar
          />
        </div>
      </div>

      <!-- Print Options -->
      <div class="mt-6 p-4 bg-gray-50 rounded-lg border border-blue-300">
        <h4 class="text-sm font-semibold text-gray-800 mb-3">خيارات الطباعة</h4>
        <div class="flex items-center gap-3">
          <Checkbox 
            v-model="printAsExcel" 
            inputId="printExcel" 
            binary 
            class="w-5 h-5"
          />
          <label 
            for="printExcel" 
            class="text-sm font-medium text-gray-700 cursor-pointer select-none flex items-center gap-2"
          >
            <FileText class="w-5 h-5 text-green-600" />
            طباعة كملف إكسل
          </label>
        </div>
        <div class="mt-2 text-xs text-gray-500">
          {{ printAsExcel ? 'سيتم تصدير التقرير كملف إكسل' : 'سيتم طباعة التقرير كملف PDF' }}
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex justify-center gap-4 mt-6">
        <Button
          label="تأكيد المحو"
          severity="danger"
          @click="handleClearExpired"
          :loading="clearing"
          class="px-6 gap-2"
        >
            <template #icon>
                <Trash class="w-4 h-4" />
            </template>
        </Button>
        <Button
          label="طباعة التقرير"
          @click="handlePrint"
          :loading="printing"
          class="px-6 gap-2"
        >
            <template #icon>
                <FileText v-if="printAsExcel" class="w-4 h-4" />
                <Download v-else class="w-4 h-4" />
            </template>
        </Button>
      </div>
    </div>
  </Dialog>
</template>

<script setup>
import { ref, watch } from "vue";
import { usePunishmentStore } from "../../stores/punishmentStore";

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["update:visible", "close", "refresh-data"]);

const punishmentStore = usePunishmentStore();

const dialogVisible = ref(props.visible);
const dateFrom = ref(null);
const dateTo = ref(null);
const clearing = ref(false);
const printing = ref(false);
const printAsExcel = ref(false);

// Watch for visibility changes
watch(
  () => props.visible,
  (newValue) => {
    dialogVisible.value = newValue;
    if (newValue) {
      // Reset form when dialog opens
      dateFrom.value = null;
      dateTo.value = null;
      printAsExcel.value = false;
    }
  }
);

// Watch for dialog visibility changes
watch(dialogVisible, (newValue) => {
  if (!newValue) {
    emit("update:visible", false);
  }
});

// Watch for dateFrom changes to set time to start of day
watch(dateFrom, (newDate) => {
  if (newDate && newDate instanceof Date) {
    const startOfDay = new Date(newDate.getFullYear(), newDate.getMonth(), newDate.getDate(), 0, 0, 0, 0);
    if (startOfDay.getTime() !== newDate.getTime()) {
      dateFrom.value = startOfDay;
    }
  }
});

// Watch for dateTo changes to set time to end of day
watch(dateTo, (newDate) => {
  if (newDate && newDate instanceof Date) {
    const endOfDay = new Date(newDate.getFullYear(), newDate.getMonth(), newDate.getDate(), 23, 59, 59, 999);
    if (endOfDay.getTime() !== newDate.getTime()) {
      dateTo.value = endOfDay;
    }
  }
});

const handleClose = () => {
  dialogVisible.value = false;
  emit("close");
};

const handleClearExpired = async () => {
  if (!dateFrom.value || !dateTo.value) {
    console.warn("يرجى اختيار تاريخ البداية والنهاية");
    return;
  }

  try {
    clearing.value = true;
    
    // Format dates for API
    const formatDateForAPI = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
    };
    
    const fromDate = formatDateForAPI(dateFrom.value);
    const toDate = formatDateForAPI(dateTo.value);

    await punishmentStore.clearExpired(fromDate, toDate);
    
    console.log("تم محو الجزائات بنجاح");
    
    // Close dialog and refresh data
    handleClose();
    emit("refresh-data");
  } catch (error) {
    console.error("Error clearing expired punishments:", error);
  } finally {
    clearing.value = false;
  }
};

const handlePrint = async () => {
  if (!dateFrom.value || !dateTo.value) {
    console.warn("يرجى اختيار تاريخ البداية والنهاية");
    return;
  }

  try {
    printing.value = true;
    
    // Format dates for API
    const formatDateForAPI = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
    };
    
    const fromDate = formatDateForAPI(dateFrom.value);
    const toDate = formatDateForAPI(dateTo.value);
    
    // Choose print method based on checkbox
    if (printAsExcel.value) {
      await punishmentStore.printExcel(fromDate, toDate);
    } else {
      await punishmentStore.print(fromDate, toDate);
    }
    
    console.log("تم طباعة التقرير بنجاح");
  } catch (error) {
    console.error("Error printing report:", error);
  } finally {
    printing.value = false;
  }
};
</script>
