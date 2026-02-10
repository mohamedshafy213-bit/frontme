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
                         <Building2 class="w-64 h-64 text-white transform rotate-12" />
                    </div>

                    <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-medium text-amber-300 mb-3">
                                <span>{{ currentDate }}</span>
                            </div>
                            <h1 class="text-3xl md:text-5xl font-bold font-display text-white mb-2">
                                {{ $t('sis.adminDashboard.welcome') }}
                            </h1>
                            <p class="text-surface-300 text-lg max-w-xl">
                                {{ $t('sis.adminDashboard.overviewText') }}
                            </p>
                        </div>

                        <!-- KPI Stats Pills -->
                        <div class="flex gap-4">
                            <div class="flex flex-col items-center justify-center bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 min-w-[120px]">
                                <span class="text-3xl font-bold text-amber-400">142</span>
                                <span class="text-xs text-surface-400 uppercase tracking-wider">{{ $t('sis.adminDashboard.classesToday') }}</span>
                            </div>
                            <div class="flex flex-col items-center justify-center bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 min-w-[120px]">
                                <span class="text-3xl font-bold text-blue-400">32</span>
                                <span class="text-xs text-surface-400 uppercase tracking-wider">{{ $t('sis.adminDashboard.activeClassrooms') }}</span>
                            </div>
                            <div class="flex flex-col items-center justify-center bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 min-w-[120px]">
                                <span class="text-3xl font-bold text-emerald-400">89%</span>
                                <span class="text-xs text-surface-400 uppercase tracking-wider">{{ $t('sis.adminDashboard.avgAttendance') }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Left Column: Needs Attention & System Status (4 cols) -->
            <div class="col-span-1 lg:col-span-4 flex flex-col gap-6">
                <!-- Needs Attention Widget -->
                <div class="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-surface-200 dark:border-slate-800 p-6 flex-1">
                    <div class="flex items-center justify-between mb-6">
                        <h2 class="text-xl font-bold text-surface-900 dark:text-white flex items-center gap-2">
                            <AlertCircle class="w-5 h-5 text-red-500" />
                            {{ $t('sis.adminDashboard.needsAttention') }}
                        </h2>
                    </div>

                    <div class="space-y-4">
                        <div v-for="item in attentionItems" :key="item.id" class="flex items-center justify-between p-4 rounded-xl bg-surface-50 dark:bg-slate-800/50 border border-surface-100 dark:border-slate-700 hover:border-surface-300 dark:hover:border-slate-600 transition cursor-pointer group">
                             <div class="flex items-center gap-3">
                                <div class="w-10 h-10 rounded-lg flex items-center justify-center" :class="item.bgClass">
                                    <component :is="item.icon" class="w-5 h-5" :class="item.textClass" />
                                </div>
                                <div>
                                    <h3 class="font-bold text-surface-900 dark:text-white text-sm group-hover:text-primary-600 transition-colors">{{ $t(item.label) }}</h3>
                                    <p class="text-xs text-surface-500 dark:text-surface-400">{{ item.count }} {{ $t('sis.adminDashboard.pending') }}</p>
                                </div>
                             </div>
                             <ArrowRight class="w-4 h-4 text-surface-400 group-hover:text-primary-500 transition-colors" />
                        </div>
                    </div>
                </div>

                <!-- System Status -->
                 <div class="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-surface-200 dark:border-slate-800 p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h2 class="text-lg font-bold text-surface-900 dark:text-white flex items-center gap-2">
                            <Server class="w-4 h-4 text-primary-500" />
                            {{ $t('sis.adminDashboard.systemStatus') }}
                        </h2>
                        <span class="flex h-3 w-3 relative">
                            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span class="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                        </span>
                    </div>
                    <div class="space-y-3">
                        <div class="flex justify-between items-center text-sm">
                            <span class="text-surface-600 dark:text-surface-400">{{ $t('sis.adminDashboard.serverUptime') }}</span>
                            <span class="font-mono font-bold text-emerald-600 dark:text-emerald-400">99.9%</span>
                        </div>
                         <div class="flex justify-between items-center text-sm">
                            <span class="text-surface-600 dark:text-surface-400">{{ $t('sis.adminDashboard.databaseLoad') }}</span>
                            <span class="font-mono font-bold text-amber-500">45%</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Column: Operational Feed & Quick Actions (8 cols) -->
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

                <!-- System Announcements -->
                <div class="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-surface-200 dark:border-slate-800 p-6 flex-1">
                     <div class="flex items-center justify-between mb-6">
                        <h2 class="text-xl font-bold text-surface-900 dark:text-white flex items-center gap-2">
                            <Megaphone class="w-5 h-5 text-blue-500" />
                            {{ $t('sis.adminDashboard.systemAnnouncements') }}
                        </h2>
                         <div class="flex items-center gap-4">
                            <button class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-colors shadow-sm hover:shadow-md">
                                <Plus class="w-4 h-4" />
                                {{ $t('sis.adminDashboard.newAlert') }}
                            </button>
                            <button class="text-sm text-primary-600 dark:text-primary-400 hover:underline">
                                {{ $t('sis.adminDashboard.noticeBoard.viewAll') }}
                            </button>
                        </div>
                    </div>

                    <div class="relative space-y-0 pl-4 before:absolute before:left-[23px] before:top-2 before:bottom-2 before:w-[2px] before:bg-surface-100 dark:before:bg-slate-800">
                        <div v-for="(log, index) in operationalLogs" :key="index" class="relative pl-8 pb-8 last:pb-0">
                             <div class="absolute left-[14px] top-1 w-5 h-5 rounded-full border-4 border-white dark:border-slate-900" :class="log.statusColor"></div>
                             
                             <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1">
                                 <h3 class="font-bold text-surface-900 dark:text-white text-sm">{{ log.title }}</h3>
                                 <span class="text-xs text-surface-400 font-mono">{{ log.time }}</span>
                             </div>
                             <p class="text-sm text-surface-500 dark:text-surface-400">{{ log.description }}</p>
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
    Building2, 
    AlertCircle, 
    ArrowRight, 
    Server, 
    Activity,
    UserPlus,
    FileText,
    BarChart,
    Megaphone,
    FileCheck,
    Users,
    Plus
} from 'lucide-vue-next';

