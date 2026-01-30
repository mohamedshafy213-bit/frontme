import axios from "axios";
import { useToastStore } from "@/stores/toastStore";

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
    (config) => {
        //check if you have internet connection
        // if (!navigator.onLine) {
        //     const toastStore = useToastStore();
        //     toastStore.addErrorToast("No internet connection");
        //     return Promise.reject(new Error("No internet connection"));
        // }

        const token = localStorage.getItem("accessToken");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        config.headers["Accept-Language"] =
            localStorage.getItem("selectedLocale") || "ar";
        return config;
    },
    (error) => {
        // const toastStore = useToastStore();
        // toastStore.addErrorToast("No connection to the server");
        // return Promise.reject(new Error("No connection to the server"));

        return Promise.reject(error);
    }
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
