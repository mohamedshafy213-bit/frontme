<template>
    <div
        class="relative z-10 w-full max-w-7xl mx-auto px-4 flex items-center justify-center gap-16"
        style="height: 97%"
    >
        <!-- Left side - Image -->
        <div
            class="hidden lg:flex items-center justify-center w-3/5"
        >
            <img
                src="@/assets/images/login.svg"
                alt="Login"
                class="w-full max-h-[90vh] object-contain"
            />
        </div>

        <!-- Login card -->
        <div class="w-full max-w-md lg:mr-auto lg:ml-0">
            <div
                class="relative backdrop-blur-xl bg-white/80 dark:bg-slate-800/80 rounded-2xl shadow-xl border border-black/10 dark:border-gray-700/50 p-12 space-y-8"
            >
                <!-- Header -->
                <div class="text-center space-y-4 pt-4">
                    <h2
                        class="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 dark:from-blue-400 dark:to-blue-300 bg-clip-text text-transparent"
                    >
                        LMS & SIS
                    </h2>
                    <div class="space-y-1">
                        <p class="text-gray-600 dark:text-gray-400">
                            {{ $t("sec.login.loginSubtitle") }}
                        </p>
                    </div>
                </div>

                <!-- Login form -->
                <form @submit.prevent="Login" class="space-y-6">
                    <!-- Email field -->
                    <div class="space-y-2">
                        <label
                            for="email"
                            class="block text-sm font-medium text-gray-700 dark:text-gray-300 text-start"
                        >
                            {{ $t("sec.login.emailUsername") }}
                        </label>
                        <div class="relative">
                            <Mail
                                class="absolute top-1/2 -mt-3 text-surface-400 leading-none start-2 z-1"
                            />
                            <InputText
                                pt:root="ps-10"
                                id="email"
                                :placeholder="$t('sec.login.emailPlaceholder')"
                                v-bind="username"
                                aria-describedby="email-help"
                                class="w-full"
                                :class="{
                                    'border-red-500 focus:ring-red-500':
                                        errors.username,
                                }"
                                :invalid="errors.username"
                            />
                        </div>
                        <small
                            v-if="errors.username"
                            class="text-red-500 text-sm block text-start"
                        >
                            {{ errors.username }}
                        </small>
                    </div>

                    <!-- Password field -->
                    <div class="space-y-2">
                        <label
                            for="password"
                            class="block text-sm font-medium text-gray-700 dark:text-gray-300 text-start"
                        >
                            {{ $t("password") }}
                        </label>
                        <div class="relative">
                            <Lock
                                class="absolute top-1/2 -mt-3 text-surface-400 leading-none start-2 z-1"
                            />
                            <InputText
                                id="password"
                                pt:root="ps-10"
                                :placeholder="
                                    $t('sec.login.passwordPlaceholder')
                                "
                                :type="showPassword ? 'text' : 'password'"
                                v-bind="password"
                                class="w-full"
                                :class="{
                                    'border-red-500 focus:ring-red-500':
                                        errors.password,
                                }"
                                aria-describedby="password-help"
                                :invalid="errors.password"
                            />
                        </div>

                        <small
                            v-if="errors.password"
                            class="text-red-500 text-sm block text-start"
                        >
                            {{ errors.password }}
                        </small>
                    </div>

                    <!-- Login button -->
                    <Button
                        type="submit"
                        :loading="authStore.loading"
                        :label="$t('sec.login.login')"
                        class="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-semibold py-3 px-6 rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 transform hover:-translate-y-0.5 transition-all duration-300 border-0"
                    >
                    </Button>
                </form>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onBeforeMount, onBeforeUnmount } from "vue";
import { useForm } from "vee-validate";
import * as Yup from "yup";
import { useAuthStore } from "../../stores/authStore.js";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { useBaseStore } from "@/stores/baseStore";
import { useToast } from "primevue/usetoast";
import { apiGet, apiPost } from "@/utilities/fetchApi";

const router = useRouter();
const authStore = useAuthStore();
const baseStore = useBaseStore();
const toast = useToast();
const { t } = useI18n();
const showPassword = ref(false);
const loginError = ref(null);

const schema = Yup.object({
    username: Yup.string().required(t("validation.emailRequired")).label(""),
    password: Yup.string()
        .required(t("validation.passwordRequired"))
        .min(6, t("validation.passwordMinLength"))
        .label("password"),
});
const { defineComponentBinds, handleSubmit, resetForm, errors } = useForm({
    validationSchema: schema,
});
const username = defineComponentBinds("username");
const password = defineComponentBinds("password");

