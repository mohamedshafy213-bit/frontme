<template>
    <div
        :class="[
            'relative w-[500px] backdrop-blur-xl bg-white/80 dark:bg-slate-800/80 rounded-3xl shadow-2xl border border-white/20 dark:border-gray-700/50 py-12 px-8 space-y-8',
        ]"
    >
        <div
            class="absolute -top-4 left-1/2 transform -translate-x-1/2 flex items-center gap-3 bg-white/90 dark:bg-gray-800/90 rounded-full px-4 py-2 shadow-lg dark:shadow-purple-500/10 border border-white/20 dark:border-gray-700/50"
        >
            <!-- Theme Toggle -->
            <ThemeSwitch />

            <!-- Language Toggle -->
            <div class="flex items-center">
                <I18nSwitch />
            </div>
        </div>
        <div class="flex flex-col gap-6 items-center">
            <div class="flex flex-col gap-2 items-center w-full">
                <span class="text-center text-gray-500 dark:text-gray-400">
                    {{ $t("auth.login.totpCode") }}
                </span>
                <InputOtp v-model="code" :length="6" :invalid="invalid" />
            </div>
            <div class="flex flex-col gap-2 items-center w-full">
                <Button
                    class="!p-2 w-full text-sm bg-surface-950 dark:bg-surface-100 text-white dark:text-black flex items-center gap-2 !border-none !shadow-none hover:!bg-surface-700 dark:hover:!bg-surface-200"
                    aria-label="Submit"
                    @click="verifyCode"
                >
                    <span class="font-semibold">{{
                        $t("auth.login.totpVerify")
                    }}</span>
                </Button>
            </div>
        </div>
    </div>
</template>
<script setup>
import { useI18n } from "vue-i18n";
import { useAuthStore } from "../../stores/authStore.js";
const { t } = useI18n();
const toast = useToast();
const authStore = useAuthStore();
const code = ref("");
const invalid = ref(false);
const verifyCode = () => {
    if (code.value.length !== 6) {
        toast.add({
            severity: "error",
            summary: t("auth.login.totpCodeError"),
            detail: t("auth.login.totpCodeErrorDetail"),
            life: 3000,
        });
        invalid.value = true;
        return;
    }
    authStore.loginTwoFactor(code.value);
};
</script>
