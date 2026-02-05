<template>
    <div class="space-y-6 font-sans">
        <!-- Header & Breadcrumb -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">
                    {{ t("sis.teacherDashboard.welcome") }}
                </h1>
                <nav class="flex text-sm text-surface-500 dark:text-surface-400 mt-1">
                    <span class="hover:text-primary-600 cursor-pointer">{{ t("sis.dashboard") }}</span>
                    <span class="mx-2">/</span>
                    <span class="text-primary-600 font-semibold">Teacher Dashboard</span>
                </nav>
            </div>
        </div>

        <!-- Row 1: Profile & Stats -->
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <!-- Profile Widget -->
            <div class="xl:col-span-4">
                <div class="relative group bg-[#3D5EE1] rounded-xl shadow-sm overflow-hidden w-full min-h-[160px] flex flex-col justify-center">
                    <!-- Decorative background elements -->
                    <div class="absolute inset-0 pointer-events-none overflow-hidden select-none">
                        <img :src="circleShape" alt="Bg" class="absolute end-[-20px] bottom-[-10px] w-[80px] opacity-20">
                        <img :src="shape02" alt="Bg" class="absolute start-[-10px] bottom-[10px] w-[40px] opacity-20">
                        <img :src="shape04" alt="Bg" class="absolute top-[10px] end-[40px] w-[20px] opacity-20">
                    </div>

                    <!-- Content Body -->
                    <div class="p-6 relative z-10 w-full">
                        <div class="flex items-center gap-4">
                            <!-- Avatar -->
                            <div class="flex-shrink-0 w-20 h-20 rounded-lg bg-white/20 p-1 overflow-hidden backdrop-blur-sm">
                                <img :src="teacher05" alt="Profile" class="w-full h-full object-cover rounded-md">
                            </div>
                            
                            <!-- Details -->
                            <div class="flex flex-col justify-center min-w-0 text-white flex-1">
                                <h3 class="text-xl font-bold leading-6 truncate mb-1">Mark Willy</h3>
                                <p class="text-blue-100 text-sm mb-2">Teacher</p>
                                <span class="inline-block bg-white/20 text-white text-xs font-medium px-2 py-0.5 rounded backdrop-blur-sm w-fit">
                                    ID: 36545
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Stats Widgets -->
            <div class="xl:col-span-8">
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 h-full">
                    <!-- Total Classes -->
                    <div class="bg-white dark:bg-surface-900 p-5 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 flex items-center gap-4 hover:shadow-md transition-all">
                         <div class="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                             <UserCheck class="w-6 h-6" />
                         </div>
                         <div>
                             <span class="block text-2xl font-bold text-surface-900 dark:text-surface-0">04/06</span>
                             <span class="text-sm text-surface-500 font-medium">{{ t("sis.teacherDashboard.stats.totalClasses") }}</span>
                         </div>
                    </div>

                    <!-- Total Students -->
                    <div class="bg-white dark:bg-surface-900 p-5 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 flex items-center gap-4 hover:shadow-md transition-all">
                         <div class="w-12 h-12 rounded-full bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                             <Users class="w-6 h-6" />
                         </div>
                         <div>
                             <span class="block text-2xl font-bold text-surface-900 dark:text-surface-0">40/60</span>
                             <span class="text-sm text-surface-500 font-medium">{{ t("sis.teacherDashboard.stats.totalStudents") }}</span>
                         </div>
                    </div>

                    <!-- Total Lessons -->
                    <div class="bg-white dark:bg-surface-900 p-5 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 flex items-center gap-4 hover:shadow-md transition-all">
                         <div class="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                             <BookOpen class="w-6 h-6" />
                         </div>
                         <div>
                             <span class="block text-2xl font-bold text-surface-900 dark:text-surface-0">30/50</span>
                             <span class="text-sm text-surface-500 font-medium">{{ t("sis.teacherDashboard.stats.totalLessons") }}</span>
                         </div>
                    </div>

                    <!-- Total Hours -->
                    <div class="bg-white dark:bg-surface-900 p-5 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 flex items-center gap-4 hover:shadow-md transition-all">
                         <div class="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                             <Clock class="w-6 h-6" />
                         </div>
                         <div>
                             <span class="block text-2xl font-bold text-surface-900 dark:text-surface-0">15/20</span>
                             <span class="text-sm text-surface-500 font-medium">{{ t("sis.teacherDashboard.stats.totalHours") }}</span>
                         </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Row 2: Syllabus, Today's Class, Upcoming Events -->
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <!-- Syllabus -->
            <div class="xl:col-span-4 bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6 flex flex-col">
                <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0 mb-6">{{ t("sis.teacherDashboard.syllabus.title") }}</h3>
                <div class="flex-1 flex items-center justify-center relative min-h-[200px]">
                    <Doughnut :data="syllabusChartData" :options="doughnutOptions" />
                    <div class="absolute inset-0 flex items-center justify-center pointer-events-none flex-col">
                         <span class="text-3xl font-bold text-surface-900 dark:text-surface-0">90%</span>
                    </div>
                </div>
                <div class="mt-6 space-y-3">
                     <div class="flex items-center justify-between p-3 rounded-lg bg-surface-50 dark:bg-surface-800">
                         <div class="flex items-center gap-2">
                             <span class="w-3 h-3 rounded-full bg-blue-600"></span>
                             <span class="text-sm font-medium text-surface-700 dark:text-surface-200">{{ t("sis.teacherDashboard.syllabus.completed") }}</span>
                         </div>
                         <span class="text-sm font-bold text-surface-900 dark:text-surface-0">90%</span>
                     </div>
                     <div class="flex items-center justify-between p-3 rounded-lg bg-surface-50 dark:bg-surface-800">
                         <div class="flex items-center gap-2">
                             <span class="w-3 h-3 rounded-full bg-red-500"></span>
                             <span class="text-sm font-medium text-surface-700 dark:text-surface-200">{{ t("sis.teacherDashboard.syllabus.pending") }}</span>
                         </div>
                         <span class="text-sm font-bold text-surface-900 dark:text-surface-0">10%</span>
                     </div>
                </div>
            </div>

            <!-- Today's Class -->
            <div class="xl:col-span-4 bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6 flex flex-col">
                 <div class="flex items-center justify-between mb-6">
                     <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.teacherDashboard.todaysClass") }}</h3>
                     <div class="flex gap-2 text-sm text-surface-500">
                         <span>16 Jun 2024</span>
                     </div>
                 </div>
                 <div class="space-y-4 overflow-y-auto custom-scrollbar flex-1 pe-1">
                     <div v-for="(cls, idx) in todaysClasses" :key="idx" class="flex items-center gap-4 p-4 rounded-xl border border-surface-100 dark:border-surface-700 hover:border-primary-200 transition-colors bg-surface-50 dark:bg-surface-800">
                         <div class="w-12 h-12 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0 border border-surface-100">
                             <img :src="cls.icon" class="w-6 h-6">
                         </div>
                         <div class="flex-1 min-w-0">
                             <h4 class="font-bold text-surface-900 dark:text-surface-0 text-sm truncate">{{ cls.subject }}</h4>
                             <p class="text-xs text-surface-500 mt-1 flex items-center gap-1">
                                 <Clock class="w-3 h-3" /> {{ cls.time }}
                             </p>
                         </div>
                         <div class="text-end">
                             <span class="block font-bold text-surface-900 dark:text-surface-0 text-sm">{{ cls.grade }}</span>
                             <span class="text-xs text-surface-500">Grade</span>
                         </div>
                     </div>
                 </div>
            </div>
            
            <!-- Upcoming Events -->
             <div class="xl:col-span-4 bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.teacherDashboard.upcomingEvents") }}</h3>
                    <button class="bg-primary-50 text-primary-600 hover:bg-primary-100 p-1.5 rounded-lg transition-colors">
                        <Plus class="w-4 h-4" />
                    </button>
                </div>
                <div class="space-y-0 relative">
                     <!-- Vertical Line -->
                     <div class="absolute start-[19px] top-2 bottom-4 w-0.5 bg-surface-200 dark:bg-surface-700 pointer-events-none"></div>

                     <div v-for="(event, i) in upcomingEvents" :key="i" class="flex gap-4 relative pb-6 last:pb-0 group">
                         <div class="w-10 h-10 rounded-full bg-white border-2 border-primary-500 shrink-0 z-10 flex items-center justify-center text-xs font-bold text-surface-700 group-hover:border-primary-600 transition-colors">
                             {{ event.day }}
                         </div>
                         <div class="flex-1 pt-1">
                             <h6 class="font-bold text-surface-900 dark:text-surface-0 text-sm mb-1 group-hover:text-primary-600 transition-colors cursor-pointer">{{ event.title }}</h6>
                             <p class="text-xs text-surface-500 mb-2">{{ event.time }}</p>
                             <div class="flex items-center gap-2 text-xs text-surface-400">
                                 <MapPin class="w-3 h-3" /> {{ event.location }}
                             </div>
                         </div>
                     </div>
                </div>
            </div>
        </div>
        
        <!-- Row 3: Student Marks & Best Performers -->
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <!-- Student Marks -->
            <div class="xl:col-span-8 bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">Student Marks</h3>
                    <!-- Dropdown -->
                     <div class="relative">
                        <button class="flex items-center gap-2 text-surface-500 hover:text-surface-700 text-sm font-medium border border-surface-200 rounded-lg px-3 py-1.5">
                            All Classes <ChevronDown class="w-3 h-3" />
                        </button>
                    </div>
                </div>
                <div class="overflow-x-auto rounded-xl border border-surface-100 dark:border-surface-800">
                    <table class="w-full text-sm text-left">
                        <thead class="bg-surface-50 dark:bg-surface-800 text-surface-500 uppercase text-xs font-semibold tracking-wider">
                            <tr>
                                <th class="px-6 py-4">Student</th>
                                <th class="px-6 py-4">Class</th>
                                <th class="px-6 py-4">Maths</th>
                                <th class="px-6 py-4">Physics</th>
                                <th class="px-6 py-4">Chemistry</th>
                                <th class="px-6 py-4">Total</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-surface-100 dark:divide-surface-800">
                            <tr v-for="(mark, i) in studentMarks" :key="i" class="hover:bg-surface-50/50 dark:hover:bg-surface-800/50 transition-colors">
                                <td class="px-6 py-4 font-medium text-surface-900 dark:text-surface-0 flex items-center gap-3">
                                    <div class="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-xs font-bold uppercase">
                                        {{ mark.name.charAt(0) }}
                                    </div>
                                    {{ mark.name }}
                                </td>
                                <td class="px-6 py-4">{{ mark.class }}</td>
                                <td class="px-6 py-4 text-surface-600">{{ mark.maths }}</td>
                                <td class="px-6 py-4 text-surface-600">{{ mark.physics }}</td>
                                <td class="px-6 py-4 text-surface-600">{{ mark.chemistry }}</td>
                                <td class="px-6 py-4 font-bold text-surface-900 dark:text-surface-0">{{ mark.total }}%</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Best Performers -->
            <div class="xl:col-span-4 bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6">
                <div class="flex items-center justify-between mb-6">
                     <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.teacherDashboard.bestPerformers") }}</h3>
                     <MoreHorizontal class="w-5 h-5 text-surface-400 cursor-pointer" />
                </div>
                <div class="space-y-4">
                     <div v-for="(item, i) in bestPerformers" :key="i" class="flex items-center gap-4 p-4 rounded-xl bg-surface-50 dark:bg-surface-800 border border-surface-100 hover:border-surface-200 transition-colors cursor-pointer group">
                         <div class="w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-sm">
                             <img :src="`https://ui-avatars.com/api/?name=${item.class}&background=random`" class="w-full h-full object-cover">
                         </div>
                         <div class="flex-1 min-w-0">
                             <h4 class="font-bold text-surface-900 dark:text-surface-0 text-sm group-hover:text-primary-600 transition-colors">{{ item.class }}</h4>
                             <p class="text-xs text-surface-500 mt-0.5">Top Performer</p>
                             
                             <!-- Mini Progress -->
                             <div class="w-full bg-surface-200 h-1 mt-2 rounded-full overflow-hidden">
                                 <div class="bg-green-500 h-1 rounded-full" :style="{ width: item.percentage + '%' }"></div>
                             </div>
                         </div>
                         <div class="shrink-0">
                             <Trophy class="w-5 h-5 text-amber-500" />
                         </div>
                     </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { 
    Chart as ChartJS, 
    Title, 
    Tooltip, 
    Legend, 
    BarElement, 
    CategoryScale, 
    LinearScale, 
    ArcElement,
} from 'chart.js';
import { Doughnut } from 'vue-chartjs';

