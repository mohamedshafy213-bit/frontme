<template>
    <div class="relative z-10 w-full h-full flex items-stretch" dir="ltr">
        <!-- Login card -->
        <div class="w-full lg:w-[46%] flex items-center justify-center px-4 py-10 lg:px-12" dir="rtl">
            <div class="w-full max-w-lg">
                <div
                    class="relative backdrop-blur-xl bg-white/90 dark:bg-slate-800/90 rounded-none shadow-none border-0 lg:rounded-2xl lg:shadow-xl lg:border lg:border-black/10 lg:dark:border-gray-700/50 px-5 py-10 lg:p-8 space-y-10"
                >
                    <!-- Header: icon + title + subtitle -->
                    <div class="text-center space-y-6">
                        <div class="flex justify-center">
                            <div
                                class="flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400"
                            >
                                <GraduationCap class="w-9 h-9" stroke-width="2" />
                            </div>
                        </div>
                        <div class="space-y-2">
                            <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
                                {{ $t("sec.login.loginSubtitle") }}
                            </h1>
                            <p class="text-base text-gray-500 dark:text-gray-400 leading-relaxed">
                                {{ $t("sec.login.loginWelcome") }}
                            </p>
                        </div>
                    </div>

                    <!-- Login form -->
                    <form @submit.prevent="Login" class="space-y-5">
                        <!-- Email field -->
                        <div class="space-y-3">
                            <label
                                for="email"
                                class="block text-sm font-semibold text-gray-800 dark:text-gray-200 text-start"
                            >
                                {{ $t("sec.login.emailUsername") }}
                            </label>
                            <div class="relative">
                                <User
                                    class="absolute top-1/2 -translate-y-1/2 text-surface-400 leading-none start-4 z-1 w-5 h-5"
                                />
                                <InputText
                                    pt:root="login-input"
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
                        <div class="space-y-3">
                            <label
                                for="password"
                                class="block text-sm font-semibold text-gray-800 dark:text-gray-200 text-start"
                            >
                                {{ $t("password") }}
                            </label>
                            <div class="relative">
                                <Lock
                                    class="absolute top-1/2 -translate-y-1/2 text-surface-400 leading-none start-4 z-1 w-5 h-5"
                                />
                                <InputText
                                    id="password"
                                    pt:root="login-input"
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

                        <!-- Remember me + Forgot password -->
                        <div class="flex flex-wrap items-center justify-between gap-4">
                            <label
                                class="flex items-center gap-2.5 cursor-pointer text-sm text-gray-600 dark:text-gray-400"
                            >
                                <Checkbox v-model="rememberMe" :binary="true" inputId="rememberMe" />
                                <span>{{ $t("sec.login.rememberMe") }}</span>
                            </label>
                            <a
                                href="#"
                                class="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                                @click.prevent
                            >
                                {{ $t("sec.login.forgotPassword") }}
                            </a>
                        </div>

                        <!-- Login button -->
                        <Button
                            type="submit"
                            :loading="authStore.loading"
                            :label="$t('sec.login.login')"
                            class="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-semibold py-4 px-6 rounded-full! text-base shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 transform hover:-translate-y-0.5 transition-all duration-300 border-0"
                        >
                        </Button>

                        <!-- No account link -->
                        <p class="text-center text-sm text-gray-500 dark:text-gray-400">
                            {{ $t("sec.login.noAccount") }}
                        </p>
                    </form>
                </div>
            </div>
        </div>

        <!-- Right panel -->
        <div class="hidden lg:block lg:w-[54%] h-full">
            <div class="login-feature-panel relative h-full w-full overflow-hidden">
                    <div class="relative z-10 feature-inner" dir="rtl">
                    <div class="feature-mark" aria-hidden="true">
                        <Landmark class="feature-mark-icon" />
                        <span class="feature-mark-badge">
                            <Check class="feature-mark-check" />
                        </span>
                    </div>

                    <div class="feature-heading text-center">
                        <p class="feature-title-primary">
                            منظومة إدارة العملية التعليمية
                        </p>
                        <p class="feature-title-secondary">
                            باستخدام الذكاء الاصطناعي
                        </p>
                    </div>

                    <div class="feature-summary">
                        منصة موحدة لإدارة جميع عمليات المؤسسة التعليمية بشكل
                        ذكي ومترابط.
                    </div>

                    <div class="feature-cards">
                        <div
                            v-for="feature in featureCards"
                            :key="feature.title"
                            class="feature-card"
                            :class="{ 'feature-card--full': feature.full }"
                        >
                            <component
                                :is="feature.icon"
                                class="feature-card-icon"
                                aria-hidden="true"
                            />
                            <span class="feature-card-label">
                                {{ feature.title }}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <RoleSelectPopup
            v-model:visible="showRoleSelectPopup"
            :force-select="true"
            :navigate-on-success="true"
            redirect-path="/landing"
        />
    </div>
