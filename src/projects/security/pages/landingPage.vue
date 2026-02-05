<template>
    <div class="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-violet-50 via-white to-purple-50 dark:from-surface-900 dark:via-surface-800 dark:to-surface-900 p-4">
        <div class="max-w-4xl w-full space-y-8">
            <!-- Welcome Header -->
            <div class="text-center space-y-4">
                <div class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 shadow-lg mb-4">
                    <GraduationCap class="w-10 h-10 text-white" />
                </div>
                <h1 class="text-4xl md:text-5xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 dark:from-violet-400 dark:to-purple-400 bg-clip-text text-transparent">
                    {{ $t("sec.landing.welcome") || "Welcome to LMS & SIS" }}
                </h1>
                <p class="text-lg text-surface-600 dark:text-surface-400">
                    {{ $t("sec.landing.subtitle") || "Your comprehensive learning and student information system" }}
                </p>
            </div>

            <!-- Quick Access Cards -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
                <!-- SIS Card -->
                <div 
                    class="group relative bg-white dark:bg-surface-800 rounded-xl shadow-lg hover:shadow-xl border border-surface-200 dark:border-surface-700 p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
                    @click="navigateToModule('/sis')"
                >
                    <div class="flex items-center gap-4 mb-4">
                        <div class="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                            <Users class="w-6 h-6 text-white" />
                        </div>
                        <h3 class="text-xl font-bold text-surface-900 dark:text-white">
                            {{ $t("sec.landing.sis") || "Student Information System" }}
                        </h3>
                    </div>
                    <p class="text-surface-600 dark:text-surface-400 text-sm">
                        {{ $t("sec.landing.sisDescription") || "Manage student records, academic levels, and results" }}
                    </p>
                    <div class="mt-4 flex items-center text-violet-600 dark:text-violet-400 font-medium text-sm group-hover:gap-2 transition-all">
                        <span>{{ $t("sec.landing.access") || "Access" }}</span>
                        <ArrowRight class="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                </div>

                <!-- Structure Card -->
                <div 
                    class="group relative bg-white dark:bg-surface-800 rounded-xl shadow-lg hover:shadow-xl border border-surface-200 dark:border-surface-700 p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
                    @click="navigateToModule('/structure')"
                >
                    <div class="flex items-center gap-4 mb-4">
                        <div class="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                            <LayoutGrid class="w-6 h-6 text-white" />
                        </div>
                        <h3 class="text-xl font-bold text-surface-900 dark:text-white">
                            {{ $t("sec.landing.structure") || "Structure" }}
                        </h3>
                    </div>
                    <p class="text-surface-600 dark:text-surface-400 text-sm">
                        {{ $t("sec.landing.structureDescription") || "Organize and manage institutional structure" }}
                    </p>
                    <div class="mt-4 flex items-center text-violet-600 dark:text-violet-400 font-medium text-sm group-hover:gap-2 transition-all">
                        <span>{{ $t("sec.landing.access") || "Access" }}</span>
                        <ArrowRight class="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                </div>

                <!-- HR Cycles Card -->
                <div 
                    class="group relative bg-white dark:bg-surface-800 rounded-xl shadow-lg hover:shadow-xl border border-surface-200 dark:border-surface-700 p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
                    @click="navigateToModule('/hr-cycles')"
                >
                    <div class="flex items-center gap-4 mb-4">
                        <div class="w-12 h-12 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center">
                            <FileText class="w-6 h-6 text-white" />
                        </div>
                        <h3 class="text-xl font-bold text-surface-900 dark:text-white">
                            {{ $t("sec.landing.hrCycles") || "HR Cycles" }}
                        </h3>
                    </div>
                    <p class="text-surface-600 dark:text-surface-400 text-sm">
                        {{ $t("sec.landing.hrCyclesDescription") || "Manage human resources and employee cycles" }}
                    </p>
                    <div class="mt-4 flex items-center text-violet-600 dark:text-violet-400 font-medium text-sm group-hover:gap-2 transition-all">
                        <span>{{ $t("sec.landing.access") || "Access" }}</span>
                        <ArrowRight class="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                </div>
            </div>

            <!-- User Info Section -->
            <div class="mt-12 bg-white dark:bg-surface-800 rounded-xl shadow-lg border border-surface-200 dark:border-surface-700 p-6">
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-4">
                        <div class="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
                            <User class="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h3 class="text-lg font-semibold text-surface-900 dark:text-white">
                                {{ userInfo?.name || userInfo?.username || $t("sec.landing.user") || "User" }}
                            </h3>
                            <p class="text-sm text-surface-600 dark:text-surface-400">
                                {{ userInfo?.email || "" }}
                            </p>
                        </div>
                    </div>
                    <Button
                        @click="logout"
                        class="bg-red-500 hover:bg-red-600 text-white border-0"
                    >
                        {{ $t("sec.landing.logout") || "Logout" }}
                    </Button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
// import { useAuthStore } from "@/projects/security/stores/authStore.js";

const router = useRouter();
// const authStore = useAuthStore();

// Get user info from localStorage
const userInfo = computed(() => {
    const stored = localStorage.getItem("userInfo");
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch {
            return null;
        }
    }
    return null;
});

const navigateToModule = (path) => {
    router.push(path);
};

const logout = async () => {
    // await authStore.logout();
    router.push("/login");
};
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

