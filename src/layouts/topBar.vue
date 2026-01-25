<template>
    <div
        class="bg-surface-0 dark:bg-surface-900 rounded-md shadow-xs p-2 flex justify-between items-center"
    >
        <!-- Breadcrumb Section -->
        <nav class="flex items-center space-x-1 rtl:space-x-reverse">
            <template v-for="(crumb, index) in breadcrumbs" :key="index">
                <span
                    @click="crumb.path && navigateTo(crumb.path)"
                    :class="[
                        'text-sm font-medium transition-all duration-200',
                        index === breadcrumbs.length - 1
                            ? 'text-primary-600 dark:text-primary-400 font-semibold'
                            : 'text-gray-500 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 cursor-pointer',
                    ]"
                >
                    {{ crumb.name }}
                </span>
                <ChevronRight
                    v-if="index < breadcrumbs.length - 1"
                    class="h-4 w-4 text-gray-400 dark:text-gray-500 mx-1 rtl:rotate-180"
                />
            </template>
        </nav>

        <!-- Right Section -->
        <div class="hidden md:flex items-center space-x-4">
            <!-- Date Display -->
            <div
                @click="navigateTo('/user/calendar')"
                :class="[
                    'group flex items-center bg-surface-0 dark:bg-surface-900 rounded-xl ps-1 pe-3 py-1 gap-2 border-1 border-gray-200 dark:border-gray-600 hover:border-gray-500 dark:hover:border-gray-300 transition-all duration-200 cursor-pointer',
                ]"
            >
                <div
                    class="flex items-center bg-surface-100 dark:bg-surface-800 rounded-lg p-2 gap-2 group-hover:bg-primary-800 dark:group-hover:bg-primary-50 transition-all duration-200"
                >
                    <Calendar
                        class="h-4 w-4 text-gray-800 dark:text-surface-200 group-hover:text-primary-50 dark:group-hover:text-primary-500 transition-all duration-200"
                    />
                </div>
                <span
                    class="text-sm font-medium text-gray-800 dark:text-white"
                    >{{ currentDate }}</span
                >
            </div>

            <!-- Time Display -->
            <div
                :class="[
                    'flex items-center bg-surface-0 dark:bg-surface-900 rounded-xl ps-1 pe-3 py-1 gap-2 border-1 border-gray-200 dark:border-gray-600 justify-between',
                    currentLocale === 'ar' ? 'w-[130px]' : 'w-[140px]',
                ]"
            >
                <div
                    class="flex items-center bg-surface-100 dark:bg-surface-800 rounded-lg p-2 gap-2"
                >
                    <Clock
                        class="h-4 w-4 text-gray-800 dark:text-surface-200"
                    />
                </div>
                <span
                    class="text-sm font-medium dark:text-white text-gray-800"
                    >{{ currentTime }}</span
                >
            </div>

            <!-- Language Selector -->
            <I18nSwitch />
            <ThemeSwitch />
            <!-- Notifications -->
            <!-- <NotificationMenu /> -->

            <!-- User Profile -->

            <div
                class="w-10 h-10 rounded-full border-2 border-gray-200 dark:border-gray-600 overflow-hidden hover:border-gray-300 dark:hover:border-gray-500 transition-colors duration-200 me-1"
            >
                <img
                    src="https://img.freepik.com/premium-vector/wavy-hair-caucasian-man-relaxed-standing-2d-vector-avatar-illustration-cheerful-western-european-male-cartoon-character-face-confident-headshot-posing-flat-color-user-profile-image-isolated-white_151150-21132.jpg?semt=ais_hybrid&w=740&q=80"
                    alt="User"
                    class="w-full h-full object-cover"
                />
            </div>
        </div>
    </div>
</template>

<script setup>
import { getCurrentLocale } from "@/i18n";
import { useRouter } from "vue-router";

const router = useRouter();

const navigateTo = (path) => {
    router.push(path);
};

// Static breadcrumb data
const breadcrumbs = [
    { name: "بناء التطبيق الخاص بك", path: "/" },
    { name: "جلب البيانات", path: null },
];

const currentDate = ref("");
const currentTime = ref("");
let timeInterval = null;

// Get current locale for date/time formatting
const currentLocale = computed(() => getCurrentLocale());

const updateDateTime = () => {
    const now = new Date();
    currentDate.value = formatDate(now, "dd MMM yyyy");
    currentTime.value = formatTime(now, "hh:mm:ss tt");
};
onMounted(() => {
    updateDateTime();
    timeInterval = setInterval(updateDateTime, 1000);
});

onUnmounted(() => {
    if (timeInterval) {
        clearInterval(timeInterval);
    }
});
</script>