</template>

<script setup>
import { ref, onBeforeMount, onBeforeUnmount } from "vue";
import { useForm } from "vee-validate";
import * as Yup from "yup";
import { useAuthStore } from "../../stores/authStore.js";
import { useI18n } from "vue-i18n";
import { useBaseStore } from "@/stores/baseStore";
import { useToast } from "primevue/usetoast";
import RoleSelectPopup from "@/projects/security/components/RoleSelectPopup.vue";
import {
    Building2,
    Users,
    User,
    UserCog,
    BookOpenText,
    BadgeCheck,
    ChartNoAxesCombined,
    BrainCircuit,
    Landmark,
    Check,
    GraduationCap,
} from "lucide-vue-next";

const authStore = useAuthStore();
const baseStore = useBaseStore();
const toast = useToast();
const { t } = useI18n();
const showPassword = ref(false);
const loginError = ref(null);
const showRoleSelectPopup = ref(false);
const rememberMe = ref(false);
const featureCards = [
    {
        title: "الهيكل المؤسسي والأكاديمي",
        icon: Building2,
    },
    {
        title: "إدارة الطلاب والسجل الأكاديمي",
        icon: Users,
    },
    {
        title: "إدارة المعلمين والأدوار",
        icon: UserCog,
    },
    {
        title: "التدريس والحصص والمناهج",
        icon: BookOpenText,
    },
    {
        title: "التقييم والنتائج والشهادات",
        icon: BadgeCheck,
    },
    {
        title: "التحليل والحوكمة والسياسات",
        icon: ChartNoAxesCombined,
    },
    {
        title: "الذكاء الاصطناعي المدمج في التعليم",
        icon: BrainCircuit,
        full: true,
    },
];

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

