<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex flex-col gap-4 w-full">
            <!-- Course Cards -->
            <div
                v-for="course in courses"
                :key="course.id"
                class="flex items-center gap-4 p-4 bg-surface-0 dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 w-full"
            >
                <!-- Course Info -->
                <div class="flex-1 flex flex-col gap-1">
                    <h3 class="text-lg font-bold text-surface-900 dark:text-surface-50">
                        {{ course.name }}
                    </h3>
                    <div class="flex items-center gap-1.5 text-sm text-surface-500 dark:text-surface-400">
                        <Clock class="w-4 h-4" />
                        <span>{{ course.time }}</span>
                    </div>
                </div>

                <!-- Status Badge -->
                <div
                    :class="[
                        course.status === 'completed'
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                            : course.status === 'inprogress'
                            ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                    ]"
                    class="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium shrink-0"
                >
                    <span>{{ course.statusText }}</span>
                    <div
                        :class="[
                            course.status === 'completed'
                                ? 'bg-green-600 dark:bg-green-400'
                                : course.status === 'inprogress'
                                ? 'bg-orange-600 dark:bg-orange-400'
                                : 'bg-gray-600 dark:bg-gray-400'
                        ]"
                        class="w-2 h-2 rounded-full"
                    ></div>
                </div>

                <!-- Join Button -->
                <Button v-if="course.status === 'notstarted'" @click="openVirtualClassroom(course.id)" class="px-4 py-2 text-base font-semibold shrink-0">
                    {{ $t("sis.course.join") }}
                </Button>
            </div>
        </div>
    </div>
</template>

<script setup>
const router = useRouter();
const courses = ref([
    {
        id: 1,
        name: "هندسة ميكروويف الرادار",
        status: "notstarted",
        statusText: "لم يبدأ بعد",
        period: 'المحاضرة الأولى',
        time: "AM 09:00 - 09:45"
    },
    {
        id: 2,
        name: "سطح وعمق خاص",
        status: "completed",
        statusText: "مكتمل",
        period: 'المحاضرة الثانية',
        time: "AM 09:45 - 09:00"
    },
    {
        id: 3,
        name: "نظرية هوائيات الرادار وملحقاتها",
        status: "completed",
        statusText: "مكتمل",
        period: 'المحاضرة الثالثة',
        time: "AM 11:30 - 10:45"
    },
    {
        id: 4,
        name: "الليزر وتطبيقاته",
        status: "completed",
        statusText: "مكتمل",
        period: 'المحاضرة الرابعة',
        time: "AM 12:15 - 11:30"
    }
]);
const openVirtualClassroom = (courseId) => {
router.push(`/sis/course-attendance/2`);
}
</script>

<style scoped>
</style>
