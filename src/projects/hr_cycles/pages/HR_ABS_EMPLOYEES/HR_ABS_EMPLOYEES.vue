<template>
  <div class="flex flex-col w-full">
    <div>
      <!-- Admin View -->
      <LeaveRequestsGridAdmin
        v-if="isAdminUser"
        v-model="formData"
      />
      <!-- Regular User View -->
      <LeaveRequestsGrid
        v-else
        v-model="formData"
      />
    </div>
  </div>

  <Toolbar style="padding: 0.4rem">
    <template #start> </template>
    <template #end>
      <div class="flex w-full gap-4"></div>
    </template>
  </Toolbar>
</template>

<script setup>

import { ref, computed } from "vue";
import { useRoute } from "vue-router";
import LeaveRequestsGrid from "./LeaveRequestsGrid.vue";
import LeaveRequestsGridAdmin from "./LeaveRequestsGridAdmin.vue";

const route = useRoute();

// Form data structure
const formData = ref({
  fromDate: null,
  toDate: null,
  daysCount: null,
  requestDate: null,
  departmentName: null,
});

// Check if user is admin based on route
const isAdminUser = computed(() => {
  // Check route meta for admin flag
  return route.meta?.isAdmin === true;
});

</script>

<style scoped>
/* Add any parent-specific styles here */
</style>
