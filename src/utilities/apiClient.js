import axios from "axios";
import { useToastStore } from "@/stores/toastStore";

//const router = useRouter();
const apiClient = axios.create({
    baseURL: import.meta.env.VITE_ROOT_URL,
    headers: {
        Accept: "application/json",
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
        const status = error.status ? error.status : null;
        if (status === 401) {
            // Handle unauthorized access
            if (localStorage.getItem("rememberMe") == "false") {
                toastStore.redirectToLogin();
                toastStore.addErrorToast(
                    "You must be logged in to perform this action"
                );
            }
            localStorage.removeItem("accessToken");
            localStorage.removeItem("useTotp");
            localStorage.removeItem("user");
            console.log("Unauthorized access");
        } else if (status === 403) {
            // Handle forbidden errors
            toastStore.addErrorToast(
                "You are not authorized to perform this action"
            );
            console.log("Forbidden access");
        } else if (status === 404) {
            // Handle not found errors
            toastStore.addErrorToast(
                "The request you are looking for could not be found"
            );
            console.log("Post not found");
        } else {
            // Handle other errors
            console.error("An error occurred:", error);
            toastStore.addErrorToast(error.response.data.detail);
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
