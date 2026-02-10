<template>
    <div class="flex flex-col lg:flex-row gap-6 p-6 h-full bg-surface-50 dark:bg-surface-950 overflow-hidden">
        <!-- Sidebar: Calendar & Summary -->
        <div class="lg:w-80 shrink-0 flex flex-col gap-6">
            <!-- Calendar Widget -->
            <div class="bg-surface-0 dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-800 shadow-sm p-4">
                <DatePicker v-model="selectedDate" inline class="w-full !border-none !shadow-none" />
            </div>
            
            <!-- Daily Summary Card -->
            <div class="bg-primary-600 dark:bg-primary-700 p-5 rounded-2xl shadow-lg shadow-primary-500/20 ring-1 ring-white/20">
                <div class="flex items-start justify-between mb-8">
                    <div>
                        <p class="text-primary-100/80 text-xs font-semibold uppercase tracking-wider mb-1">Today's Overview</p>
                        <h3 class="text-2xl font-bold text-white capitalize">{{ dayName }}</h3>
                        <p class="text-primary-100 text-sm mt-0.5">{{ formattedDate }}</p>
                    </div>
                    <div class="bg-white/20 p-2.5 rounded-xl text-white backdrop-blur-sm">
                        <Calendar class="w-6 h-6" />
                    </div>
                </div>
                
                <div class="flex items-center gap-4 bg-primary-800/30 p-3 rounded-xl backdrop-blur-sm border border-white/10">
                    <div class="bg-primary-500/50 p-2 rounded-lg text-white">
                         <BookOpen class="w-5 h-5" />
                    </div>
                    <div>
                        <span class="block text-xl font-bold text-white leading-none mb-0.5">{{ loading ? '...' : schedule.length }}</span>
                        <span class="text-xs font-medium text-primary-200">{{ $t("sis.teacherDashboard.todaysClass") }}</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Main Content: Timeline -->
        <div class="flex-1 bg-surface-0 dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-800 shadow-sm p-6 overflow-y-auto">
            <div class="flex items-center justify-between mb-8">
                <h2 class="text-2xl font-bold text-surface-900 dark:text-surface-50">{{ $t("sis.groupSchedule.dailySchedule") }}</h2>
                <div class="hidden md:flex gap-2">
                     <span class="flex items-center gap-1.5 text-xs font-medium text-surface-500 dark:text-surface-400 bg-surface-100 dark:bg-surface-800 px-2 py-1 rounded-md">
                        <div class="w-2 h-2 rounded-full bg-green-500"></div> Live
                     </span>
                     <span class="flex items-center gap-1.5 text-xs font-medium text-surface-500 dark:text-surface-400 bg-surface-100 dark:bg-surface-800 px-2 py-1 rounded-md">
                        <div class="w-2 h-2 rounded-full bg-primary-500"></div> Upcoming
                     </span>
                     <span class="flex items-center gap-1.5 text-xs font-medium text-surface-500 dark:text-surface-400 bg-surface-100 dark:bg-surface-800 px-2 py-1 rounded-md">
                        <div class="w-2 h-2 rounded-full bg-surface-300 dark:bg-surface-600"></div> Completed
                     </span>
                </div>
            </div>
            
            <div v-if="loading" class="flex items-center justify-center py-12">
                <div class="text-surface-500 dark:text-surface-400">جاري التحميل...</div>
            </div>
            
            <div v-else-if="schedule.length === 0" class="flex items-center justify-center py-12">
                <div class="text-surface-500 dark:text-surface-400">لا توجد محاضرات في هذا التاريخ</div>
            </div>
            
            <div v-else class="flex flex-col relative pb-10 pl-2">
                <!-- Vertical Connector Line with Gradient Fade -->
                <div class="absolute top-3 bottom-0 start-[19px] w-0.5 bg-linear-to-b from-surface-200 via-surface-200 to-transparent dark:from-surface-700 dark:via-surface-700 hidden md:block"></div>

                <!-- Timeline Items -->
                <div 
                    v-for="(item, index) in schedule" 
                    :key="item.id"
                    class="group flex gap-6 mb-10 relative"
                >
                    <!-- Timeline Status Dot Column -->
                    <div class="hidden md:flex flex-col items-center shrink-0 z-10 pt-1.5">
                        <div 
                            class="w-3.5 h-3.5 rounded-full border-2 ring-4 ring-surface-0 dark:ring-surface-900 transition-all duration-500"
                            :class="[
                                item.status === 'live' 
                                    ? 'bg-green-500 border-green-500 ring-green-50 dark:ring-green-900/20 shadow-[0_0_0_4px_rgba(34,197,94,0.15)] scale-125' 
                                    : item.status === 'completed' 
                                        ? 'bg-surface-300 dark:bg-surface-600 border-surface-300 dark:border-surface-600'
                                        : item.status === 'cancelled'
                                            ? 'bg-red-300 dark:bg-red-600 border-red-300 dark:border-red-600'
                                            : 'bg-primary-500 border-primary-500'
                            ]"
                        >
                             <div v-if="item.status === 'live'" class="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-75"></div>
                        </div>
                    </div>

                    <!-- Content Column -->
                    <div class="flex-1 min-w-0">
                        <!-- Time Row (Above Card) -->
                        <div class="flex items-center gap-3 mb-3">
                            <div class="font-mono font-bold text-sm text-surface-900 dark:text-surface-100">
                                {{ item.startTime }} - {{ item.endTime }}
                            </div>
                            <span v-if="item.status === 'live'" class="text-xs font-bold text-green-600 dark:text-green-400">
                                {{ $t("sis.groupSchedule.currentlyLive") }}
                            </span>
                        </div>

                        <!-- Lecture Card -->
                        <div 
                            class="rounded-2xl border p-5 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg backdrop-blur-md"
                            :class="[
                                item.status === 'live'
                                    ? 'bg-white/80 dark:bg-surface-800/80 border-green-200 dark:border-green-800 shadow-md ring-1 ring-green-100 dark:ring-green-900/30'
                                    : item.status === 'completed'
                                        ? 'bg-surface-50/50 dark:bg-surface-800/30 border-surface-100 dark:border-surface-800 grayscale-[0.5]'
                                        : item.status === 'cancelled'
                                            ? 'bg-red-50/50 dark:bg-red-900/20 border-red-200 dark:border-red-800 grayscale-[0.3]'
                                            : 'bg-white dark:bg-surface-800 border-surface-200 dark:border-surface-700'
                            ]"
                        >
                            <!-- Card Header -->
                            <div class="flex justify-between items-start mb-2">
                                <span v-if="item.status === 'live'" class="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white bg-green-500 px-2.5 py-1 rounded-full shadow-sm shadow-green-500/30 mb-2">
                                    {{ $t("sis.groupSchedule.liveNow") }} <span class="text-green-100 font-normal ml-0.5">{{ item.periodName }}</span>
                                </span>
                                <span 
                                    v-else 
                                    class="text-[10px] font-bold px-2 py-0.5 rounded-md tracking-wider uppercase mb-2"
                                    :class="[
                                        item.status === 'completed' 
                                            ? 'bg-surface-200 text-surface-600 dark:bg-surface-700 dark:text-surface-400' 
                                            : item.status === 'cancelled'
                                                ? 'bg-red-200 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                : 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300'
                                    ]"
                                >
                                    {{ getLocalizedStatus(item) }}
                                </span>
                            </div>

                            <!-- Content -->
                            <div class="flex flex-col sm:flex-row justify-between gap-4">
                                <div>
                                    <h3 class="text-xl font-bold mb-2 text-surface-900 dark:text-surface-50">
                                        {{ item.courseName }}
                                    </h3>
                                    
                                    <div class="flex flex-wrap items-center gap-4 text-sm text-surface-500 dark:text-surface-400">
                                        <div class="flex items-center gap-1.5">
                                            <User class="w-4 h-4 text-surface-400" />
                                            <span class="font-medium">{{ item.instructor }}</span>
                                        </div>
                                        <div class="flex items-center gap-1.5">
                                            <MapPin class="w-4 h-4 text-surface-400" />
                                            <span class="font-medium">{{ item.room }}</span>
                                        </div>
                                    </div>
                                </div>

                                <!-- Actions -->
                                <div class="flex items-center self-start sm:self-center mt-2 sm:mt-0">
                                    <Button 
                                        v-if="item.status === 'live' || item.status === 'upcoming'"
                                        :label="$t('sis.course.join')"
                                        severity="primary"
                                        icon="Video"
                                        class="w-full sm:w-auto shadow-lg shadow-blue-500/20 !font-bold hover:scale-[1.02] transition-transform"
                                        @click="handleAction(item)"
                                    />
                                     <Button 
                                        v-else-if="item.status === 'upcoming'"
                                        :label="$t('sis.groupSchedule.viewDetails')"
                                        severity="secondary"
                                        outlined
                                        class="w-full sm:w-auto bg-surface-50 dark:bg-surface-800 border-surface-200 hover:bg-surface-100 dark:hover:bg-surface-700 text-sm"
                                        @click="handleAction(item)"
                                    />
                                     <Button 
                                        v-else
                                        label="Archive"
                                        severity="secondary"
                                        text
                                        class="!px-3 text-surface-400 hover:text-surface-600"
                                        disabled
                                    /> 
                                </div>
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
import { useCourseStore } from "@/projects/sis/stores/courseStore";

