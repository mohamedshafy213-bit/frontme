<template>
    <Dialog
        v-model:visible="visible"
        :title="t('auth.user.disableTotp')"
        :subtitle="t('auth.user.disableTotpSubtitle')"
        icon="ShieldX"
    >
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="password">{{ t("password") }}</label>
                <InputTextValid name="password" type="password" />
            </div>
            <div class="flex flex-col gap-1 w-full items-center">
                <span class="text-center text-gray-500 dark:text-gray-400">
                    {{ $t("auth.login.totpCode") }}
                </span>
                <InputOtp v-model="code" :length="6" :invalid="invalid" />
            </div>
            <div class="flex flex-row items-center justify-center gap-3 w-full">
                <SecondaryButton
                    @click="visible = false"
                    class="w-full max-w-40"
                    >{{ t("cancel") }}</SecondaryButton
                >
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
    </Dialog>
</template>
<script setup>
import { useI18n } from "vue-i18n";
import { useUserSettingsStore } from "../../stores/userSettingsStore.js";
import * as yup from "yup";
const { t } = useI18n();
const toast = useToast();
const visible = defineModel("visible");
const userSettingsStore = useUserSettingsStore();
const code = ref("");
const invalid = ref(false);
const schema = yup.object({
    password: yup
        .string()
        .required(t("validation.passwordRequired"))
        .min(6, t("validation.passwordMinLength"))
        .label("password"),
});
const { handleSubmit } = useForm({
    validationSchema: schema,
});

const verifyCode = handleSubmit(async (values) => {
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

    try {
        await userSettingsStore.cancelTwoFactorSetup(
            values.password,
            code.value
        );
        // Update localStorage to reflect TOTP is now disabled
        localStorage.setItem("useTotp", "false");
        visible.value = false;
        toast.add({
            severity: "success",
            summary: t("auth.user.totpDisabled"),
            detail: t("auth.user.totpDisabledSuccess"),
            life: 3000,
        });
    } catch (error) {
        console.error("TOTP disable failed:", error);
    }
});
</script>