const setUpdatedUserSession = (accessToken, refreshToken, fallbackUsername) => {
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("token", accessToken);

    if (refreshToken) {
        localStorage.setItem("refreshToken", refreshToken);
    }

    const payload = authStore.decodeToken(accessToken);
    if (!payload) {
        return;
    }

    const empSerial = payload.USER_CODE || payload.user_code || payload.emp_serial || payload.sub;
    const userInfo = {
        EMP_SERIAL: empSerial,
        emp_serial: empSerial,
        username: payload.preferred_username || fallbackUsername,
        email: payload.email,
        name: payload.name || payload.given_name,
        ...payload,
    };

    localStorage.setItem("userInfo", JSON.stringify(userInfo));
};

const applyRoleSelection = async (universityId, personTypeId, fallbackUsername) => {
    const currentRefreshToken = localStorage.getItem("refreshToken");
    if (!currentRefreshToken) {
        throw new Error("Refresh token is missing. Please login again.");
    }

    const response = await apiPost(
        "/sis_api/Person/SelectRoleAndUniversity",
        {
            universityId,
            personTypeId,
            refreshToken: currentRefreshToken,
        },
        false
    );

    const tokenData = response?.data?.data || response?.data?.Data;
    const newAccessToken = tokenData?.accessToken || tokenData?.AccessToken;
    const newRefreshToken = tokenData?.refreshToken || tokenData?.RefreshToken || currentRefreshToken;

    if (!newAccessToken) {
        throw new Error("Failed to retrieve updated access token.");
    }

    setUpdatedUserSession(newAccessToken, newRefreshToken, fallbackUsername);

    localStorage.setItem("UniversityId", universityId.toString());
    localStorage.setItem("RoleId", personTypeId.toString());
};

const Login = handleSubmit(async (values) => {
    loginError.value = null;
    try {
        await authStore.login(values);
        
        // Get universities and roles for the logged-in user
        try {
            const response = await apiGet("/sis_api/Person/GetUniversitiesGrouped", {}, false);
            const universities = response.data.objects || [];
            
            // If only one university with one person type, auto-select and route to landing
            if (universities.length === 1 && universities[0].personTypes?.length === 1) {
                const university = universities[0];
                const personType = university.personTypes[0];

                try {
                    await applyRoleSelection(university.universityId, personType.personTypeId, values.username);
                    router.push("/landing");
                } catch (roleSelectionError) {
                    console.error("Error auto-selecting role:", roleSelectionError);
                    router.push("/role-select");
                }
            } else {
                // Multiple options, route to role selection page
                router.push("/role-select");
            }
        } catch (apiError) {
            console.error("Error fetching universities:", apiError);
            // If API fails, still route to role select page
            router.push("/role-select");
        }
    } catch (error) {
        console.error('Login error:', error);
        // Handle Keycloak specific errors
        if (error.response) {
            const errorData = error.response.data;
            if (errorData.error_description?.includes('Account is not fully set up')) {
                loginError.value = t('sec.login.accountNotSetup') || 'Account needs setup in Keycloak.';
            } else if (errorData.error === 'invalid_grant') {
                loginError.value = t('sec.login.invalidCredentials') || 'Invalid username or password';
            } else if (errorData.error_description) {
                loginError.value = errorData.error_description;
            } else {
                loginError.value = t('sec.login.loginFailed') || 'Login failed. Please try again.';
            }
        } else {
            loginError.value = t('sec.login.connectionError') || 'Connection error. Please check your network.';
        }
        
        toast.add({
            severity: 'error',
            summary: t('error') || 'Error',
            detail: loginError.value,
            life: 5000
        });
    }
});

onBeforeMount(() => {
    baseStore.$reset();
    localStorage.removeItem("accessToken");
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("useTotp");
    localStorage.removeItem("userInfo");
    localStorage.removeItem("sections");
});
onBeforeUnmount(() => {
    authStore.$dispose();
});
</script>

<style scoped>
/* Custom animations */
@keyframes float {
    0%,
    100% {
        transform: translateY(0px);
    }
    50% {
        transform: translateY(-20px);
    }
}

.animate-float {
    animation: float 6s ease-in-out infinite;
}

/* Glass morphism effect */
.backdrop-blur-xl {
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
}

/* Enhanced focus states */
input:focus {
    outline: none;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
}

/* Smooth transitions */
* {
    transition-property: color, background-color, border-color,
        text-decoration-color, fill, stroke, opacity, box-shadow, transform,
        filter, backdrop-filter;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    transition-duration: 300ms;
}
</style>
