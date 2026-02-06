<template>
    <div @click.stop.propagation="()=>{}" class="flex flex-col absolute w-screen h-screen z-[1000] items-center justify-center min-h-screen bg-gradient-to-br from-violet-50 via-white to-purple-50 dark:from-surface-900 dark:via-surface-800 dark:to-surface-900 p-4">
        <div class="max-w-6xl w-full space-y-8">
            <!-- Header -->
            <div class="text-center space-y-4">
                <div class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 shadow-lg mb-4">
                    <User class="w-10 h-10 text-white" />
                </div>
                <h1 class="text-4xl p-2 md:text-5xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 dark:from-violet-400 dark:to-purple-400 bg-clip-text text-transparent">
                    {{ $t("sec.roleSelect.title") || "Select Your Role" }}
                </h1>
                <p class="text-lg text-surface-600 dark:text-surface-400">
                    {{ $t("sec.roleSelect.subtitle") || "Please select a university and your role to continue" }}
                </p>
            </div>

            <!-- Loading State -->
            <div v-if="loading" class="flex items-center justify-center py-12">
                <div class="flex flex-col gap-4 items-center">
                    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600"></div>
                    <span class="text-surface-600 dark:text-surface-400">{{ $t("loading") || "Loading..." }}</span>
                </div>
            </div>

            <!-- Universities and Roles -->
            <div v-else class="flex flex-wrap justify-center items-start gap-6">
                <div
                    v-for="university in universities"
                    :key="university.universityId"
                    class="bg-white dark:bg-surface-800 rounded-xl shadow-lg border border-surface-200 dark:border-surface-700 p-6 w-full max-w-sm"
                >
                    <!-- University Name (Unclickable) -->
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

                    <!-- Person Types (Clickable) -->
                    <div class="space-y-3">
                        <div
                            v-for="personType in university.personTypes"
                            :key="personType.personTypeId"
                            @click="selectRole(university.universityId, personType.personTypeId)"
                            class="group relative bg-surface-50 dark:bg-surface-700 rounded-lg border border-surface-200 dark:border-surface-600 p-4 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer hover:border-violet-500 dark:hover:border-violet-400"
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
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useToast } from "primevue/usetoast";
import { apiGet, apiPost } from "@/utilities/fetchApi";
import { useAuthStore } from "@/projects/security/stores/authStore.js";

const router = useRouter();
const toast = useToast();
const authStore = useAuthStore();
const { t } = useI18n();
const universities = ref([]);
const loading = ref(true);
const selecting = ref(false);

const loadUniversities = async () => {
    loading.value = true;
    try {
        const response = await apiGet("/sis_api/Person/GetUniversitiesGrouped", {}, false);
        universities.value = response.data.objects || [];
    } catch (error) {
        console.error("Error loading universities:", error);
        
        // Extract error message
        let errorMessage = t("sec.roleSelect.loadError") || "Failed to load universities. Please try again.";
        
        if (error?.response?.data) {
            const errorData = error.response.data;
            if (errorData.returnMessage) {
                errorMessage = errorData.returnMessage;
            } else if (errorData.detail) {
                errorMessage = errorData.detail;
            } else if (errorData.message) {
                errorMessage = errorData.message;
            }
        } else if (error?.message) {
            errorMessage = error.message;
        }
        
        // Show toast notification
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

        router.push("/landing");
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

onMounted(() => {
    loadUniversities();
});
</script>

<style scoped>
/* Smooth transitions */
* {
    transition-property: color, background-color, border-color,
        text-decoration-color, fill, stroke, opacity, box-shadow, transform,
        filter, backdrop-filter;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    transition-duration: 300ms;
}
</style>

