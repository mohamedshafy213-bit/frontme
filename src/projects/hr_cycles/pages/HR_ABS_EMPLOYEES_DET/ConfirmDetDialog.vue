<template>
  <Dialog
    modal
    :class="containerClass"
    :header="dialogTitle"
    :style="{ width: '500px', maxWidth: '90vw' }"
    class="confirm-dialog"
  >
    <div class="flex flex-col gap-6 p-4">
      <!-- Icon and Main Message -->
      <div class="text-center">
        <div class="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
             :class="ResponseType === 1 ? 'bg-green-100' : 'bg-red-100'">
          <i :class="ResponseType === 1 ? 'pi pi-check-circle text-green-600' : 'pi pi-times-circle text-red-600'"
             class="text-2xl"></i>
        </div>
        
        <h3 class="text-xl font-bold text-slate-800 mb-2">
          {{ ResponseType === 1 ? 'تأكيد التصديق' : 'تأكيد الرفض' }}
        </h3>
        
        <p class="text-slate-600 text-base leading-relaxed">
          هل تريد {{ ResponseType === 1 ? 'تصديق' : 'رفض' }}
          <span class="font-semibold text-slate-800">
            {{ CATEGORY_ID === 1 ? 'الإجازة' : CATEGORY_ID === 2 ? 'المأمورية' : 'الطلب' }}
          </span>
          <span v-if="employeeName" class="text-blue-600 font-medium">
            للموظف {{ employeeName }}
          </span>
          ؟
        </p>
      </div>

      <!-- Notes Section -->
      <div class="mt-4">
        <label class="block text-sm font-medium text-slate-700 mb-2">
          ملاحظات (اختياري)
        </label>
        <Textarea
          v-model="notes"
          placeholder="أضف ملاحظاتك هنا..."
          :rows="3"
          class="w-full"
          :class="{
            'border-slate-300 focus:border-blue-500': true
          }"
        />
      </div>
    </div>

    <!-- Footer Buttons -->
      <div class="flex justify-between gap-3">
      
        <Button
          :severity="ResponseType === 1 ? 'success' : 'danger'  "
          :label="ResponseType === 1 ? 'تصديق' : 'رفض'"
          @click="confirm"
          class="px-6 py-2"
        />
        <Button
          severity="secondary"
          label="إلغاء"
          @click="cancel"
          class="px-6 py-2"
          outlined
        />
      </div>
  </Dialog>
</template>

<script setup>
import { defineEmits, computed, ref } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();

// Reactive notes variable
const notes = ref("");

const CATEGORY_ID = computed(() => {
  return Number(route.params.CATEGORY_ID);
});

const emit = defineEmits(["cancel", "confirm"]);
const confirm = () => {
  // Send notes if provided, otherwise send null
  const notesToSend = notes.value.trim() || null;
  emit("confirm", true, notesToSend);
};
const cancel = () => {
  emit("cancel", true);
};
const props = defineProps({
  ResponseType: {
    type: Number,
    required: true,
  },
  employeeName: {
    type: String,
    default: "",
  },
});

const dialogTitle = computed(() => {
  const action = props.ResponseType === 1 ? "تصديق" : "رفض";
  const categoryName = CATEGORY_ID.value === 1 ? "الإجازة" : CATEGORY_ID.value === 2 ? "المأمورية" : "الطلب";
  return `${action} ${categoryName}`;
});
</script>

<style scoped>
/* Dialog styling */
:deep(.confirm-dialog) {
  border-radius: 12px;
  overflow: hidden;
}

:deep(.confirm-dialog .p-dialog-header) {
  background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
  color: white;
  padding: 1.5rem;
  border-bottom: none;
}

:deep(.confirm-dialog .p-dialog-title) {
  font-size: 1.25rem;
  font-weight: 600;
}

:deep(.confirm-dialog .p-dialog-content) {
  padding: 0;
  background: white;
}

:deep(.confirm-dialog .p-dialog-footer) {
  background: #f8fafc;
  padding: 1.5rem;
  border-top: 1px solid #e2e8f0;
  border-radius: 0 0 12px 12px;
}

/* Button styling */
:deep(.confirm-dialog .p-button) {
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s ease;
}

:deep(.confirm-dialog .p-button:hover) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

:deep(.confirm-dialog .p-button.p-button-success) {
  background: linear-gradient(135deg, #059669 0%, #10b981 100%);
  border: none;
}

:deep(.confirm-dialog .p-button.p-button-danger) {
  background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%);
  border: none;
}

:deep(.confirm-dialog .p-button.p-button-secondary) {
  background: white;
  border: 2px solid #e2e8f0;
  color: #64748b;
}

:deep(.confirm-dialog .p-button.p-button-secondary:hover) {
  border-color: #cbd5e1;
  background: #f8fafc;
}

/* Responsive design */
@media (max-width: 640px) {
  :deep(.confirm-dialog) {
    width: 95vw !important;
    margin: 1rem;
  }
  
  :deep(.confirm-dialog .p-dialog-content) {
    padding: 1rem;
  }
  
  :deep(.confirm-dialog .p-dialog-footer) {
    padding: 1rem;
  }
}

/* Animation for icon */
.w-16.h-16 {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

/* Text styling */
.text-slate-800 {
  color: #1e293b;
}

.text-slate-600 {
  color: #475569;
}

.text-blue-600 {
  color: #2563eb;
}

/* Border and shadow effects */
.border-slate-200 {
  border-color: #e2e8f0;
}

.bg-slate-50 {
  background-color: #f8fafc;
}

/* Textarea styling */
:deep(.p-inputtextarea) {
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  padding: 0.75rem;
  font-size: 0.875rem;
  transition: all 0.2s ease;
  resize: vertical;
}

:deep(.p-inputtextarea:focus) {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  outline: none;
}

:deep(.p-inputtextarea::placeholder) {
  color: #94a3b8;
}
</style>


