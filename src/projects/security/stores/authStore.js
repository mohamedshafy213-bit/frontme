import { defineStore } from "pinia";
// import CryptoJS from "crypto-js";
import { apiPost, apiGet } from "@/utilities/fetchApi.js";
import { useRouter } from "vue-router";
import { useBaseStore } from "@/stores/baseStore";
import { REGEX_PATTERNS } from "@/utilities/validations.js";

export const useAuthStore = defineStore("auth", {
    state: () => ({
        loading: false,
        authParams: {
            username: "",
            password: "",
        },
        baseStore: useBaseStore(),
    }),

    // Actions: Functions to execute side effects and update the state
    actions: {
        // aesEncrypt(txt) {
        //     const cipher = CryptoJS.AES.encrypt(txt, CryptoJS.enc.Utf8.parse(this.key), {
        //         iv: CryptoJS.enc.Utf8.parse(this.iv),
        //         mode: CryptoJS.mode.CBC,
        //       });
        //       return cipher.toString();
        // },

        async login(authParams) {
            this.loading = true;
            this.authParams = authParams;
            const data = {
                userIdentifier: authParams.username,
                password: authParams.password,
            };
            await apiPost("/auth/login", data, false)
                .then(async (response) => {
                    localStorage.setItem(
                        "accessToken",
                        response.data.data.accessToken
                    );
                    localStorage.setItem("useTotp", response.data.data.useTotp);
                    if (
                        response.data.data.useTotp === false &&
                        response.data.data.accessToken !== ""
                    ) {
                        this.baseStore.getUserPages();
                        this.baseStore.getUser();
                    } else if (
                        response.data.data.accessToken === "" &&
                        response.data.data.useTotp === true
                    ) {
                        this.router.push("/login/two-factor");
                    }
                })
                .catch((error) => {
                    console.log(error);
                    this.loading = false;
                });
        },
        async loginTwoFactor(code) {
            const data = {
                userIdentifier: this.authParams.username,
                password: this.authParams.password,
                totpcode: code,
            };
            await apiPost("/auth/totp/login", data, false)
                .then(async (response) => {
                    localStorage.setItem(
                        "accessToken",
                        response.data.data.accessToken
                    );
                    localStorage.setItem("useTotp", response.data.data.useTotp);
                    if (response.data.data.accessToken !== "") {
                        this.baseStore.getUserPages();
                        this.baseStore.getUser();
                    } else if (
                        response.data.data.accessToken === "" &&
                        response.data.data.useTotp === true
                    ) {
                        this.router.push("/login/two-factor");
                    }
                })
                .catch((error) => {
                    localStorage.removeItem("accessToken");
                    localStorage.removeItem("useTotp");
                    localStorage.removeItem("sections");
                    localStorage.removeItem("user");
                    this.router.push("/login");
                    console.log(error);
                    this.loading = false;
                });
        },
        gotoModule(path) {
            window.location.href = path;
        },
    },
});
