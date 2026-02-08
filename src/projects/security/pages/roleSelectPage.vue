<template>
    <RoleSelectPopup
        v-model:visible="isOpen"
        :force-select="true"
        :navigate-on-success="true"
        redirect-path="/landing"
    />
</template>

<script setup>
import { ref } from "vue";
import RoleSelectPopup from "@/projects/security/components/RoleSelectPopup.vue";

const isOpen = ref(true);
</script>

