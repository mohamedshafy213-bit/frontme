<template>
    <div
        v-if="visible"
        class="fixed inset-0 z-[3000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        @click="handleBackdropClick"
    >
        <div
            class="relative w-full max-w-md sm:max-w-lg rounded-2xl bg-white dark:bg-surface-900 shadow-2xl border border-surface-200 dark:border-surface-700 p-5 sm:p-6"
            @click.stop
        >
            <button
                v-if="!forceSelect"
                type="button"
                class="absolute top-3 right-3 w-9 h-9 rounded-full bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-200 hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors z-10"
                @click="closePopup"
                aria-label="Close role select popup"
            >
                <X class="w-5 h-5 mx-auto" />
            </button>

            <div class="text-center space-y-3 mb-5">
                <button
                    type="button"
                    class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 shadow-lg cursor-default"
                    disabled
                >
                    <User class="w-10 h-10 text-white" />
                </button>
                <h1 class="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 dark:from-violet-400 dark:to-purple-400 bg-clip-text text-transparent">
                    {{ $t("sec.roleSelect.title") || "Select Your Role" }}
                </h1>
                <p class="text-sm sm:text-base text-surface-600 dark:text-surface-300">
                    {{ $t("sec.roleSelect.subtitle") || "Please select a university and your role to continue" }}
                </p>
            </div>

            <div v-if="loading" class="flex items-center justify-center py-8">
                <div class="flex flex-col gap-4 items-center">
                    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600"></div>
                    <span class="text-surface-600 dark:text-surface-300">{{ $t("loading") || "Loading..." }}</span>
                </div>
            </div>

            <div v-else class="space-y-4 max-h-[60vh] overflow-y-auto pe-1">
                <div
                    v-for="university in universities"
                    :key="university.universityId"
                    class="bg-surface-50 dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700 p-4"
                >
                    <div class="mb-4 pb-4 border-b border-surface-200 dark:border-surface-700">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
                                <GraduationCap class="w-5 h-5 text-white" />
                            </div>
                            <h3 class="text-xl font-bold text-surface-900 dark:text-white">
                                {{ university.universityName }}
                            </h3>
                        </div>
                    </div>

                    <div class="space-y-3">
                        <div
                            v-for="personType in university.personTypes"
                            :key="personType.personTypeId"
                            @click="selectRole(university.universityId, personType.personTypeId)"
                            class="group relative bg-white dark:bg-surface-700 rounded-lg border border-surface-200 dark:border-surface-600 p-4 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 cursor-pointer hover:border-violet-500 dark:hover:border-violet-400"
                            :class="{ 'opacity-60 pointer-events-none': selecting }"
                        >
                            <div class="flex items-center justify-between">
                                <div class="flex items-center gap-3">
                                    <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                                        <Users class="w-4 h-4 text-white" />
                                    </div>
                                    <span class="font-semibold text-surface-900 dark:text-white">
                                        {{ getDisplayRoleName(personType.personTypeName) }}
                                    </span>
                                </div>
                                <ArrowRight class="w-5 h-5 text-surface-400 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useToast } from "primevue/usetoast";
import { apiGet, apiPost } from "@/utilities/fetchApi";
import { useAuthStore } from "@/projects/security/stores/authStore.js";
import { X } from "lucide-vue-next";

const props = defineProps({
    visible: {
        type: Boolean,
        default: false,
    },
    forceSelect: {
        type: Boolean,
        default: false,
    },
    navigateOnSuccess: {
        type: Boolean,
        default: true,
    },
    redirectPath: {
        type: String,
        default: "/landing",
    },
});

const emit = defineEmits(["update:visible", "selected"]);
const router = useRouter();
const toast = useToast();
const authStore = useAuthStore();
const { t } = useI18n();

const universities = ref([]);
const loading = ref(false);
const selecting = ref(false);
const initialized = ref(false);

const closePopup = () => {
    if (props.forceSelect) {
        return;
    }
    emit("update:visible", false);
};

const handleBackdropClick = () => {
    closePopup();
};

const getDisplayRoleName = (roleName) => {
    if (!roleName) return "";
    return roleName.toLowerCase() === "instructor" ? "Teacher" : roleName;
};

const setUpdatedUserSession = (accessToken, refreshToken) => {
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
        username: payload.preferred_username,
        email: payload.email,
        name: payload.name || payload.given_name,
        ...payload,
    };

    localStorage.setItem("userInfo", JSON.stringify(userInfo));
};

const loadUniversities = async () => {
    loading.value = true;
    try {
        const response = await apiGet("/sis_api/Person/GetUniversitiesGrouped");
        universities.value = response?.data?.objects || response?.data?.Objects || [];
    } catch (error) {
        console.error("Error loading universities:", error);

        let errorMessage = t("sec.roleSelect.loadError") || "Failed to load universities. Please try again.";
        if (error?.response?.data?.returnMessage) {
            errorMessage = error.response.data.returnMessage;
        } else if (error?.message) {
            errorMessage = error.message;
        }

        toast.add({
            severity: "error",
            summary: t("error") || "Error",
            detail: errorMessage,
            life: 5000,
        });
    } finally {
        loading.value = false;
    }
};

const selectRole = async (universityId, personTypeId) => {
    if (selecting.value) {
        return;
    }

    selecting.value = true;

    try {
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

        setUpdatedUserSession(newAccessToken, newRefreshToken);
        localStorage.setItem("UniversityId", universityId.toString());
        localStorage.setItem("RoleId", personTypeId.toString());

        emit("selected", { universityId, personTypeId });
        emit("update:visible", false);

        if (props.navigateOnSuccess && router.currentRoute.value.path !== props.redirectPath) {
            debugger
            const university = universities.value.find((u) => u.universityId === universityId);
            const personType = university?.personTypes.find((pt) => pt.personTypeId === personTypeId);
            const roleName = personType ? getDisplayRoleName(personType.personTypeName).toLowerCase() : "";
            
            if (roleName === 'student') {
                router.push('/sis/student-landing-page');
            } else if (roleName === 'teacher' || roleName === 'faculty' || roleName === 'professor') {
                 router.push('/sis/professor-landing-page');
            } else if (roleName === 'staff' || roleName === 'admin' || roleName === 'administrator' || roleName === 'employee') {
                 router.push('/sis/admin-landing-page');
            } else {
                router.push(props.redirectPath);
            }
        }
    } catch (error) {
        console.error("Error selecting role:", error);

        let errorMessage = t("sec.roleSelect.loadError") || "Failed to select role. Please try again.";
        if (error?.response?.data?.returnMessage) {
            errorMessage = error.response.data.returnMessage;
        } else if (error?.message) {
            errorMessage = error.message;
        }

        toast.add({
            severity: "error",
            summary: t("error") || "Error",
            detail: errorMessage,
            life: 5000,
        });
    } finally {
        selecting.value = false;
    }
};

watch(
    () => props.visible,
    async (isVisible) => {
        if (!isVisible) {
            return;
        }

        if (!initialized.value) {
            initialized.value = true;
            await loadUniversities();
            return;
        }

        await loadUniversities();
    },
    { immediate: true }
);
</script>

<style scoped>
* {
    transition-property: color, background-color, border-color,
        text-decoration-color, fill, stroke, opacity, box-shadow, transform,
        filter, backdrop-filter;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    transition-duration: 300ms;
}
</style>
