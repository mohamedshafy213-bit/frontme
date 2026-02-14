<template>
    <div class="student-distribution-tab">
        <StudentDistributionPage />
    </div>
</template>

<script setup>
import StudentDistributionPage from "../studentDistribution/StudentDistributionPage.vue";
</script>

<style scoped>
.student-distribution-tab {
    padding-top: 1.5rem;
}

.student-distribution-tab :deep(.student-distribution-page) {
    padding: 0;
    background: transparent;
}

.student-distribution-tab :deep(.page-header) {
    display: none;
}
</style>

