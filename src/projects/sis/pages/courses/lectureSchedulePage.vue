<template>
    <div class="flex flex-col lg:flex-row gap-6 p-4 h-full overflow-hidden">
        <!-- Sidebar: Calendar -->
        <div class="lg:w-80 shrink-0 flex flex-col gap-4">
            <div class="bg-surface-0 dark:bg-surface-900 p-4 rounded-xl border border-surface-200 dark:border-surface-700 shadow-sm">
                <!-- Using inline DatePicker as Calendar -->
                <DatePicker v-model="selectedDate" inline class="w-full border-none shadow-none" />
            </div>
            
            <!-- Daily Summary Card (Static) -->
            <div class="bg-primary-50 dark:bg-primary-900/20 p-4 rounded-xl border border-primary-100 dark:border-primary-800">
                <h3 class="text-primary-700 dark:text-primary-300 font-bold mb-1">{{ dayName }}</h3>
                <p class="text-primary-600 dark:text-primary-400 text-sm">{{ formattedDate }}</p>
                <div class="mt-4 flex items-center gap-2">
                    <div class="bg-primary-600 dark:bg-primary-500 text-white text-xs font-bold px-2 py-1 rounded-md">
                        {{ schedule.length }}
                    </div>
                    <span class="text-sm font-medium text-surface-600 dark:text-surface-300">{{ $t("sis.teacherDashboard.todaysClass") }}</span>
                </div>
            </div>
        </div>

        <!-- Main Content: Timeline -->
        <div class="flex-1 overflow-auto bg-surface-0 dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 p-6 shadow-sm">
            <h2 class="text-2xl font-bold mb-6 text-surface-900 dark:text-surface-50">{{ $t("sis.groupSchedule.dailySchedule") }}</h2>
            
            <div class="flex flex-col relative pb-10">
                <!-- Vertical Line -->
                <div class="absolute top-4 bottom-0 start-[6.5rem] w-0.5 bg-surface-200 dark:bg-surface-700 hidden md:block"></div>

                <!-- Timeline Items -->
                <div 
                    v-for="(item, index) in schedule" 
                    :key="item.id"
                    class="group flex flex-col md:flex-row gap-4 md:gap-8 mb-8 relative"
                >
                    <!-- Time Column -->
                    <div class="md:w-20 shrink-0 flex flex-col items-center md:items-end pt-1">
                        <span class="font-bold text-lg text-surface-900 dark:text-surface-100">{{ item.startTime }}</span>
                        <span class="text-xs text-surface-500 font-medium">{{ item.endTime }}</span>
                    </div>

                    <!-- Timeline Dot -->
                    <div class="hidden md:flex flex-col items-center z-10 pt-2">
                        <div 
                            class="w-4 h-4 rounded-full border-2 ring-4 ring-surface-0 dark:ring-surface-900 transition-colors"
                            :class="[
                                item.status === 'live' 
                                    ? 'bg-green-500 border-green-500 shadow-lg shadow-green-500/30 animate-pulse' 
                                    : item.status === 'completed' 
                                        ? 'bg-surface-300 dark:bg-surface-600 border-surface-300 dark:border-surface-600'
                                        : 'bg-white dark:bg-surface-800 border-primary-500'
                            ]"
                        ></div>
                    </div>

                    <!-- Card -->
                    <div class="flex-1">
                        <div 
                            class="rounded-xl border p-4 transition-all duration-200 hover:shadow-md"
                            :class="[
                                item.status === 'live'
                                    ? 'bg-white dark:bg-surface-800 border-green-200 dark:border-green-900/50 shadow-sm'
                                    : item.status === 'completed'
                                        ? 'bg-surface-50 dark:bg-surface-800/50 border-surface-200 dark:border-surface-700'
                                        : 'bg-white dark:bg-surface-800 border-surface-200 dark:border-surface-700'
                            ]"
                        >
                            <!-- Header -->
                            <div class="flex justify-between items-start mb-2">
                                <div class="flex items-center gap-2">
                                    <span 
                                        class="text-xs font-bold px-2 py-0.5 rounded text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-primary-900/30"
                                    >
                                        {{ item.periodName }}
                                    </span>
                                    <span 
                                        v-if="item.status === 'live'"
                                        class="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-full"
                                    >
                                        <span class="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                                        {{ $t("sis.groupSchedule.liveNow") }}
                                    </span>
                                </div>
                                <div class="text-surface-400 hover:text-surface-600 cursor-pointer">
                                    <MoreHorizontal class="w-5 h-5" />
                                </div>
                            </div>

                            <!-- Content -->
                            <h3 class="text-xl font-bold mb-1 text-surface-900 dark:text-surface-50">
                                {{ item.courseName }}
                            </h3>
                            
                            <div class="flex flex-wrap gap-y-2 gap-x-6 mt-3 text-sm text-surface-600 dark:text-surface-400">
                                <div class="flex items-center gap-2">
                                    <User class="w-4 h-4 text-primary-500" />
                                    <span>{{ item.instructor }}</span>
                                </div>
                                <div class="flex items-center gap-2">
                                    <MapPin class="w-4 h-4 text-primary-500" />
                                    <span>{{ item.room }}</span>
                                </div>
                                <div class="flex items-center gap-2">
                                    <Clock class="w-4 h-4 text-primary-500" />
                                    <span>{{ item.duration }} {{ $t("sis.period.minutes") }}</span>
                                </div>
                            </div>

                            <!-- Action -->
                            <div class="mt-4 pt-4 border-t border-surface-100 dark:border-surface-700/50 flex justify-end">
                                <Button 
                                    v-if="item.status === 'live' || item.status === 'upcoming'"
                                    :label="item.status === 'live' ? $t('sis.course.join') : $t('sis.groupSchedule.viewDetails')"
                                    :severity="item.status === 'live' ? 'success' : 'secondary'"
                                    :icon="item.status === 'live' ? 'Video' : 'Info'"
                                    class="w-full sm:w-auto"
                                    @click="handleAction(item)"
                                />
                                <span v-else class="text-sm font-medium text-surface-400 dark:text-surface-500 flex items-center gap-2 select-none">
                                    <CheckCircle class="w-4 h-4" />
                                    {{ $t("sis.teacherDashboard.syllabus.completed") }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { formatDate } from "@/utilities/functions";

const { t } = useI18n();
const router = useRouter();
const selectedDate = ref(new Date());

const dayName = computed(() => {
    return new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(selectedDate.value);
});

const formattedDate = computed(() => {
    return formatDate(selectedDate.value);
});

// Static Data - Enhanced with requested fields
const schedule = ref([
    {
        id: 1,
        periodName: "المحاضرة الأولى",
        courseName: "هندسة ميكروويف الرادار",
        instructor: "د. أحمد حسن",
        room: "قاعة 3ب - الدور الثاني",
        startTime: "09:00",
        endTime: "09:45",
        duration: 45,
        status: "completed",
    },
    {
        id: 2,
        periodName: "المحاضرة الثانية",
        courseName: "سطح وعمق خاص",
        instructor: "د. سارة محمود",
        room: "معمل الفيزياء",
        startTime: "09:45",
        endTime: "10:30",
        duration: 45,
        status: "live",
    },
    {
        id: 3,
        periodName: "المحاضرة الثالثة",
        courseName: "نظرية هوائيات الرادار",
        instructor: "أ.د. محمد علي",
        room: "قاعة المحاضرات الرئيسية",
        startTime: "10:45",
        endTime: "11:30",
        duration: 45,
        status: "upcoming",
    },
    {
        id: 4,
        periodName: "المحاضرة الرابعة",
        courseName: "الليزر وتطبيقاته",
        instructor: "د. هدى إبراهيم",
        room: "قاعة 4أ",
        startTime: "11:30",
        endTime: "12:15",
        duration: 45,
        status: "upcoming",
    }
]);

const handleAction = (item) => {
    if (item.status === 'live') {
        router.push(`/sis/course-attendance/2`);
    }
};
</script>

<style scoped>
/* Custom Scrollbar for timeline area if needed */
</style>
