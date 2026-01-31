<template>
  <div class="min-h-full w-full bg-gradient-to-br from-slate-50 to-blue-50 p-1">
    <div class="">
      <!-- Top Bar with Logo and Actions -->
      <div class="bg-white rounded-2xl shadow-lg border border-slate-200 mb-1 overflow-hidden">
        <div class="p-2">
          <div class="flex items-center justify-between gap-6">
            <!-- Logo Section -->
            <div class="flex items-center gap-3">
              <div class="w-10 h-6 bg-green-100 rounded-lg flex items-center justify-center">
                <i class="pi pi-list text-green-600 text-lg"></i>
              </div>
              <div>
                <h1 class="text-base font-bold text-slate-800">
                  {{ pageTitle }}
                </h1>
                <p class="text-slate-600 text-xs">
                  {{ pageDescription }}
                </p>
              </div>
            </div>
            <!-- Action Buttons -->
            <div class="flex items-center gap-2">
              <Button
                v-if="catId == 4"
                @click="openSyncDialog"
                class="rounded-lg transition-colors flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
              >
                <i class="pi pi-sync text-sm"></i>
                <span>مزامنة تقارير الكفاية لجميع الموظفين</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content Body -->
      <div class="flex-1">
        <!-- Special layout for category 4 (تقرير الكفاية) -->
        <div v-if="catId === 4" class="flex gap-3 h-full">
          <!-- Groups Section -->
          <div class="flex-1">
            <HrAgazaGroups></HrAgazaGroups>
          </div>
          
          <!-- Steps Section -->
          <div class="flex-1">
            <HrAgazaStebs 
              :showEvaluationItemsButton="catId == 4"
              :hasSelectedGroup="hasSelectedGroup"
              @openGroupItemsDialog="openGroupItemsDialog"
            ></HrAgazaStebs>
          </div>
        </div>

        <!-- Default layout for other categories -->
        <div v-else class="flex relative flex-row gap-3 pr-5 w-full p-4">
          <div class="flex w-full pt-2 transition-all duration-300" style="height: 70%;" :style="{width: groupwidth() + '%' }">
            <HrAgazaGroups></HrAgazaGroups>
          </div>

          <div class="flex w-full pt-2 transition-all duration-300" :style="{ width: curwidth() + '%' }">
            <HrAgazaStebs></HrAgazaStebs>
          </div>
        </div>
      </div>
    </div>

    <!-- Group Items Dialog -->
    <Dialog
      v-model:visible="groupItemsDialogVisible"
      :header="'عناصر التقييم'"
      :modal="true"
      :closable="true"
      :dismissableMask="true"
      :style="{ width: '80vw' }"
      class="group-items-dialog"
    >
      <template #header>
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <i class="pi pi-list text-blue-600"></i>
            </div>
            <h2 class="text-xl font-bold text-white">عناصر التقييم</h2>
          </div>
      
        </div>
      </template>
      <div class="h-full flex flex-col">
        <HrAgazaGroupItem @closeDialog="groupItemsDialogVisible = false"></HrAgazaGroupItem>
      </div>
    </Dialog>

    <!-- Sync Reports Dialog -->
    <SyncReportsDialog 
      v-model:visible="syncDialogVisible"
      @close="syncDialogVisible = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import HrAgazaGroups from './HR_AGAZA_GROUP/Grid.vue'
import HrAgazaStebs from './HR_AGAZA_STEPS/Grid.vue'
import HrAgazaGroupItem from './HR_KFAIA_GROUP_ITEMS/Grid.vue'
import SyncReportsDialog from './SyncReportsDialog.vue'
import { useHrAgazaGroupStore } from "@/projects/hr_cycles/stores/hrAgazaGroupStore";
import { useBaseStore } from "@/stores/baseStore";
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'

const hrAgazaGroupStore = useHrAgazaGroupStore();
const baseStore = useBaseStore();

const groupItemsDialogVisible = ref(false)
const syncDialogVisible = ref(false)

const openGroupItemsDialog = () => {
  if (hasSelectedGroup.value) {
    groupItemsDialogVisible.value = true
  }
}

const openSyncDialog = () => {
  syncDialogVisible.value = true
}

const hasSelectedGroup = computed(() => {
  return hrAgazaGroupStore.getAgazaRequestGroupSelected() && 
         Object.keys(hrAgazaGroupStore.getAgazaRequestGroupSelected()).length > 0
})

const curwidth = () => {
  return 50
}

const groupwidth = () => {
  return 50
}

const catId = computed(() => {
  return Number(route.params.catId)
})

// Dynamic page title and description based on catId
const pageTitle = computed(() => {
  switch (catId.value) {
    case 1:
      return "إدارة طلبات الإجازات";
    case 2:
      return "إدارة طلبات المأمورية";
    case 3:
      return "إدارة طلبات العيادة";
    case 4:
      return "تقرير الكفاية";
    default:
      return "إدارة الطلبات";
  }
});

const pageDescription = computed(() => {
  switch (catId.value) {
    case 1:
      return "عرض وإدارة طلبات الإجازات والمجموعات في النظام";
    case 2:
      return "عرض وإدارة طلبات المأمورية والمجموعات في النظام";
    case 3:
      return "عرض وإدارة طلبات العيادة والمجموعات في النظام";
    case 4:
      return "عرض وإدارة تقرير الكفاية والمجموعات في النظام";
    default:
      return "عرض وإدارة الطلبات والمجموعات في النظام";
  }
});

const route = useRoute()

onMounted(async () => {
  // Get emp_serial from baseStore user or localStorage
  let userInfo = baseStore.user;
  if (!userInfo) {
    userInfo = JSON.parse(localStorage.getItem("userInfo") || 'null');
  }
  if (!userInfo) {
    userInfo = JSON.parse(localStorage.getItem("user") || '{}');
  }
  hrAgazaGroupStore.emp_serial = userInfo?.EMP_SERIAL || userInfo?.emp_serial || null;
  
  console.log("emp_serial set to:", hrAgazaGroupStore.emp_serial);
  console.log("userInfo:", userInfo);
 
  // Load lookup data once for both child components
  try {
    await hrAgazaGroupStore.GetLookupData();
  } catch (error) {
    console.error("Error loading lookup data:", error);
  }
});
</script>

<style scoped>
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.5s ease-in-out;
}
.fade-enter, .fade-leave-to {
  opacity: 0;
}

/* Group Items Dialog Styling */
:deep(.group-items-dialog .p-dialog) {
  border-radius: 1rem;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  border: 1px solid #e2e8f0;
}

:deep(.group-items-dialog .p-dialog-header) {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  border-radius: 1rem 1rem 0 0;
  padding: 1.5rem;
  border: none;
}

:deep(.group-items-dialog .p-dialog-title) {
  font-size: 1.25rem;
  font-weight: 600;
  color: white;
}

:deep(.group-items-dialog .p-dialog-header-icon) {
  color: white;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 0.5rem;
  padding: 0.5rem;
  transition: all 0.2s ease;
}

:deep(.group-items-dialog .p-dialog-header-icon:hover) {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.05);
}

:deep(.group-items-dialog .p-dialog-content) {
  padding: 0;
  background: #f8fafc;
  border-radius: 0 0 1rem 1rem;
  height: calc(90vh - 100px);
  overflow: hidden;
}

:deep(.group-items-dialog .p-dialog-content .h-full) {
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>