// Import Assets
import circleShape from './assets/circle-shape.png';
import shape02 from './assets/shape-02.png';
import shape04 from './assets/shape-04.png';
import teacher05 from './assets/teacher-05.jpg';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const { t } = useI18n();

// Mock Data
const todaysClasses = ref([
    { subject: "Mathematics - V, B", time: "09:00 - 10:00 AM", grade: '5.0', icon: "https://preskool.dreamstechnologies.com/html/template/assets/img/icons/lesson-icon-01.svg" },
    { subject: "Science - IV, C", time: "10:15 - 11:15 AM", grade: '4.8', icon: "https://preskool.dreamstechnologies.com/html/template/assets/img/icons/lesson-icon-02.svg" },
    { subject: "Physics - V, B", time: "01:00 - 02:00 PM", grade: '4.5', icon: "https://preskool.dreamstechnologies.com/html/template/assets/img/icons/lesson-icon-03.svg" },
    { subject: "Chemistry - X, A", time: "03:00 - 04:00 PM", grade: '4.9', icon: "https://preskool.dreamstechnologies.com/html/template/assets/img/icons/lesson-icon-04.svg" },
]);

const upcomingEvents = ref([
    { title: "Staff Meeting", day: "10", time: "09:00 AM", location: "Staff Room" },
    { title: "Parents Meeting", day: "15", time: "10:30 AM", location: "Conference Hall" },
    { title: "School Holiday", day: "20", time: "All Day", location: "N/A" },
]);