const Login = handleSubmit(async (values) => {
    loginError.value = null;
    try {
        await authStore.login(values);
        localStorage.setItem("rememberMe", rememberMe.value.toString());
        showRoleSelectPopup.value = true;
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
    localStorage.removeItem("UniversityId");
    localStorage.removeItem("RoleId");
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

/* Login form inputs - pill shape, larger */
.login-input {
    border-radius: 12px;
    padding-top: 0.875rem;
    padding-bottom: 0.875rem;
    padding-inline-start: 3rem;
    font-size: 1rem;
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

.login-feature-panel {
    background:
        radial-gradient(130% 120% at 8% 0%, #3b82f6 0%, #2563eb 42%, #1e40af 100%);
    box-shadow: inset 1px 0 0 rgba(255, 255, 255, 0.22);
}

.login-feature-panel::before {
    content: "";
    position: absolute;
    inset: 0;
    background:
        radial-gradient(circle at 15% 20%, rgba(255, 255, 255, 0.25) 0%, transparent 42%),
        radial-gradient(circle at 85% 80%, rgba(255, 255, 255, 0.12) 0%, transparent 35%);
    opacity: 0.7;
    pointer-events: none;
}

.login-feature-panel::after {
    content: "";
    position: absolute;
    inset: 0;
    background-image:
        linear-gradient(45deg, rgba(255, 255, 255, 0.06) 25%, transparent 25%, transparent 50%, rgba(255, 255, 255, 0.06) 50%, rgba(255, 255, 255, 0.06) 75%, transparent 75%, transparent);
    background-size: 48px 48px;
    opacity: 0.22;
    pointer-events: none;
}

.feature-inner {
    max-width: 680px;
    height: 100%;
    margin-inline: auto;
    padding: 44px 28px 28px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 18px;
}

.feature-mark {
    width: 84px;
    height: 84px;
    border-radius: 9999px;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #f8fafc;
    background: rgba(255, 255, 255, 0.16);
    border: 1px solid rgba(255, 255, 255, 0.4);
    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.2);
    backdrop-filter: blur(2px);
    -webkit-backdrop-filter: blur(2px);
    margin-inline: auto;
}

.feature-mark-icon {
    width: 42px;
    height: 42px;
    stroke-width: 2.4;
}

.feature-mark-badge {
    position: absolute;
    inset-inline-end: -4px;
    inset-block-end: -2px;
    width: 28px;
    height: 28px;
    border-radius: 9999px;
    background: #10b981;
    border: 2px solid #3b82f6;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 8px 18px rgba(0, 0, 0, 0.28);
}

.feature-mark-check {
    width: 14px;
    height: 14px;
    stroke-width: 3.5;
}

.feature-heading {
    line-height: 1.2;
    margin-top: 4px;
}

.feature-title-primary {
    color: #ffffff;
    font-size: clamp(2rem, 2.3vw, 2.7rem);
    font-weight: 800;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    letter-spacing: -0.02em;
}

.feature-title-secondary {
    margin-top: 12px;
    color: #a5f3fc;
    font-size: clamp(2.35rem, 2.7vw, 3rem);
    font-weight: 900;
    line-height: 1.08;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
    letter-spacing: -0.02em;
}

.feature-summary {
    border-radius: 14px;
    border: 1px solid rgba(255, 255, 255, 0.35);
    background: rgba(255, 255, 255, 0.12);
    color: #f0f9ff;
    text-align: center;
    line-height: 1.6;
    padding: 16px 20px;
    font-size: 0.95rem;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
}

.feature-cards {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
}

.feature-card {
    min-height: 60px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.3);
    background: rgba(255, 255, 255, 0.12);
    color: #ffffff;
    line-height: 1.4;
    text-align: center;
    padding: 12px 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    flex-direction: row-reverse;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
}

.feature-card--full {
    grid-column: 1 / -1;
}

.feature-card-icon {
    width: 20px;
    height: 20px;
    color: #a5f3fc;
    flex-shrink: 0;
}

.feature-card-label {
    font-size: 0.9rem;
    font-weight: 700;
}

@media (max-width: 1280px) {
    .feature-inner {
        padding: 32px 20px 20px;
        gap: 14px;
    }

    .feature-mark {
        width: 72px;
        height: 72px;
    }

    .feature-mark-icon {
        width: 36px;
        height: 36px;
    }

    .feature-mark-badge {
        width: 24px;
        height: 24px;
    }

    .feature-mark-check {
        width: 12px;
        height: 12px;
    }

    .feature-title-primary {
        font-size: 1.7rem;
    }

    .feature-title-secondary {
        margin-top: 8px;
        font-size: 2.2rem;
    }

    .feature-summary {
        padding: 12px 16px;
        font-size: 0.85rem;
        line-height: 1.5;
    }

    .feature-cards {
        gap: 10px;
    }

    .feature-card {
        min-height: 52px;
        padding: 10px 12px;
    }

    .feature-card-icon {
        width: 18px;
        height: 18px;
    }

    .feature-card-label {
        font-size: 0.82rem;
    }
}
</style>
