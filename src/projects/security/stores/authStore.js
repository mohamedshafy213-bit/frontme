import { defineStore } from "pinia";
import axios from "axios";
import { apiPost, apiGet } from "@/utilities/fetchApi.js";
import { useRouter } from "vue-router";
import { useBaseStore } from "@/stores/baseStore";
import { REGEX_PATTERNS } from "@/utilities/validations.js";

// Keycloak configuration
const KEYCLOAK_CONFIG = {
    // Default points to production Keycloak host; keep fallback aligned with .env
    baseUrl: import.meta.env.VITE_KEYCLOAK_URL || 'https://www.isd-sis.mil/authentication',
    realm: import.meta.env.VITE_KEYCLOAK_REALM || 'master',
    clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'sis',
};

export const useAuthStore = defineStore("auth", {
    state: () => ({
        loading: false,
        authParams: {
            username: "",
            password: "",
        },
        baseStore: useBaseStore(),
        userInfo: null,
    }),

    // Actions: Functions to execute side effects and update the state
    actions: {
        // Decode JWT token to extract user info
        decodeToken(token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                return payload;
            } catch (error) {
                console.error('Error decoding token:', error);
                return null;
            }
        },

        // Keycloak login
        async loginWithKeycloak(authParams) {
            this.loading = true;
            this.authParams = authParams;

            const url = `${KEYCLOAK_CONFIG.baseUrl}/realms/${KEYCLOAK_CONFIG.realm}/protocol/openid-connect/token`;

            // Prepare form data for Keycloak
            const params = new URLSearchParams();
            params.append('grant_type', 'password');
            params.append('client_id', KEYCLOAK_CONFIG.clientId);
            params.append('username', authParams.username);
            params.append('password', authParams.password);
            params.append('scope', 'openid profile');

            try {
                const response = await axios.post(url, params, {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                });

                const accessToken = response.data.access_token;
                const refreshToken = response.data.refresh_token;

                // Store tokens
                localStorage.setItem("accessToken", accessToken);
                localStorage.setItem("token", accessToken); // For compatibility with other stores
                localStorage.setItem("refreshToken", refreshToken);

                // Decode token to get user info
                const payload = this.decodeToken(accessToken);
                console.log('Decoded Token Payload:', payload);

                // Store user info from token
                if (payload) {
                    // Get emp_serial from USER_CODE (uppercase) or other possible claim names
                    const empSerial = payload.USER_CODE || payload.user_code || payload.emp_serial || payload.sub;
                    
                    const userInfo = {
                        EMP_SERIAL: empSerial,
                        emp_serial: empSerial,
                        username: payload.preferred_username || authParams.username,
                        email: payload.email,
                        name: payload.name || payload.given_name,
                        ...payload
                    };
                    localStorage.setItem("userInfo", JSON.stringify(userInfo));
                    this.userInfo = userInfo;
                }

                // Set useTotp to false since Keycloak handles 2FA
                localStorage.setItem("useTotp", "false");

                // Load user pages and user data
                // await this.baseStore.getUserPages();
                await this.baseStore.getUser();

                this.loading = false;
                return { success: true, accessToken };

            } catch (error) {
                console.error('Keycloak login failed:', error.response ? error.response.data : error.message);
                this.loading = false;
                throw error;
            }
        },

        // Original login method (kept for fallback)
        async login(authParams) {
            // Use Keycloak login by default
            return this.loginWithKeycloak(authParams);
        },

        // Refresh token using Keycloak
        async refreshKeycloakToken() {
            const refreshToken = localStorage.getItem("refreshToken");
            if (!refreshToken) {
                throw new Error("No refresh token available");
            }

            const url = `${KEYCLOAK_CONFIG.baseUrl}/realms/${KEYCLOAK_CONFIG.realm}/protocol/openid-connect/token`;

            const params = new URLSearchParams();
            params.append('grant_type', 'refresh_token');
            params.append('client_id', KEYCLOAK_CONFIG.clientId);
            params.append('refresh_token', refreshToken);

            try {
                const response = await axios.post(url, params, {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                });

                const accessToken = response.data.access_token;
                const newRefreshToken = response.data.refresh_token;

                localStorage.setItem("accessToken", accessToken);
                localStorage.setItem("token", accessToken);
                localStorage.setItem("refreshToken", newRefreshToken);

                return accessToken;
            } catch (error) {
                console.error('Token refresh failed:', error);
                this.logout();
                throw error;
            }
        },

        // Logout from Keycloak
        async logout() {
            const refreshToken = localStorage.getItem("refreshToken");
            
            if (refreshToken) {
                const url = `${KEYCLOAK_CONFIG.baseUrl}/realms/${KEYCLOAK_CONFIG.realm}/protocol/openid-connect/logout`;

                const params = new URLSearchParams();
                params.append('client_id', KEYCLOAK_CONFIG.clientId);
                params.append('refresh_token', refreshToken);

                try {
                    await axios.post(url, params, {
                        headers: {
                            'Content-Type': 'application/x-www-form-urlencoded'
                        }
                    });
                } catch (error) {
                    console.error('Keycloak logout failed:', error);
                }
            }

            // Clear all stored data
            localStorage.removeItem("accessToken");
            localStorage.removeItem("token");
            localStorage.removeItem("refreshToken");
            localStorage.removeItem("useTotp");
            localStorage.removeItem("userInfo");
            localStorage.removeItem("user");
            localStorage.removeItem("sections");

            this.userInfo = null;
            this.router.push("/login");
        },

        async loginTwoFactor(code) {
            const data = {
                userIdentifier: this.authParams.username,
                password: this.authParams.password,
                totpcode: code,
            };
            await apiPost("/auth/totp/login", data, false)
                .then(async (response) => {
                    debugger;
                    localStorage.setItem("accessToken", response.data.access_token);
                    localStorage.setItem("token", response.data.access_token);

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
                    localStorage.removeItem("token");
                    localStorage.removeItem("useTotp");
                    localStorage.removeItem("sections");
                    localStorage.removeItem("user");
                    localStorage.removeItem("userInfo");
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
