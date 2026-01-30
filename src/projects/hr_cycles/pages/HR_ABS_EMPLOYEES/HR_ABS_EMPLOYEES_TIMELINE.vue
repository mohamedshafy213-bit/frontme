<template>
  <Dialog
    dir="rtl"
    v-model:visible="props.showTimeLine"
    modal
    :header="header"
    :closable="true"
    :style="{ width: '70vw', maxWidth: '900px' }"
    class="timeline-dialog"
  >
    <div class="dialog-content ">
      <Timeline
        :value="Timeline_DATA"
        align="right"
        class="customized-timeline"
      >
        <template #opposite="slotProps">
          <div class="timeline-date">
            <div class="date-card">
              <i class="pi pi-calendar date-icon"></i>
              <span class="date-text">{{
                slotProps.item.DECTION_DATE.split(" ")[0]
              }}</span>
            </div>
          </div>
        </template>

        <template #content="slotProps">
          <div class="timeline-content ">
            <div class="content-card">
              <div class="profile-section">
                <div class="profile-pic-wrapper">
                  <img
                    :src="
                      slotProps.item.PROFILE_PIC ||
                      '@/assets/images/emptyUser.jpg'
                    "
                    alt="User Avatar"
                    class="profile-pic"
                  />
                </div>
                <div class="employee-info">
                  <h4 class="employee-name">
                    {{ slotProps.item.EMP_DEMAND_APPROVAL_NAME.EmployeeName }}
                    <span v-if="slotProps.item.STEP_NAME" class="step-name">
                      ({{ slotProps.item.STEP_NAME }})
                    </span>
                  </h4>
                </div>
              </div>
              <div v-if="slotProps.item.NOTES" class="notes-section">
                <p class="notes-text">
                  <i class="pi pi-comment"></i> {{ slotProps.item.NOTES }}
                </p>
              </div>
            </div>
          </div>
        </template>

        <template #marker="slotProps">
          <div
            class="timeline-marker"
            :style="{ backgroundColor: slotProps.item.color || '#6366f1' }"
          >
            <i
              :class="slotProps.item.icon || 'pi pi-check'"
              class="marker-icon"
            ></i>
          </div>
        </template>
      </Timeline>
    </div>

    <div class="dialog-footer">
      <Button
        label="إغلاق"
        icon="pi pi-times"
        @click="CloseDialoge"
        class="close-button"
        severity="secondary"
      />
    </div>
  </Dialog>
</template>

<script setup>
import { defineEmits, ref } from "vue";
import Timeline from "primevue/timeline";
import axios from "@/axios";

const emit = defineEmits(["closeDialog"]);

const props = defineProps({
  showTimeLine: { type: Boolean, default: false },
  header: { type: String, default: "مراحل الأجازة" },
  currRow: { type: Object },
});

const Timeline_DATA = ref([]);

const GET_Timeline_DATA = function () {
  axios
    .get(`/HR_ABS_EMPLOYEES/GET_Timeline_DATA/${props.currRow.REQUEST_ID}`)
    .then((response) => {
      Timeline_DATA.value = response.data;
    });
};

GET_Timeline_DATA();

const CloseDialoge = function () {
  emit("closeDialog");
};
</script>

<style scoped>
.timeline-dialog :deep(.p-dialog-header) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px 12px 0 0;
  padding: 1.5rem 2rem;
}

.timeline-dialog :deep(.p-dialog-header .p-dialog-title) {
  font-size: 1.5rem;
  font-weight: 600;
}

.timeline-dialog :deep(.p-dialog-content) {
  padding: 0;
  background: #f8fafc;
}

.dialog-content {
  padding: 2rem;
  max-height: 70vh;
  overflow-y: auto;
}

.customized-timeline {
  background: transparent;
  padding: 0;
}

.customized-timeline :deep(.p-timeline-event-connector) {
  background: linear-gradient(to bottom, #e5e7eb, #d1d5db);
  width: 3px;
}

.timeline-date {
  margin-left: 2rem;
  display: flex;
  justify-content: center;
}

.date-card {
  background: white;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 0.25rem;
  border: 1px solid #e5e7eb;
}

.date-icon {
  color: #6366f1;
  font-size: 1rem;
}

.date-text {
  font-size: 0.95rem;
  font-weight: 600;
  color: #374151;
  white-space: nowrap;
}

.timeline-content {
  margin-right: 2rem;
}

.content-card {
  background: white;
  border-radius: 8px;
  padding: 0.75rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
}

.profile-section {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.profile-pic-wrapper {
  position: relative;
}

.profile-pic {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e5e7eb;
}

.employee-info {
  flex: 1;
}

.employee-name {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
}

.step-name {
  font-size: 0.875rem;
  font-weight: 500;
  color: #6366f1;
  margin-right: 0.5rem;
}

.employee-role {
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 500;
}

.notes-section {
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid #e5e7eb;
}

.notes-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #6366f1;
  margin-bottom: 0.5rem;
}

.notes-label i {
  font-size: 1rem;
}

.notes-text {
  margin: 0;
  font-size: 0.875rem;
  color: #4b5563;
  line-height: 1.6;
  padding: 0.5rem;
  background: #f9fafb;
  border-radius: 6px;
  border-right: 3px solid #6366f1;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 25px;
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status-approved {
  background: linear-gradient(135deg, #10b981, #065f46);
  color: white;
}

.status-pending {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: white;
}

.status-rejected {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
}

.status-default {
  background: linear-gradient(135deg, #6b7280, #4b5563);
  color: white;
}

.status-icon {
  font-size: 1rem;
}

.timeline-marker {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  color: white;
  font-size: 1rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border: 2px solid white;
}

.marker-icon {
  font-weight: bold;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

.dialog-footer {
  padding: 1.5rem 2rem;
  background: white;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: center;
}

.close-button {
  padding: 0.75rem 2rem;
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.close-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* Scrollbar styling */
.dialog-content::-webkit-scrollbar {
  width: 8px;
}

.dialog-content::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 4px;
}

.dialog-content::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 4px;
}

.dialog-content::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #5a67d8, #6b46c1);
}

/* Responsive Design */
@media screen and (max-width: 768px) {
  .timeline-dialog {
    width: 95vw !important;
    max-width: none !important;
  }

  .dialog-content {
    padding: 1rem;
  }

  .timeline-date {
    margin-left: 0.5rem;
  }

  .timeline-content {
    margin-right: 0.5rem;
  }

  .content-card {
    padding: 1rem;
  }

  .profile-section {
    flex-direction: column;
    text-align: center;
    gap: 0.75rem;
  }

  .employee-name {
    font-size: 1.1rem;
  }

  .timeline-marker {
    width: 3rem;
    height: 3rem;
    font-size: 1.25rem;
  }

  .date-card {
    padding: 0.5rem 1rem;
  }

  .date-text {
    font-size: 0.875rem;
  }
}

@media screen and (max-width: 480px) {
  .customized-timeline :deep(.p-timeline-event) {
    flex-direction: column;
  }

  .customized-timeline :deep(.p-timeline-event-opposite) {
    margin-bottom: 1rem;
  }

  .profile-pic {
    width: 50px;
    height: 50px;
  }

  .employee-name {
    font-size: 1rem;
  }
}
</style>

