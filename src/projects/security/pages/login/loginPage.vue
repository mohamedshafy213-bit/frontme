<template>
    <div class="relative z-10 w-full h-full flex items-stretch" dir="ltr">
        <!-- Login card -->
        <div class="w-full lg:w-[46%] flex items-center justify-center px-4 py-8 lg:px-8" dir="rtl">
            <div class="w-full max-w-md">
                <div
                    class="relative backdrop-blur-xl bg-white/80 dark:bg-slate-800/80 rounded-2xl shadow-xl border border-black/10 dark:border-gray-700/50 p-10 space-y-7"
                >
                    <!-- Header -->
                    <div class="text-center space-y-4 pt-2">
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
    UserCog,
    BookOpenText,
    BadgeCheck,
    ChartNoAxesCombined,
    BrainCircuit,
    Landmark,
    Check,
} from "lucide-vue-next";

const authStore = useAuthStore();
const baseStore = useBaseStore();
const toast = useToast();
const { t } = useI18n();
const showPassword = ref(false);
const loginError = ref(null);
const showRoleSelectPopup = ref(false);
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
        radial-gradient(130% 120% at 8% 0%, #8b5cf6 0%, #6d28d9 42%, #4c1d95 100%);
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
    padding: 36px 24px 20px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 12px;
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
    border: 2px solid #8b5cf6;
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
    line-height: 1.12;
}

.feature-title-primary {
    color: #ffffff;
    font-size: clamp(2rem, 2.3vw, 2.7rem);
    font-weight: 800;
}

.feature-title-secondary {
    margin-top: 8px;
    color: #6ee7b7;
    font-size: clamp(2.35rem, 2.7vw, 3rem);
    font-weight: 900;
    line-height: 1.05;
}

.feature-summary {
    border-radius: 14px;
    border: 1px solid rgba(255, 255, 255, 0.3);
    background: rgba(255, 255, 255, 0.08);
    color: #ede9fe;
    text-align: center;
    line-height: 1.55;
    padding: 10px 12px;
    font-size: 0.9rem;
}

.feature-cards {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
}

.feature-card {
    min-height: 56px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.26);
    background: rgba(255, 255, 255, 0.1);
    color: #f5f3ff;
    line-height: 1.35;
    text-align: center;
    padding: 8px 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    flex-direction: row-reverse;
}

.feature-card--full {
    grid-column: 1 / -1;
}

.feature-card-icon {
    width: 18px;
    height: 18px;
    color: #6ee7b7;
    flex-shrink: 0;
}

.feature-card-label {
    font-size: 0.84rem;
    font-weight: 700;
}

@media (max-width: 1280px) {
    .feature-inner {
        padding: 26px 18px 14px;
        gap: 10px;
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
        margin-top: 4px;
        font-size: 2.2rem;
    }

    .feature-summary {
        padding: 8px 10px;
        font-size: 0.78rem;
        line-height: 1.45;
    }

    .feature-cards {
        gap: 6px;
    }

    .feature-card {
        min-height: 48px;
        padding: 7px 8px;
    }

    .feature-card-icon {
        width: 16px;
        height: 16px;
    }

    .feature-card-label {
        font-size: 0.76rem;
    }
}
</style>