const { t, locale } = useI18n();
const router = useRouter();
const courseStore = useCourseStore();
const selectedDate = ref(new Date());
const schedule = ref([]);
const loading = ref(false);

const dayName = computed(() => {
    return new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(selectedDate.value);
});

const formattedDate = computed(() => {
    return new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', year: 'numeric' }).format(selectedDate.value);
});

// Format date to YYYY-MM-DD
const formatDateOnly = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Map API status text to internal status type for styling
const getStatusType = (statusAr, statusEn) => {
    // Check Arabic status first
    if (statusAr === 'ملغاة' || statusEn === 'Cancelled') {
        return 'cancelled';
    }
    if (statusAr === 'جارية' || statusEn === 'Ongoing') {
        return 'live';
    }
    if (statusAr === 'منتهية' || statusEn === 'Ended') {
        return 'completed';
    }
    if (statusAr === 'قادمة' || statusEn === 'Upcoming') {
        return 'upcoming';
    }
    // Fallback
    return 'upcoming';
};

// Get localized status for a meeting item
const getLocalizedStatus = (item) => {
    if (locale.value === 'ar') {
        return item.statusAr || '';
    }
    return item.statusEn || '';
};

// Map API response to schedule format
const mapMeetingToSchedule = (meeting) => {
    const status = getStatusType(meeting.statusAr, meeting.statusEn);
    
    return {
        id: meeting.id,
        periodName: meeting.statusAr || `المحاضرة ${meeting.id}`,
        courseName: meeting.courseName || '',
        instructor: meeting.instructorName || '',
        room: meeting.hallName || '',
        startTime: meeting.meetingStart || '',
        endTime: meeting.meetingEnd || '',
        duration: 45, // Default duration, can be calculated if needed
        status: status,
        statusAr: meeting.statusAr,
        statusEn: meeting.statusEn,
        courseSemesterSectionId: meeting.courseSemesterSectionId,
        hallId: meeting.hallId,
        courseInstructorId: meeting.courseInstructorId,
        periodId: meeting.periodId,
        periodSort: meeting.periodSort || 0,
    };
};

// Fetch meetings for selected date
const fetchMeetings = async () => {
    loading.value = true;
    try {
        const dateOnly = formatDateOnly(selectedDate.value);
        const meetings = await courseStore.getTodayMeetings(dateOnly);
        // API already orders by PeriodSort, so we just map the results
        schedule.value = meetings.map(mapMeetingToSchedule);
    } catch (error) {
        console.error("Error fetching meetings:", error);
        schedule.value = [];
    } finally {
        loading.value = false;
    }
};

// Watch for date changes
watch(selectedDate, () => {
    fetchMeetings();
}, { immediate: true });

const handleAction = (item) => {
    if (item.status === 'live' || item.status === 'upcoming') {
        router.push(`/sis/course-attendance/${item.id}`);
    }
    // Handle view details if needed
};
</script>

<style scoped>
/* Ensure smooth transitions */
.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
