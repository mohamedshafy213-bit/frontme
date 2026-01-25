<template>
    <div
        class="flex flex-col gap-6 p-4 h-full bg-white rounded-2xl dark:bg-surface-900 mt-4"
    >
        <!-- Page Header -->
        <div class="flex flex-col gap-2">
            <h1
                class="text-2xl font-bold text-surface-900 dark:text-surface-100"
            >
                {{ t("auth.user.settings") }}
            </h1>
            <p class="text-surface-600 dark:text-surface-400">
                {{ t("auth.user.settingsDescription") }}
            </p>
        </div>

        <!-- User Information Display -->
        <div
            class="flex flex-col gap-4 p-6 bg-surface-50 dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700"
        >
            <div class="flex justify-between items-center gap-3">
                <div class="flex items-center gap-2">
                    <User
                        class="w-5 h-5 text-surface-600 dark:text-surface-400"
                    />
                    <h2
                        class="text-lg font-semibold text-surface-900 dark:text-surface-100"
                    >
                        {{ t("auth.user.userInformation") }}
                    </h2>
                </div>
                <Button
                    class="!p-2 text-sm gap-2"
                    @click="showChangePasswordDialog = true"
                    aria-label="Change Password"
                >
                    <Key class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("auth.user.changePassword") }}
                    </span>
                </Button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="flex gap-2">
                    <span
                        class="text-sm font-medium text-surface-600 dark:text-surface-400"
                        >Email:</span
                    >
                    <span
                        class="text-sm text-surface-900 dark:text-surface-100"
                        >{{ userData?.email || "N/A" }}</span
                    >
                </div>
                <div class="flex gap-2">
                    <span
                        class="text-sm font-medium text-surface-600 dark:text-surface-400"
                        >Username:</span
                    >
                    <span
                        class="text-sm text-surface-900 dark:text-surface-100"
                        >{{ userData?.username || "N/A" }}</span
                    >
                </div>
                <div class="flex gap-2">
                    <span
                        class="text-sm font-medium text-surface-600 dark:text-surface-400"
                        >First Name:</span
                    >
                    <span
                        class="text-sm text-surface-900 dark:text-surface-100"
                        >{{ userData?.firstName || "N/A" }}</span
                    >
                </div>
                <div class="flex gap-2">
                    <span
                        class="text-sm font-medium text-surface-600 dark:text-surface-400"
                        >Last Name:</span
                    >
                    <span
                        class="text-sm text-surface-900 dark:text-surface-100"
                        >{{ userData?.lastName || "N/A" }}</span
                    >
                </div>
                <div class="flex gap-2">
                    <span
                        class="text-sm font-medium text-surface-600 dark:text-surface-400"
                        >Status:</span
                    >
                    <span
                        class="text-sm text-surface-900 dark:text-surface-100"
                    >
                        {{ userData?.isActive ? t("active") : t("inactive") }}
                    </span>
                </div>
                <div class="flex gap-2">
                    <span
                        class="text-sm font-medium text-surface-600 dark:text-surface-400"
                        >Roles:</span
                    >
                    <span
                        class="text-sm text-surface-900 dark:text-surface-100"
                    >
                        {{ userData?.roles?.join(", ") || "N/A" }}
                    </span>
                </div>
            </div>
        </div>

        <!-- TOTP Section -->
        <div
            v-if="baseStore.currentPathPermissions.includes('totp')"
            class="flex flex-col gap-4 p-6 bg-surface-50 dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700"
        >
            <div class="flex items-center gap-3">
                <Shield
                    class="w-5 h-5 text-surface-600 dark:text-surface-400"
                />
                <h2
                    class="text-lg font-semibold text-surface-900 dark:text-surface-100"
                >
                    {{ t("auth.user.twoFactorSettings") }}
                </h2>
            </div>
            <p class="text-sm text-surface-600 dark:text-surface-400">
                {{ t("auth.user.twoFactorSettingsDescription") }}
            </p>

            <!-- TOTP Status -->
            <div
                class="flex justify-between items-center gap-3 p-4 bg-surface-100 dark:bg-surface-700 rounded-lg"
            >
                <div class="flex items-center gap-2">
                    <div
                        class="w-3 h-3 rounded-full"
                        :class="isTotpEnabled ? 'bg-green-500' : 'bg-red-500'"
                    ></div>
                    <span
                        class="text-sm font-medium text-surface-900 dark:text-surface-100"
                    >
                        {{
                            isTotpEnabled
                                ? t("auth.user.totpEnabled")
                                : t("auth.user.totpDisabled")
                        }}
                    </span>
                </div>
                <div class="flex gap-3">
                    <Button
                        v-if="!isTotpEnabled"
                        @click="showTotpDialog = true"
                        class="!p-2 text-sm !bg-green-500 text-white !border-green-500 hover:!bg-green-600 hover:border-green-600"
                    >
                        <Shield class="w-4 h-4" />
                        <span class="font-semibold">
                            {{ $t("auth.user.enableTotp") }}
                        </span>
                    </Button>
                    <Button
                        v-else
                        @click="showCancelTotpDialog = true"
                        class="!p-2 text-sm !bg-red-500 text-white !border-red-500 hover:!bg-red-600 hover:border-red-600"
                        severity="danger"
                    >
                        <ShieldX class="w-4 h-4" />
                        <span class="font-semibold">
                            {{ $t("auth.user.disableTotp") }}
                        </span>
                    </Button>
                </div>
            </div>

            <!-- TOTP Actions -->
        </div>
    </div>

    <!-- Change Password Dialog -->
    <ChangePasswordDialog
        v-model:visible="showChangePasswordDialog"
        :userId="userData?.id"
    />

    <!-- Enable TOTP Dialog -->
    <TotpDialog v-model:visible="showTotpDialog" />

    <!-- Disable TOTP Dialog -->
    <CancelTotpDialog v-model:visible="showCancelTotpDialog" />
</template>

<script setup>
import { ref, computed } from "vue";
import { useI18n } from "vue-i18n";
import ChangePasswordDialog from "./changePasswordDialog.vue";
import TotpDialog from "./totpDialog.vue";
import CancelTotpDialog from "./cancelTotpDialog.vue";
import { useBaseStore } from "@/stores/baseStore";
const baseStore = useBaseStore();
const { t } = useI18n();
// Dialog visibility states
const showChangePasswordDialog = ref(false);
const showTotpDialog = ref(false);
const showCancelTotpDialog = ref(false);

// Get user data from localStorage
const userData = computed(() => {
    try {
        const userStr = localStorage.getItem("user");
        console.log(userStr);
        return userStr ? JSON.parse(userStr).data : null;
    } catch (error) {
        console.error("Error parsing user data from localStorage:", error);
        return null;
    }
});

// Check TOTP status from localStorage
const isTotpEnabled = computed(() => {
    const useTotp = localStorage.getItem("useTotp");
    return useTotp === "true";
});
</script>
