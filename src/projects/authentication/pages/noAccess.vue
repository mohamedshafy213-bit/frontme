<template>
    <div class="flex flex-col gap-4 items-center justify-center h-full w-full">
        <h1 class="text-2xl font-bold">{{ t("auth.noAccess") }}</h1>
        <Button @click="authStore.navigateToBasePage()">{{
            t("auth.navigateToBasePage")
        }}</Button>
        <Button @click="authStore.logout()">{{ t("auth.logout") }}</Button>
    </div>
</template>
<script setup>
import { useI18n } from "vue-i18n";
import { useAuthStore } from "../stores/authStore";
const authStore = useAuthStore();
const { t } = useI18n();
</script>
<style scoped></style>
