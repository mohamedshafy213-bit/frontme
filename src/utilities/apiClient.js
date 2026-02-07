import axios from "axios";
import { useToastStore } from "@/stores/toastStore";

// Keycloak configuration (keep in sync with authStore)
const KEYCLOAK_CONFIG = {
    baseUrl: import.meta.env.VITE_KEYCLOAK_URL || "https://www.isd-sis.mil/authentication",
    realm: import.meta.env.VITE_KEYCLOAK_REALM || "master",
    clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || "sis",
};

let refreshPromise = null;

const decodeJwt = (token) => {
    try {
        return JSON.parse(atob(token.split(".")[1]));
    } catch (err) {
        console.warn("Failed to decode token", err);
        return null;
    }
};

const isExpiringSoon = (token, skewSeconds = 45) => {
    const payload = decodeJwt(token);
    if (!payload?.exp) return false;
    const now = Date.now() / 1000;
    return payload.exp - now < skewSeconds;
};

const refreshAccessToken = async () => {
    // De-duplicate concurrent refresh calls
    if (refreshPromise) return refreshPromise;

    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) throw new Error("No refresh token available");

    const url = `${KEYCLOAK_CONFIG.baseUrl}/realms/${KEYCLOAK_CONFIG.realm}/protocol/openid-connect/token`;
    const params = new URLSearchParams();
    params.append("grant_type", "refresh_token");
    params.append("client_id", KEYCLOAK_CONFIG.clientId);
    params.append("refresh_token", refreshToken);

    refreshPromise = axios
        .post(url, params, {
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
        })
        .then((res) => {
            const newAccess = res.data.access_token;
            const newRefresh = res.data.refresh_token;
            localStorage.setItem("accessToken", newAccess);
            localStorage.setItem("token", newAccess); // legacy key
            localStorage.setItem("refreshToken", newRefresh);
            return newAccess;
        })
        .catch((err) => {
            console.error("Token refresh failed", err);
            // Clear tokens so user is forced to login again
            localStorage.removeItem("accessToken");
            localStorage.removeItem("token");
            localStorage.removeItem("refreshToken");
            throw err;
        })
        .finally(() => {
            refreshPromise = null;
        });

    return refreshPromise;
};

const ensureFreshToken = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) return null;
    if (isExpiringSoon(token)) {
        try {
            return await refreshAccessToken();
        } catch {
            return null;
        }
    }
    return token;
};

//const router = useRouter();
const apiClient = axios.create({
    baseURL: import.meta.env.VITE_ROOT_URL,
    headers: {
        Accept: "application/json",
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Pragma": "no-cache",
        "Expires": "0",
    },
});

apiClient.interceptors.request.use(
    async (config) => {
        const token = await ensureFreshToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        config.headers["Accept-Language"] = localStorage.getItem("selectedLocale") || "ar";
        return config;
    },
    (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
    (response) => {
        const toastStore = useToastStore();
        if (response.config.method !== "get") {
            // Check if success toast should be disabled
            const disableToast = response.config.headers?.disableToast;

            if (!disableToast) {
                toastStore.addSuccessToast(response.data.returnMessage);
            }
        }
        return response;
    },
    async (error) => {
        const toastStore = useToastStore();
        const status = error?.response?.status ?? error.status ?? null;

        // Treat API's 300 (validation/business error) as handled: don't spam console/toasts
        if (status === 300) {
            return Promise.reject(error);
        }

        if (status === 401) {
            const originalRequest = error.config || {};
            if (!originalRequest._retry) {
                originalRequest._retry = true;
                try {
                    const newToken = await refreshAccessToken();
                    if (newToken) {
                        originalRequest.headers = originalRequest.headers || {};
                        originalRequest.headers.Authorization = `Bearer ${newToken}`;
                        return apiClient(originalRequest);
                    }
                } catch (refreshErr) {
                    location.replace("/login");
                    console.warn("Silent refresh failed", refreshErr);
                }
            }

            if (localStorage.getItem("rememberMe") == "false") {
                toastStore.redirectToLogin();
                toastStore.addErrorToast("You must be logged in to perform this action");
            }
            localStorage.removeItem("accessToken");
            localStorage.removeItem("useTotp");
            localStorage.removeItem("user");
            console.warn("Unauthorized access");
        } else if (status === 403) {
            toastStore.addErrorToast("You are not authorized to perform this action");
            console.warn("Forbidden access");
        } else if (status === 404) {
            toastStore.addErrorToast("The request you are looking for could not be found");
            console.warn("Not found");
        } else {
            console.warn("An error occurred:", error?.response?.data ?? error.message);
            if (error?.response?.data?.detail) {
                toastStore.addErrorToast(error.response.data.detail);
            }
        }
        return Promise.reject(error);
    }
);

export default apiClient;

// async function refreshAuthToken() {
//     try {
//         const response = await axios.post(`${import.meta.env.VITE_API}/auth/refresh`, {
//             token: getFromLocalStorage('refreshToken'),
//         });

//         const { token } = response.data;
//         if (token) {
//             localStorage.setItem('token', token);
//             return token;
//         }
//         return null;
//     } catch (error) {
//         console.error('Failed to refresh token:', error);
//         return null;
//     }
// }
