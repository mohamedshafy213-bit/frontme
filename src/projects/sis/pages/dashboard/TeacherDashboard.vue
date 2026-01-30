<template>
    <div class="space-y-6 font-sans">
        <!-- Header & Breadcrumb -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">
                    {{ t("sis.teacherDashboard.welcome") }}
                </h1>
                <nav class="flex text-sm text-surface-500 dark:text-surface-400 mt-1">
                    <span class="hover:text-primary-600 cursor-pointer">Dashboard</span>
                    <span class="mx-2">/</span>
                    <span class="text-primary-600 font-semibold">Teacher Dashboard</span>
                </nav>
            </div>
        </div>

        <!-- Row 1: Profile & Syllabus -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Profile Widget (User Requested Design) -->
            <div class="lg:col-span-1">
                <div class="relative group bg-[#202C4B] rounded-[5px] shadow-[0_4.4px_12px_-1px_rgba(222,222,222,0.36)] overflow-hidden w-full min-h-[129px] flex flex-col justify-center">
                    <!-- Decorative background elements -->
                    <div class="absolute inset-0 pointer-events-none overflow-hidden select-none">
                        <img :src="circleShape" alt="Bg" class="absolute right-[-20px] bottom-[-10px] w-[80px] opacity-20">
                        <img :src="shape02" alt="Bg" class="absolute left-[-10px] bottom-[10px] w-[40px] opacity-20">
                        <img :src="shape04" alt="Bg" class="absolute top-[10px] right-[40px] w-[20px] opacity-20">
                    </div>

                    <!-- Content Body -->
                    <div class="p-5 flex flex-col sm:flex-row items-center justify-between relative z-10 w-full gap-4">
                        <!-- Profile Info -->
                        <div class="flex items-center overflow-hidden w-full">
                            <!-- Avatar -->
                            <div class="flex-shrink-0 w-20 h-20 rounded-[4px] border-2 border-white overflow-hidden mr-4">
                                <img :src="teacher05" alt="Profile" class="w-full h-full object-cover">
                            </div>
                            
                            <!-- Details -->
                            <div class="overflow-hidden flex flex-col justify-center min-w-0">
                                <span class="inline-block bg-[#F2F5FF] text-[#3D5EE1] text-[10.5px] font-semibold px-[7px] py-[4px] rounded-[4px] mb-1 tracking-[0.5px] uppercase w-fit">
                                    #T594651
                                </span>
                                <h3 class="text-white text-xl font-semibold leading-6 truncate mb-1">
                                    Henriques Morgan
                                </h3>
                                <div class="flex items-center flex-wrap text-[#E9EDF4] text-sm gap-2">
                                    <span class="whitespace-nowrap mr-2">Classes : I-A, V-B</span>
                                    <span class="flex items-center whitespace-nowrap">
                                        <span class="w-1.5 h-1.5 rounded-full bg-orange-400 mr-1.5"></span>
                                        Physics
                                    </span>
                                </div>
                            </div>
                        </div>

                        <!-- Action Button -->
                        <a href="#" class="flex-shrink-0 bg-[#506EE4] text-white text-sm font-medium px-4 py-2 rounded-[5px] border border-[#506EE4] hover:bg-opacity-90 transition-all text-center whitespace-nowrap">
                            Edit Profile
                        </a>
                    </div>
                </div>

                <!-- Stats Grid (Moved outside the card to preserve functionality while keeping the card distinct) -->
                <div class="grid grid-cols-2 gap-4 mt-6">
                    <div class="bg-white dark:bg-surface-900 p-4 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 flex items-center justify-between">
                         <div>
                            <span class="block text-xl font-bold text-surface-900 dark:text-surface-0">5</span>
                            <span class="text-xs text-surface-500 font-medium uppercase">Classes</span>
                         </div>
                         <div class="w-10 h-10 bg-blue-50 text-[#3D5EE1] rounded-full flex items-center justify-center">
                            <BookOpen class="w-5 h-5" />
                         </div>
                    </div>
                    <div class="bg-white dark:bg-surface-900 p-4 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 flex items-center justify-between">
                         <div>
                            <span class="block text-xl font-bold text-surface-900 dark:text-surface-0">38</span>
                            <span class="text-xs text-surface-500 font-medium uppercase">Students</span>
                         </div>
                         <div class="w-10 h-10 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center">
                            <GraduationCap class="w-5 h-5" />
                         </div>
                    </div>
                </div>
            </div>

            <!-- Syllabus Status -->
            <div class="bg-white dark:bg-surface-900 rounded-[5px] shadow-[0_4.4px_12px_-1px_rgba(222,222,222,0.36)] p-6 border border-surface-100 dark:border-surface-800 flex flex-col justify-between">
                <div>
                    <h3 class="font-bold text-lg text-[#202C4B] dark:text-surface-0 mb-4">{{ t("sis.teacherDashboard.syllabus.title") }}</h3>
                    <div class="flex items-center justify-center relative my-4">
                        <div class="w-40 h-40 relative">
                            <Doughnut :data="syllabusChartData" :options="doughnutOptions" />
                            <div class="absolute inset-0 flex items-center justify-center pointer-events-none flex-col">
                                <span class="text-3xl font-bold text-[#202C4B] dark:text-surface-0">95%</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="space-y-4">
                     <div class="flex items-center justify-between">
                         <div class="flex items-center gap-2">
                             <div class="w-3 h-3 rounded-full bg-[#3D5EE1]"></div>
                             <span class="text-[#6A7287] text-sm">{{ t("sis.teacherDashboard.syllabus.completed") }}</span>
                         </div>
                         <span class="font-bold text-[#6A7287] dark:text-surface-0">95%</span>
                     </div>
                     <div class="flex items-center justify-between">
                         <div class="flex items-center gap-2">
                             <div class="w-3 h-3 rounded-full bg-[#E82646]"></div>
                             <span class="text-[#6A7287] text-sm">{{ t("sis.teacherDashboard.syllabus.pending") }}</span>
                         </div>
                         <span class="font-bold text-[#6A7287] dark:text-surface-0">5%</span>
                     </div>
                </div>
            </div>

            <!-- Today's Class -->
            <div class="bg-white dark:bg-surface-900 rounded-[5px] shadow-[0_4.4px_12px_-1px_rgba(222,222,222,0.36)] p-6 border border-surface-100 dark:border-surface-800 flex flex-col">
                 <div class="flex items-center justify-between mb-6">
                     <h3 class="font-bold text-lg text-[#202C4B] dark:text-surface-0">{{ t("sis.teacherDashboard.todaysClass") }}</h3>
                     <div class="flex gap-2">
                         <button class="w-6 h-6 rounded flex items-center justify-center bg-surface-100 hover:bg-surface-200 text-surface-600 transition-colors">
                            <ChevronLeft class="w-4 h-4" />
                         </button>
                         <button class="w-6 h-6 rounded flex items-center justify-center bg-surface-100 hover:bg-surface-200 text-surface-600 transition-colors">
                            <ChevronRight class="w-4 h-4" />
                         </button>
                     </div>
                 </div>
                 
                 <div class="space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-1">
                     <div v-for="(cls, idx) in todaysClasses" :key="idx" class="flex gap-4 p-4 rounded-xl bg-[#F8F9FA] dark:bg-surface-800 border border-surface-100 dark:border-surface-700 group hover:border-primary-200 transition-colors">
                         <div class="flex flex-col items-center justify-center p-2 rounded-lg min-w-[80px]" :class="idx % 2 === 0 ? 'bg-[#E82646] text-white' : 'bg-[#3D5EE1] text-white'">
                             <span class="text-xs font-medium opacity-90 block">Time</span>
                             <span class="text-xs font-bold whitespace-nowrap">{{ cls.time.split(' - ')[0] }}</span>
                         </div>
                         <div class="flex-1 py-1">
                             <div class="flex justify-between items-start mb-1">
                                 <h4 class="font-bold text-[#202C4B] dark:text-surface-0 text-sm group-hover:text-primary-600 transition-colors">{{ cls.name }}</h4>
                                 <div class="flex -space-x-2">
                                     <div v-for="n in 3" :key="n" class="w-6 h-6 rounded-full border-2 border-white bg-gray-200"></div>
                                 </div>
                             </div>
                             <p class="text-xs text-[#6A7287]">Mathematics</p>
                         </div>
                     </div>
                 </div>
            </div>
        </div>

        <!-- Row 2: Attendance & Schedules -->
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 mb-6">
            <!-- Attendance -->
            <div class="xl:col-span-6 bg-white dark:bg-surface-900 rounded-[5px] shadow-[0_4.4px_12px_-1px_rgba(222,222,222,0.36)] border border-surface-100 dark:border-surface-800 p-6">
                <!-- Header -->
                <div class="flex items-center justify-between mb-6">
                    <h3 class="font-bold text-lg text-[#202C4B] dark:text-surface-0">Attendance</h3>
                     <div class="relative">
                        <button class="flex items-center gap-2 text-surface-500 hover:text-surface-700 text-sm font-medium">
                            <Calendar class="w-4 h-4" /> This Week <ChevronDown class="w-3 h-3" />
                        </button>
                    </div>
                </div>

                <!-- Last 7 Days -->
                <div class="bg-surface-100 dark:bg-surface-800 rounded-lg p-4 mb-4 border border-surface-200 dark:border-surface-700">
                    <div class="flex justify-between items-center mb-2">
                         <h6 class="font-semibold text-sm text-[#202C4B] dark:text-surface-0">Last 7 Days</h6>
                         <p class="text-xs text-surface-500">14 May 2024 - 21 May 2024</p>
                    </div>
                    <div class="flex gap-2 flex-wrap">
                        <span v-for="day in ['M','T','W','T']" :key="day" class="w-8 h-8 rounded flex items-center justify-center bg-green-500 text-white text-xs font-bold">
                            {{ day }}
                        </span>
                        <span class="w-8 h-8 rounded flex items-center justify-center bg-red-500 text-white text-xs font-bold">F</span>
                        <span class="w-8 h-8 rounded flex items-center justify-center bg-white dark:bg-surface-700 border border-surface-200 dark:border-surface-600 text-surface-700 dark:text-surface-200 text-xs font-bold">S</span>
                        <span class="w-8 h-8 rounded flex items-center justify-center bg-white dark:bg-surface-700 border border-surface-200 dark:border-surface-600 text-surface-500 text-xs font-bold">S</span>
                    </div>
                </div>

                <!-- Total Working Days -->
                <p class="mb-4 text-sm text-surface-500 flex items-center gap-2">
                    <CalendarHeart class="w-4 h-4 text-primary-500" />
                    No of total working days <span class="font-medium text-[#202C4B] dark:text-surface-0">28 Days</span>
                </p>

                <!-- Stats Grid -->
                <div class="border border-surface-200 dark:border-surface-700 rounded-lg p-4 mb-6">
                    <div class="grid grid-cols-4 divide-x divide-surface-200 dark:divide-surface-700">
                         <div class="text-center px-2">
                             <p class="text-xs text-surface-500 mb-1">Present</p>
                             <h5 class="font-bold text-base text-[#202C4B] dark:text-surface-0">25</h5>
                         </div>
                         <div class="text-center px-2">
                             <p class="text-xs text-surface-500 mb-1">Absent</p>
                             <h5 class="font-bold text-base text-[#202C4B] dark:text-surface-0">2</h5>
                         </div>
                         <div class="text-center px-2">
                             <p class="text-xs text-surface-500 mb-1">Halfday</p>
                             <h5 class="font-bold text-base text-[#202C4B] dark:text-surface-0">0</h5>
                         </div>
                         <div class="text-center px-2">
                             <p class="text-xs text-surface-500 mb-1">Late</p>
                             <h5 class="font-bold text-base text-[#202C4B] dark:text-surface-0">1</h5>
                         </div>
                    </div>
                </div>

                <!-- Chart -->
                <div class="flex items-center justify-center relative h-60">
                     <Doughnut :data="attendanceChartData" :options="doughnutOptions" />
                </div>
            </div>

            <!-- Schedules & Upcoming Events -->
            <div class="xl:col-span-6 bg-white dark:bg-surface-900 rounded-[5px] shadow-[0_4.4px_12px_-1px_rgba(222,222,222,0.36)] border border-surface-100 dark:border-surface-800 p-6">
                <!-- Header -->
                <div class="flex items-center justify-between mb-6">
                    <h3 class="font-bold text-lg text-[#202C4B] dark:text-surface-0">Schedules</h3>
                    <a href="#" class="text-primary-500 font-medium text-sm flex items-center gap-1 hover:text-primary-600">
                        <SquarePlus class="w-4 h-4" /> Add New
                    </a>
                </div>

                <!-- Calendar Placeholder (Inline) -->
                <div class="mb-6">
                    <DatePicker inline class="w-full border-0 shadow-none text-sm" />
                </div>

                <h4 class="font-bold text-base text-[#202C4B] dark:text-surface-0 mb-4">Upcoming Events</h4>
                
                <div class="overflow-y-auto max-h-[300px] custom-scrollbar pr-2 space-y-4">
                    <!-- Event 1 -->
                    <div class="relative pl-4 border-l-[3px] border-red-500 shadow-sm p-3 rounded bg-white dark:bg-surface-800">
                        <div class="flex items-center justify-between border-b border-surface-100 dark:border-surface-700 pb-3 mb-3">
                            <div class="flex items-center gap-3">
                                <span class="md:w-10 md:h-10 w-8 h-8 rounded flex items-center justify-center bg-red-50 text-red-500">
                                    <Trash2 class="w-5 h-5" />
                                </span>
                                <div>
                                    <h6 class="font-semibold text-sm text-[#202C4B] dark:text-surface-0">Vacation Meeting</h6>
                                    <p class="text-xs text-surface-500 flex items-center gap-1"><Calendar class="w-3 h-3" /> 07 July 2024</p>
                                </div>
                            </div>
                        </div>
                        <div class="flex items-center justify-between">
                             <p class="text-xs text-surface-500 flex items-center gap-1"><Clock class="w-3 h-3" /> 09:10 AM - 10:50 PM</p>
                        </div>
                    </div>

                    <!-- Event 2 -->
                    <div class="relative pl-4 border-l-[3px] border-[#38bdf8] shadow-sm p-3 rounded bg-white dark:bg-surface-800">
                        <div class="flex items-center justify-between border-b border-surface-100 dark:border-surface-700 pb-3 mb-3">
                            <div class="flex items-center gap-3">
                                <span class="md:w-10 md:h-10 w-8 h-8 rounded flex items-center justify-center bg-teal-50 text-teal-500">
                                    <UserCog class="w-5 h-5" />
                                </span>
                                <div>
                                    <h6 class="font-semibold text-sm text-[#202C4B] dark:text-surface-0">Parents, Teacher Meet</h6>
                                    <p class="text-xs text-surface-500 flex items-center gap-1"><Calendar class="w-3 h-3" /> 15 July 2024</p>
                                </div>
                            </div>
                        </div>
                        <div class="flex items-center justify-between">
                             <p class="text-xs text-surface-500 flex items-center gap-1"><Clock class="w-3 h-3" /> 09:10 AM - 10:50 PM</p>
                        </div>
                    </div>

                    <!-- Event 3 -->
                    <div class="relative pl-4 border-l-[3px] border-cyan-400 shadow-sm p-3 rounded bg-white dark:bg-surface-800">
                        <div class="flex items-center justify-between border-b border-surface-100 dark:border-surface-700 pb-3 mb-3">
                            <div class="flex items-center gap-3">
                                <span class="md:w-10 md:h-10 w-8 h-8 rounded flex items-center justify-center bg-cyan-50 text-cyan-500">
                                    <Users class="w-5 h-5" />
                                </span>
                                <div>
                                    <h6 class="font-semibold text-sm text-[#202C4B] dark:text-surface-0">Staff Meeting</h6>
                                    <p class="text-xs text-surface-500 flex items-center gap-1"><Calendar class="w-3 h-3" /> 10 July 2024</p>
                                </div>
                            </div>
                        </div>
                        <div class="flex items-center justify-between">
                             <p class="text-xs text-surface-500 flex items-center gap-1"><Clock class="w-3 h-3" /> 09:10 AM - 10:50 PM</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Row 3: Student Marks & Best Performers -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Student Marks -->
            <div class="lg:col-span-2 bg-white dark:bg-surface-900 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 p-6 border border-surface-100 dark:border-surface-800">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">Student Marks</h3>
                    <div class="flex gap-2">
                        <select class="text-xs bg-surface-50 border border-surface-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary-100">
                            <option>All Classes</option>
                            <option>Class I</option>
                        </select>
                    </div>
                </div>
                <div class="overflow-x-auto rounded-xl border border-surface-100 dark:border-surface-800">
                    <table class="w-full text-sm text-left">
                        <thead class="bg-surface-50 dark:bg-surface-800 text-surface-500 uppercase text-xs font-semibold tracking-wider">
                            <tr>
                                <th class="px-6 py-4">Student</th>
                                <th class="px-6 py-4">Class</th>
                                <th class="px-6 py-4">Section</th>
                                <th class="px-6 py-4">Maths</th>
                                <th class="px-6 py-4">Physics</th>
                                <th class="px-6 py-4">Chemistry</th>
                                <th class="px-6 py-4">Total</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-surface-100 dark:divide-surface-800">
                            <tr v-for="(mark, i) in studentMarks" :key="i" class="hover:bg-surface-50/50 dark:hover:bg-surface-800/50 transition-colors">
                                <td class="px-6 py-4 font-medium text-surface-900 dark:text-surface-0 flex items-center gap-3">
                                    <div class="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-xs font-bold">
                                        {{ mark.name.charAt(0) }}
                                    </div>
                                    {{ mark.name }}
                                </td>
                                <td class="px-6 py-4">{{ mark.class }}</td>
                                <td class="px-6 py-4">{{ mark.section }}</td>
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
            <div class="bg-white dark:bg-surface-900 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 p-6 border border-surface-100 dark:border-surface-800">
                <div class="flex items-center justify-between mb-6">
                     <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.teacherDashboard.bestPerformers") }}</h3>
                     <MoreHorizontal class="w-5 h-5 text-surface-400 cursor-pointer" />
                </div>
                <div class="space-y-4">
                     <div v-for="(item, i) in bestPerformers" :key="i" class="flex items-center gap-4 p-4 rounded-xl bg-surface-50 dark:bg-surface-800 border border-surface-100 hover:border-surface-200 transition-colors cursor-pointer">
                         <div class="w-12 h-12 rounded-full overflow-hidden shrink-0">
                             <img :src="`https://ui-avatars.com/api/?name=${item.class}&background=random`" class="w-full h-full object-cover">
                         </div>
                         <div class="flex-1">
                             <h4 class="font-bold text-surface-900 dark:text-surface-0 text-sm">{{ item.class }}</h4>
                             <p class="text-xs text-surface-500 mt-0.5">Top Performer</p>
                             
                             <!-- Mini Progress -->
                             <div class="w-full bg-surface-200 h-1 mt-2 rounded-full overflow-hidden">
                                 <div class="bg-green-500 h-1 rounded-full" style="width: 88%"></div>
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
import { Bar, Doughnut } from 'vue-chartjs';

