import { defineStore } from "pinia";
// import CryptoJS from "crypto-js";
import { apiPost, apiGet } from "@/utilities/fetchApi.js";
import { useRouter } from "vue-router";
import { useBaseStore } from "@/stores/baseStore";

export const useUserSettingsStore = defineStore("userSettings", {
    state: () => ({
        key: "82f2ceed4c503896c8a291e560bd4325", // change to your key
        iv: "sinasinasisinaaa", // change to your iv
        apiKey: "123xxxyyyzzz@#$KF/*51h!", // change to your api key
        loading: false,
        identityServerUrl: import.meta.env.VITE_IDENTITY_URL,
        secApiUrl: import.meta.env.VITE_SEC_URL,
        router: useRouter(),
        baseStore: useBaseStore(),
        setupData: null,
    }),

    // Actions: Functions to execute side effects and update the state
    actions: {
        async changePassword(passwordData) {
            const data = {
                oldPassword: passwordData.oldPassword,
                newPassword: passwordData.password,
                confirmPassword: passwordData.passwordConfirmation,
            };
            await apiPost("/auth/change-password", data, false);
        },
        async requestTwoFactor() {
            const data = {};
            const response = await apiPost("/auth/totp/setup", data, false);
            this.setupData = response.data.data.setup;
        },
        async completeTwoFactorSetup(code) {
            const data = {
                totpcode: code,
            };
            await apiPost("/auth/totp/setup", data, false);
        },
        async cancelTwoFactorSetup(password, code) {
            const data = {
                password: password,
                code: code,
            };
            await apiPost("/auth/totp/disable", data, false);
        },
    },
});
