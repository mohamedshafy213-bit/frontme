<template>
    <div class="min-h-screen bg-surface-50 dark:bg-slate-950 p-4 md:p-6 transition-colors duration-300">
        <!-- Dashboard Grid -->
        <div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            <!-- Welcome Hero (Full Width) -->
            <div class="col-span-1 lg:col-span-12">
                <div class="relative overflow-hidden rounded-3xl bg-surface-900 dark:bg-slate-900 text-white shadow-xl p-6 md:p-10">
                    <!-- Background Pattern/Gradient -->
                    <div class="absolute inset-0 bg-gradient-to-r from-primary-900 via-primary-800 to-primary-700 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 opacity-90"></div>
                    <div class="absolute top-0 right-0 p-10 opacity-10">
                         <GraduationCap class="w-64 h-64 text-white transform rotate-12" />
                    </div>

                    <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-medium text-amber-300 mb-3">
                                <span>{{ currentDate }}</span>
                            </div>
                            <h1 class="text-3xl md:text-5xl font-bold font-display text-white mb-2">
                                {{ $t('sis.studentDashboard.welcome') }}
                            </h1>
                            <p class="text-surface-300 text-lg max-w-xl">
                                {{ $t('sis.studentDashboard.motivationalQuote') }}
                            </p>
                        </div>

                        <!-- Quick Stats Pills -->
                        <div class="flex gap-4">
                            <div class="flex flex-col items-center justify-center bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 min-w-[100px]">
                                <span class="text-3xl font-bold text-amber-400">3.85</span>
                                <span class="text-sm text-surface-400 uppercase tracking-wider">{{ $t('sis.studentDashboard.gpa') }}</span>
                            </div>
                            <div class="flex flex-col items-center justify-center bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 min-w-[100px]">
                                <span class="text-3xl font-bold text-emerald-400">94%</span>
                                <span class="text-sm text-surface-400 uppercase tracking-wider">{{ $t('sis.studentDashboard.attendanceRate') }}</span>
                            </div>
                            <div class="flex flex-col items-center justify-center bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 min-w-[100px]">
                                <span class="text-3xl font-bold text-blue-400">85</span>
                                <span class="text-sm text-surface-400 uppercase tracking-wider text-center line-clamp-2 md:line-clamp-none">{{ $t('sis.studentDashboard.credits') }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Left Column: Timeline & Schedule (4 cols) -->
            <div class="col-span-1 lg:col-span-4 flex flex-col gap-6">
                <!-- Today's Schedule Card -->
                <div class="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-surface-200 dark:border-slate-800 p-6 flex-1">
                    <div class="flex items-center justify-between mb-6">
                        <h2 class="text-xl font-bold text-surface-900 dark:text-white flex items-center gap-2">
                            <Calendar class="w-5 h-5 text-primary-500" />
                            {{ $t('sis.studentDashboard.todaysSchedule') }}
                        </h2>
                         <button class="text-sm text-primary-600 dark:text-primary-400 hover:underline">
                            {{ $t('viewAll') }}
                        </button>
                    </div>

                    <div class="relative space-y-8 pl-4 before:absolute before:left-[21px] before:top-2 before:bottom-2 before:w-[2px] before:bg-surface-200 dark:before:bg-slate-700">
                        
                        <!-- Loading State -->
                        <div v-if="loadingSchedule" class="flex items-center justify-center py-8">
                            <span class="text-surface-500 dark:text-surface-400">Loading schedule...</span>
                        </div>

                        <!-- Empty State -->
                        <div v-else-if="schedule.length === 0" class="flex items-center justify-center py-8 relative pl-8">
                            <span class="text-surface-500 dark:text-surface-400">No lectures scheduled for today</span>
                        </div>

                        <!-- Dynamic Timeline Items -->
                        <div v-else v-for="(item, index) in schedule" :key="item.id" class="relative pl-8">
                            <!-- Dot -->
                            <div 
                                class="absolute left-[13px] top-1.5 w-4 h-4 rounded-full border-2 ring-4 ring-surface-0 dark:ring-surface-900 transition-all duration-300"
                                :class="[
                                    item.status === 'live' 
                                        ? 'bg-emerald-500 border-emerald-500 ring-emerald-100 dark:ring-emerald-900/30 animate-pulse left-[13px]' 
                                        : 'bg-surface-300 dark:bg-slate-600 border-surface-300 dark:border-slate-600 left-[15px] !w-3 !h-3'
                                ]"
                            ></div>
                            
                            <div class="flex flex-col">
                                <span class="text-xs font-mono font-bold mb-1" :class="item.status === 'live' ? 'text-emerald-600 dark:text-emerald-400' : 'text-surface-500'">
                                    {{ item.startTime }} - {{ item.endTime }}
                                </span>
                                <div 
                                    class="rounded-xl p-4 border transition hover:shadow-md cursor-pointer group"
                                    :class="[
                                        item.status === 'live' 
                                            ? 'bg-surface-50 dark:bg-slate-800/50 border-surface-200 dark:border-slate-700' 
                                            : 'bg-white dark:bg-slate-900 border-surface-100 dark:border-slate-800/50 hover:border-surface-300 dark:hover:border-slate-600'
                                    ]"
                                >
                                    <div class="flex justify-between items-start mb-2">
                                        <h3 class="font-bold text-surface-900 dark:text-white group-hover:text-primary-500 transition-colors">{{ item.courseName }}</h3>
                                        <span 
                                            v-if="item.status === 'live'" 
                                            class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                                        >
                                            LIVE
                                        </span>
                                        <span 
                                            v-else 
                                            class="px-2 py-0.5 rounded text-[10px] font-bold bg-surface-100 text-surface-600 dark:bg-surface-800 dark:text-surface-400"
                                        >
                                            {{ getLocalizedStatus(item) }}
                                        </span>
                                    </div>
                                    <p class="text-sm text-surface-500 dark:text-surface-400 mb-3">{{ item.instructor }} • {{ item.room }}</p>
                                    
                                    <button 
                                        v-if="item.status === 'live'"
                                        @click="router.push(`/sis/course-attendance/${item.id}`)"
                                        class="w-full py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium transition-colors"
                                    >
                                        {{ $t('sis.studentDashboard.enterClass') }}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Column: Bento Grid & Content (8 cols) -->
            <div class="col-span-1 lg:col-span-8 flex flex-col gap-6">
                
                <!-- Quick Access Grid -->
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <button v-for="action in quickActions" :key="action.label" 
                        class="flex flex-col items-center justify-center p-6 bg-white dark:bg-slate-900 rounded-2xl border border-surface-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-200 group">
                        <div class="w-12 h-12 rounded-xl bg-surface-50 dark:bg-slate-800 flex items-center justify-center mb-3 group-hover:bg-primary-50 dark:group-hover:bg-primary-900/20 transition-colors">
                            <component :is="action.icon" class="w-6 h-6 text-surface-600 dark:text-surface-400 group-hover:text-primary-600 dark:group-hover:text-primary-400" />
                        </div>
                        <span class="text-sm font-semibold text-surface-700 dark:text-surface-300">{{ $t(action.label) }}</span>
                    </button>
                </div>

                <!-- Announcements & News -->
                <div class="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-surface-200 dark:border-slate-800 p-6 flex-1">
                     <div class="flex items-center justify-between mb-6">
                        <h2 class="text-xl font-bold text-surface-900 dark:text-white flex items-center gap-2">
                            <Bell class="w-5 h-5 text-amber-500" />
                            {{ $t('sis.studentDashboard.announcements') }}
                        </h2>
                    </div>

                    <div class="space-y-4">
                        <div v-for="news in announcements" :key="news.id" class="flex gap-4 p-4 rounded-xl hover:bg-surface-50 dark:hover:bg-slate-800/50 transition cursor-pointer border border-transparent hover:border-surface-200 dark:hover:border-slate-700">
                            <div class="flex-shrink-0 w-12 h-12 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold text-xs flex-col">
                                <span>{{ news.date.day }}</span>
                                <span class="uppercase">{{ news.date.month }}</span>
                            </div>
                            <div>
                                <h3 class="font-bold text-surface-900 dark:text-white mb-1">{{ news.title }}</h3>
                                <p class="text-sm text-surface-500 dark:text-surface-400 line-clamp-2">{{ news.summary }}</p>
                                 <div class="mt-2 flex gap-2">
                                    <span v-if="news.urgent" class="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300">URGENT</span>
                                    <span class="text-xs text-surface-400">{{ news.time }}</span>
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
import { computed, ref, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { useCourseStore } from "@/projects/sis/stores/courseStore";
import { 
    GraduationCap, 
    Calendar, 
    Bell, 
    BookOpen, 
    FileText, 
    OctagonAlert, 
    Library, 
    Clock, 
    User,
    CheckCircle,
    MapPin
} from 'lucide-vue-next';

const { t, locale } = useI18n();
const router = useRouter();
const courseStore = useCourseStore();

const currentDate = computed(() => {
    return new Date().toLocaleDateString(locale.value === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
});

const schedule = ref([]);
const loadingSchedule = ref(false);

const quickActions = [
    { label: 'sis.studentDashboard.courses', icon: BookOpen },
    { label: 'sis.studentDashboard.grades', icon: FileText },
    { label: 'sis.studentDashboard.punishments', icon: OctagonAlert },
    { label: 'sis.studentDashboard.library', icon: Library },
];

const announcements = ref([
    {
        id: 1,
        title: "تعليمات اختبارات اللياقة البدنية",
        summary: "تبدأ اختبارات اللياقة البدنية للفصل الدراسي الثاني يوم الأحد القادم. يرجى مراجعة الجدول المعلن.",
        date: { day: '12', month: 'OCT' },
        time: '2 hours ago',
        urgent: true
    },
    {
        id: 2,
        title: "أجازة رسمية",
        summary: "تقرر اعتبار يوم الأربعاء القادم أجازة رسمية لجميع المراحل الدراسية.",
        date: { day: '10', month: 'OCT' },
        time: '1 day ago',
        urgent: true
    },
     {
        id: 3,
        title: "تعديل جدول المحاضرات العسكرية",
        summary: "تم تعديل مواعيد محاضرات التاريخ العسكري للأسبوع القادم. يرجى مراجعة الجدول الجديد على النظام.",
        date: { day: '08', month: 'OCT' },
        time: '3 days ago',
        urgent: false
    }
]);

// --- Schedule Logic ---

const formatDateOnly = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const getStatusType = (statusAr, statusEn) => {
    if (statusAr === 'ملغاة' || statusEn === 'Cancelled') return 'cancelled';
    if (statusAr === 'جارية' || statusEn === 'Ongoing') return 'live';
    if (statusAr === 'منتهية' || statusEn === 'Ended') return 'completed';
    return 'upcoming';
};

const getLocalizedStatus = (item) => {
    return locale.value === 'ar' ? (item.statusAr || '') : (item.statusEn || '');
};

const mapMeetingToSchedule = (meeting) => {
    const status = getStatusType(meeting.statusAr, meeting.statusEn);
    return {
        id: meeting.id,
        courseName: meeting.courseName || '',
        instructor: meeting.instructorName || '',
        room: meeting.hallName || '',
        startTime: meeting.meetingStart || '',
        endTime: meeting.meetingEnd || '',
        status: status,
        statusAr: meeting.statusAr,
        statusEn: meeting.statusEn,
    };
};

const fetchTodaySchedule = async () => {
    loadingSchedule.value = true;
    try {
        const dateOnly = formatDateOnly(new Date());
        const meetings = await courseStore.getTodayMeetings(dateOnly);
        schedule.value = meetings.map(mapMeetingToSchedule);
    } catch (error) {
        console.error("Error fetching schedule:", error);
        schedule.value = [];
    } finally {
        loadingSchedule.value = false;
    }
};

onMounted(() => {
    fetchTodaySchedule();
});

</script>