// Import Assets
import circleShape from './assets/circle-shape.png';
import shape02 from './assets/shape-02.png';
import shape04 from './assets/shape-04.png';
import teacher05 from './assets/teacher-05.jpg';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const { t } = useI18n();

// Mock Data
const todaysClasses = ref([
    { name: "Mathematics - V, B", time: "09:00 - 10:00 AM", students: 25, grade: '5.0' },
    { name: "Science - IV, C", time: "10:15 - 11:15 AM", students: 30, grade: '4.8' },
    { name: "Physics - V, B", time: "01:00 - 02:00 PM", students: 25, grade: '4.5' },
    { name: "Chemistry - X, A", time: "03:00 - 04:00 PM", students: 28, grade: '4.9' },
]);

const upcomingEvents = ref([
    { title: "Staff Meeting", date: "10 July 2024", time: "09:00 AM" },
    { title: "Parents Meeting", date: "15 July 2024", time: "10:30 AM" },
    { title: "School Holiday", date: "20 July 2024", time: "All Day" },
]);

// Student Marks Data
const studentMarks = ref([
    { name: "George Morgan", class: "III", section: "B", maths: 88, physics: 90, chemistry: 85, total: 87.6 },
    { name: "Sarah Smith", class: "V", section: "A", maths: 95, physics: 92, chemistry: 89, total: 92.0 },
    { name: "Mike Ross", class: "V", section: "B", maths: 78, physics: 85, chemistry: 82, total: 81.6 },
    { name: "Emily Clark", class: "IV", section: "C", maths: 90, physics: 88, chemistry: 92, total: 90.0 },
]);

// Best Performers Data - Using meaningful names for the demo
const bestPerformers = ref([
    { class: "Mathematics" },
    { class: "Physics" },
    { class: "Chemistry" },
]);

// Doughnut Chart (Syllabus)
const syllabusChartData = computed(() => ({
    labels: [t("sis.teacherDashboard.syllabus.completed"), t("sis.teacherDashboard.syllabus.pending")],
    datasets: [{
        backgroundColor: ['#3D5EE1', '#E82646'], // Primary Blue, Danger Red
        data: [95, 5],
        borderWidth: 0,
        hoverOffset: 4
    }]
}));

// Doughnut Chart (Attendance)
const attendanceChartData = computed(() => ({
    labels: ['Present', 'Late', 'Half Day', 'Absent'],
    datasets: [{
        backgroundColor: ['#1abe17', '#1170e4', '#e9edf4', '#e82646'],
        data: [60, 5, 15, 20],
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
