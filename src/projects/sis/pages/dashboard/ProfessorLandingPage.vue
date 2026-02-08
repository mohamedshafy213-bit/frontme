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
                         <BookOpen class="w-64 h-64 text-white transform -rotate-12" />
                    </div>

                    <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-medium text-amber-300 mb-3">
                                <span>{{ currentDate }}</span>
                            </div>
                            <h1 class="text-3xl md:text-5xl font-bold font-display text-white mb-2">
                                {{ $t('sis.professorDashboard.welcome') }}
                            </h1>
                            <p class="text-surface-300 text-lg max-w-xl">
                                {{ $t('sis.professorDashboard.motivationalQuote') }}
                            </p>
                        </div>

                        <!-- Quick Stats Pills -->
                        <div class="flex gap-4">
                            <div class="flex flex-col items-center justify-center bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 min-w-[100px]">
                                <span class="text-3xl font-bold text-amber-400">4</span>
                                <span class="text-xs text-surface-400 uppercase tracking-wider">{{ $t('sis.professorDashboard.totalClasses') }}</span>
                            </div>
                            <div class="flex flex-col items-center justify-center bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 min-w-[100px]">
                                <span class="text-3xl font-bold text-emerald-400">145</span>
                                <span class="text-xs text-surface-400 uppercase tracking-wider">{{ $t('sis.professorDashboard.totalStudents') }}</span>
                            </div>
                             <div class="flex flex-col items-center justify-center bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 min-w-[100px]">
                                <span class="text-3xl font-bold text-blue-400">12</span>
                                <span class="text-xs text-surface-400 uppercase tracking-wider">{{ $t('sis.professorDashboard.totalHours') }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Left Column: Today's Schedule (4 cols) -->
            <div class="col-span-1 lg:col-span-4 flex flex-col gap-6">
                <!-- Today's Schedule Card -->
                <div class="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-surface-200 dark:border-slate-800 p-6 flex-1">
                    <div class="flex items-center justify-between mb-6">
                        <h2 class="text-xl font-bold text-surface-900 dark:text-white flex items-center gap-2">
                            <Calendar class="w-5 h-5 text-primary-500" />
                            {{ $t('sis.professorDashboard.todaysSchedule') }}
                        </h2>
                         <button class="text-sm text-primary-600 dark:text-primary-400 hover:underline">
                            {{ $t('viewAll') }}
                        </button>
                    </div>

                    <div class="relative space-y-8 pl-4 before:absolute before:left-[21px] before:top-2 before:bottom-2 before:w-[2px] before:bg-surface-200 dark:before:bg-slate-700">
                        <!-- Timeline Item (Active) -->
                        <div class="relative pl-8">
                            <!-- Dot -->
                            <div class="absolute left-[13px] top-1.5 w-4 h-4 rounded-full bg-emerald-500 ring-4 ring-emerald-100 dark:ring-emerald-900/30 animate-pulse"></div>
                            
                            <div class="flex flex-col">
                                <span class="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 mb-1">09:00 AM - 10:30 AM</span>
                                <div class="bg-surface-50 dark:bg-slate-800/50 rounded-xl p-4 border border-surface-200 dark:border-slate-700 transition hover:shadow-md cursor-pointer group">
                                    <div class="flex justify-between items-start mb-2">
                                        <h3 class="font-bold text-surface-900 dark:text-white group-hover:text-primary-500 transition-colors">CS101: Intro to CS</h3>
                                        <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">LIVE</span>
                                    </div>
                                    <p class="text-sm text-surface-500 dark:text-surface-400 mb-3">Room 302 • 45 Students</p>
                                    <button class="w-full py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium transition-colors">
                                        {{ $t('sis.professorDashboard.startClass') }}
                                    </button>
                                </div>
                            </div>
                        </div>

                         <!-- Timeline Item (Upcoming) -->
                        <div class="relative pl-8">
                            <!-- Dot -->
                            <div class="absolute left-[15px] top-1.5 w-3 h-3 rounded-full bg-surface-300 dark:bg-slate-600"></div>
                            
                            <div class="flex flex-col">
                                <span class="text-xs font-mono font-bold text-surface-500 mb-1">11:00 AM - 12:30 PM</span>
                                <div class="bg-white dark:bg-slate-900 rounded-xl p-4 border border-surface-100 dark:border-slate-800/50 transition hover:border-surface-300 dark:hover:border-slate-600">
                                    <h3 class="font-bold text-surface-900 dark:text-white">MATH202: Calculus II</h3>
                                    <p class="text-sm text-surface-500 dark:text-surface-400">Lab A • 32 Students</p>
                                    <button class="mt-3 w-full py-2 rounded-lg bg-surface-100 hover:bg-surface-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-surface-700 dark:text-surface-300 text-sm font-medium transition-colors border border-surface-200 dark:border-slate-700">
                                        {{ $t('sis.professorDashboard.prepare') }}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Column: Active Courses & Quick Actions (8 cols) -->
            <div class="col-span-1 lg:col-span-8 flex flex-col gap-6">
                
                <!-- Quick Actions Grid -->
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <button v-for="action in quickActions" :key="action.label" 
                        class="flex flex-col items-center justify-center p-6 bg-white dark:bg-slate-900 rounded-2xl border border-surface-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-95 transition-all duration-200 group">
                        <div class="w-12 h-12 rounded-xl bg-surface-50 dark:bg-slate-800 flex items-center justify-center mb-3 group-hover:bg-primary-50 dark:group-hover:bg-primary-900/20 transition-colors">
                            <component :is="action.icon" class="w-6 h-6 text-surface-600 dark:text-surface-400 group-hover:text-primary-600 dark:group-hover:text-primary-400" />
                        </div>
                        <span class="text-sm font-semibold text-surface-700 dark:text-surface-300">{{ $t(action.label) }}</span>
                    </button>
                </div>

                <!-- Active Courses Grid -->
                <div class="flex-1">
                     <div class="flex items-center justify-between mb-6">
                        <h2 class="text-xl font-bold text-surface-900 dark:text-white flex items-center gap-2">
                            <BookOpen class="w-5 h-5 text-amber-500" />
                            {{ $t('sis.professorDashboard.activeCourses') }}
                        </h2>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div v-for="course in activeCourses" :key="course.code" class="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-surface-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
                            <div class="flex justify-between items-start mb-4">
                                <div class="w-12 h-12 rounded-xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold">
                                    {{ course.code.substring(0, 2) }}
                                </div>
                                <div class="px-2 py-1 rounded text-xs font-bold bg-surface-100 text-surface-600 dark:bg-slate-800 dark:text-surface-400">
                                    {{ course.section }}
                                </div>
                            </div>
                            
                            <h3 class="text-lg font-bold text-surface-900 dark:text-white mb-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{{ course.name }}</h3>
                            <p class="text-sm text-surface-500 dark:text-surface-400 mb-4">{{ course.schedule }} • {{ course.room }}</p>
                            
                            <div class="flex items-center justify-between pt-4 border-t border-surface-100 dark:border-slate-800">
                                <div class="flex items-center gap-2 text-sm text-surface-600 dark:text-surface-300">
                                    <Users class="w-4 h-4" />
                                    <span>{{ course.students }} {{ $t('model.common.students') }}</span>
                                </div>
                                <button class="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1">
                                    {{ $t('sis.professorDashboard.manage') }} <ArrowRight class="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { 
    BookOpen, 
    Calendar, 
    CheckSquare, 
    FileText, 
    Mail, 
    Users,
    ArrowRight
} from 'lucide-vue-next';

const { t } = useI18n();

const currentDate = computed(() => {
    return new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
});

const quickActions = [
    { label: 'sis.professorDashboard.takeAttendance', icon: CheckSquare },
    { label: 'sis.professorDashboard.gradebook', icon: FileText },
    { label: 'sis.professorDashboard.emailClass', icon: Mail },
    { label: 'sis.professorDashboard.calendar', icon: Calendar },
];

const activeCourses = ref([
    {
        code: "CS101",
        name: "Introduction to Computer Science",
        section: "Section A",
        schedule: "Mon, Wed 09:00 AM",
        room: "Room 302",
        students: 45
    },
    {
        code: "MATH202",
        name: "Calculus II",
        section: "Section B",
        schedule: "Tue, Thu 11:00 AM",
        room: "Lab A",
        students: 32
    },
    {
        code: "ENG305",
        name: "Technical Writing",
        section: "Section A",
        schedule: "Fri 10:00 AM",
        room: "Room 105",
        students: 28
    },
    {
        code: "PHY101",
        name: "General Physics",
        section: "Lab Group",
        schedule: "Mon 02:00 PM",
        room: "Hall B",
        students: 18
    }
]);

</script>