const studentMarks = ref([
    { name: "George Morgan", class: "III, B", maths: 88, physics: 90, chemistry: 85, total: 87.6 },
    { name: "Sarah Smith", class: "V, A", maths: 95, physics: 92, chemistry: 89, total: 92.0 },
    { name: "Mike Ross", class: "V, B", maths: 78, physics: 85, chemistry: 82, total: 81.6 },
    { name: "Emily Clark", class: "IV, C", maths: 90, physics: 88, chemistry: 92, total: 90.0 },
]);

const bestPerformers = ref([
    { class: "Mathematics", percentage: 95 },
    { class: "Physics", percentage: 88 },
    { class: "Chemistry", percentage: 92 },
]);

// Doughnut Chart (Syllabus)
const syllabusChartData = computed(() => ({
    labels: [t("sis.teacherDashboard.syllabus.completed"), t("sis.teacherDashboard.syllabus.pending")],
    datasets: [{
        backgroundColor: ['#3D5EE1', '#E82646'],
        data: [95, 5],
        borderWidth: 0,
        hoverOffset: 4
    }]
}));

const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '82%',
    plugins: {
        legend: { display: false },
        tooltip: { enabled: true }
    }
};
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
    width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
    background-color: #cbd5e1;
    border-radius: 20px;
}
.dark .custom-scrollbar::-webkit-scrollbar-thumb {
    background-color: #475569;
}
</style>
