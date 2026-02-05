<template>
  <Dialog
    :visible="visible"
    @update:visible="$emit('update:visible', $event)"
    modal
    header="مزامنة تقارير الكفاية لجميع الموظفين"
    :style="{ width: '500px', maxWidth: '90vw' }"
    class="sync-dialog"
    :closable="true"
    :dismissableMask="true"
  >
    <template #header>
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
          <Clock class="w-5 h-5 text-blue-600" />
        </div>
        <h2 class="text-xl font-bold text-white">مزامنة تقارير الكفاية</h2>
      </div>
    </template>

    <div class="flex flex-col gap-6 p-4">
      <!-- Date Range Section -->
      <div class="flex flex-col gap-4">
        <div class="text-center">
          <h3 class="text-lg font-semibold text-gray-800 mb-2">اختر فترة المزامنة</h3>
          <p class="text-gray-600 text-sm">حدد التاريخ من وإلى لمزامنة تقارير الكفاية لجميع الموظفين</p>
        </div>

        <div class="flex flex-col gap-4">
          <!-- Start Date -->
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-gray-700">تاريخ البداية</label>
            <Calendar
              v-model="startDate"
              :showButtonBar="true"
              dateFormat="yy-mm-dd"
              placeholder="اختر تاريخ البداية"
              class="w-full"
              :maxDate="endDate"
            />
          </div>

          <!-- End Date -->
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-gray-700">تاريخ النهاية</label>
            <Calendar
              v-model="endDate"
              :showButtonBar="true"
              dateFormat="yy-mm-dd"
              placeholder="اختر تاريخ النهاية"
              class="w-full"
              :minDate="startDate"
            />
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex justify-between gap-3 pt-4 border-t">
       
        <Button 
          label="مزامنة" 
          @click="syncReports" 
          class="px-6"
          :loading="isLoading"
          :disabled="!startDate || !endDate"
        />
        <Button 
          label="إلغاء" 
          severity="secondary"
          @click="closeDialog" 
          class="px-6"
          
          :disabled="isLoading"
        />
      </div>
    </div>
  </Dialog>
</template>

<script setup>
import { ref, defineEmits, defineProps } from 'vue'
import Calendar from 'primevue/calendar'
import { useHrAgazaGroupStore } from '@/projects/hr_cycles/stores/hrAgazaGroupStore'
import { apiPost } from '@/utilities/fetchApi'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:visible', 'close'])

const hrAgazaGroupStore = useHrAgazaGroupStore()
const startDate = ref(null)
const endDate = ref(null)
const isLoading = ref(false)

const closeDialog = () => {
  emit('update:visible', false)
  emit('close')
  // Reset form
  startDate.value = null
  endDate.value = null
}

const syncReports = async () => {
  if (!startDate.value || !endDate.value) {
    return
  }

  isLoading.value = true
  
  try {
    // Format dates as YYYY-MM-DD
    const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const startDateFormatted = formatDate(startDate.value);
const endDateFormatted = formatDate(endDate.value);

    
    // Call the API
    const response = await apiPost(
      `${hrAgazaGroupStore.BASE_URL}/${hrAgazaGroupStore.BASE_URL}/HR_ABS_EMPLOYEES/AUTO_ADD_EMP_REP`,
      {
        startDate: startDateFormatted,
        endDate: endDateFormatted
      }
    
    )
    
    
   
    closeDialog()
  } catch (error) {
    console.error('Error syncing reports:', error)
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.sync-dialog {
  border-radius: 12px;
}

.sync-dialog :deep(.p-dialog-header) {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border-bottom: 1px solid #e5e7eb;
  padding: 1rem 1.5rem;
}

.sync-dialog :deep(.p-dialog-content) {
  padding: 0;
}

.sync-dialog :deep(.p-button-success) {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border: none;
  box-shadow: 0 2px 4px rgba(16, 185, 129, 0.3);
}

.sync-dialog :deep(.p-button-success:hover) {
  background: linear-gradient(135deg, #059669 0%, #047857 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(16, 185, 129, 0.4);
}

.sync-dialog :deep(.p-button-outlined) {
  border: 2px solid #6b7280;
  color: #6b7280;
  background: transparent;
}

.sync-dialog :deep(.p-button-outlined:hover) {
  background: #6b7280;
  color: white;
}

.sync-dialog :deep(.p-calendar) {
  border-radius: 8px;
  border: 2px solid #e5e7eb;
  transition: all 0.2s ease;
}

.sync-dialog :deep(.p-calendar:focus-within) {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}
</style>
