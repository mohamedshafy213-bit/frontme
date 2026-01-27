<template>
    <Dialog
        v-model:visible="visible"
        modal
        :draggable="false"
        :style="{ width: '500px' }"
    >
        <template #header>
            <div class="flex w-full items-center justify-center">
                <span class="text-xl font-semibold">{{
                    $t("auth.login.totp")
                }}</span>
            </div>
        </template>
        <div v-if="!showRecoveryCodes" class="flex flex-col gap-6 items-center">
            <p class="text-lg text-gray-500 text-center">
                {{ $t("auth.login.totpDescription") }}
            </p>
            <div class="flex flex-col gap-4 items-center">
                <img
                    v-if="text !== ''"
                    :src="qrCode"
                    class="w-36 h-36 object-cover"
                    alt="QR Code"
                />
                <div
                    v-else
                    class="w-36 h-36 bg-gray-100 rounded-xl flex items-center justify-center"
                >
                    <div
                        class="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-500"
                    ></div>
                </div>
                <span
                    class="text-center text-gray-500 bg-gray-100 p-2 rounded-xl w-full"
                >
                    {{ $t("auth.login.totpManualDescription") }}
                    <span class="font-semibold">{{
                        $t("auth.login.totpGoogleAuthenticator")
                    }}</span>
                    <span class="inline-block mx-1">{{ $t("from") }}</span>
                    <a
                        href="https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2"
                        class="text-blue-500 font-semibold"
                        target="_blank"
                        >{{ $t("auth.login.totpPlayStore") }}</a
                    >
                    <span class="inline-block mx-1">{{ $t("or") }}</span>
                    <a
                        href="https://apps.apple.com/us/app/google-authenticator/id388497605"
                        class="text-blue-500 font-semibold"
                        target="_blank"
                        >{{ $t("auth.login.totpAppStore") }}</a
                    >
                </span>
            </div>
            <div class="flex flex-col gap-2 items-center w-full">
                <span class="text-center text-gray-500">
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
        <div v-else class="flex flex-col gap-6 items-center">
            <p class="text-lg text-gray-500 text-center">
                {{ $t("auth.login.totpRecoveryCodes") }}
            </p>
            <div class="flex flex-col gap-2 items-center w-full">
                <div class="flex gap-2 w-full">
                    <Textarea
                        :value="
                            userSettingsStore.setupData.recoveryCodes?.join(
                                ', '
                            ) || ''
                        "
                        readonly
                        class="flex-1"
                        rows="3"
                    />
                    <Button
                        @click="copyRecoveryCodes"
                        class="!p-2 bg-blue-500 hover:!bg-blue-600 text-white !border-none !shadow-none"
                        :aria-label="t('copy')"
                    >
                        <Copy class="w-4 h-4" />
                    </Button>
                </div>
            </div>
            <div class="flex flex-col gap-2 items-center w-full">
                <SecondaryButton
                    @click="visible = false"
                    class="w-full max-w-40"
                    >{{ t("cancel") }}</SecondaryButton
                >
            </div>
        </div>
    </Dialog>
</template>
<script setup>
import { useI18n } from "vue-i18n";
import { useUserSettingsStore } from "../../stores/userSettingsStore.js";
import { useQRCode } from "@vueuse/integrations/useQRCode";

const { t } = useI18n();
const toast = useToast();
const visible = defineModel("visible");
const userSettingsStore = useUserSettingsStore();
const text = shallowRef("");
const qrCode = useQRCode(text);
const code = ref("");
const invalid = ref(false);
const showRecoveryCodes = ref(false);
const verifyCode = async () => {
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
        await userSettingsStore.completeTwoFactorSetup(code.value);
        // Update localStorage to reflect TOTP is now enabled
        localStorage.setItem("useTotp", "true");
        showRecoveryCodes.value = true;
        //visible.value = false;
        toast.add({
            severity: "success",
            summary: t("auth.user.totpEnabled"),
            detail: t("auth.user.totpEnabledSuccess"),
            life: 3000,
        });
    } catch (error) {
        console.error("TOTP setup failed:", error);
    }
};

const copyRecoveryCodes = async () => {
    const codes = userSettingsStore.setupData.recoveryCodes?.join(", ") || "";
    try {
        await navigator.clipboard.writeText(codes);
        toast.add({
            severity: "success",
            summary: t("copied"),
            detail: t("recoveryCodesCopied"),
            life: 2000,
        });
    } catch (error) {
        console.error("Failed to copy recovery codes:", error);
        toast.add({
            severity: "error",
            summary: t("copyFailed"),
            detail: t("copyFailedDetail"),
            life: 3000,
        });
    }
};
watch(visible, (newVal) => {
    if (newVal) {
        userSettingsStore.requestTwoFactor().then(() => {
            text.value = userSettingsStore.setupData.qrCodeUri;
        });
    }
});
</script>