const { t, locale } = useI18n();

const currentDate = computed(() => {
    return new Date().toLocaleDateString(locale.value === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
});

const quickActions = [
    { label: 'sis.adminDashboard.addStudent', icon: UserPlus },
    { label: 'sis.adminDashboard.processLeave', icon: FileCheck },
    { label: 'sis.adminDashboard.reports', icon: BarChart },
    { label: 'sis.adminDashboard.broadcast', icon: Megaphone },
];

const attentionItems = ref([
    { 
        id: 1, 
        label: 'sis.adminDashboard.leaveRequests', 
        count: 5, 
        icon: FileText, 
        bgClass: 'bg-amber-100 dark:bg-amber-900/20', 
        textClass: 'text-amber-600 dark:text-amber-400' 
    },
    { 
        id: 2, 
        label: 'sis.adminDashboard.gradeApprovals', 
        count: 12, 
        icon: FileCheck, 
        bgClass: 'bg-red-100 dark:bg-red-900/20', 
        textClass: 'text-red-600 dark:text-red-400' 
    },
    { 
        id: 3, 
        label: 'sis.adminDashboard.admissionApps', 
        count: 34, 
        icon: Users, 
        bgClass: 'bg-blue-100 dark:bg-blue-900/20', 
        textClass: 'text-blue-600 dark:text-blue-400' 
    },
]);

const operationalLogs = computed(() => [
    {
        title: t('sis.adminDashboard.logs.libraryTitle'),
        description: t('sis.adminDashboard.logs.libraryDesc'),
        time: "10:30 AM",
        statusColor: "bg-emerald-500"
    },
    {
        title: t('sis.adminDashboard.logs.gateTitle'),
        description: t('sis.adminDashboard.logs.gateDesc'),
        time: "09:15 AM",
        statusColor: "bg-blue-500"
    },
    {
        title: t('sis.adminDashboard.logs.admissionTitle'),
        description: t('sis.adminDashboard.logs.admissionDesc'),
        time: t('sis.adminDashboard.timeTags.yesterday'),
        statusColor: "bg-purple-500"
    }
]);

</script>
