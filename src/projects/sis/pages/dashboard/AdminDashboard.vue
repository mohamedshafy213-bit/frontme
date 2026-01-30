<template>
    <div class="space-y-6 p-4">
        <!-- Header -->
        <!-- <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">
                    Welcome Back, Admin
                </h1>
                <p class="text-surface-500 dark:text-surface-400 text-sm">
                    Have a good day at work!
                </p>
            </div>
            <div class="flex gap-2">
                <Button :label="t('sis.adminDashboard.addNew')" icon="Plus" />
            </div>
        </div> -->

        <!-- Stats Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
             <!-- Students -->
            <div class="bg-white dark:bg-surface-900 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700 flex items-center justify-between hover:shadow-md transition-shadow">
                <div>
                    <span class="text-3xl font-bold text-surface-900 dark:text-surface-0 block mb-1">3,654</span>
                     <span class="text-surface-500 dark:text-surface-400 text-sm font-medium">
                        {{ t("sis.adminDashboard.stats.totalStudents") }}
                    </span>
                </div>
                <div class="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-500">
                    <GraduationCap class="w-6 h-6" />
                </div>
            </div>

            <!-- Teachers -->
            <div class="bg-white dark:bg-surface-900 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700 flex items-center justify-between hover:shadow-md transition-shadow">
                <div>
                     <span class="text-3xl font-bold text-surface-900 dark:text-surface-0 block mb-1">284</span>
                    <span class="text-surface-500 dark:text-surface-400 text-sm font-medium">
                        {{ t("sis.adminDashboard.stats.totalTeachers") }}
                    </span>
                </div>
                <div class="w-12 h-12 rounded-full bg-cyan-50 dark:bg-cyan-900/20 flex items-center justify-center text-cyan-500">
                    <UserCheck class="w-6 h-6" />
                </div>
            </div>

            <!-- Staff -->
            <div class="bg-white dark:bg-surface-900 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700 flex items-center justify-between hover:shadow-md transition-shadow">
                <div>
                     <span class="text-3xl font-bold text-surface-900 dark:text-surface-0 block mb-1">162</span>
                    <span class="text-surface-500 dark:text-surface-400 text-sm font-medium">
                        {{ t("sis.adminDashboard.stats.totalStaff") }}
                    </span>
                </div>
                <div class="w-12 h-12 rounded-full bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-orange-500">
                    <Users class="w-6 h-6" />
                </div>
            </div>

             <!-- Subjects -->
             <div class="bg-white dark:bg-surface-900 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700 flex items-center justify-between hover:shadow-md transition-shadow">
                <div>
                     <span class="text-3xl font-bold text-surface-900 dark:text-surface-0 block mb-1">82</span>
                    <span class="text-surface-500 dark:text-surface-400 text-sm font-medium">
                        {{ t("sis.adminDashboard.stats.totalSubjects") }}
                    </span>
                </div>
                <div class="w-12 h-12 rounded-full bg-green-50 dark:bg-green-900/20 flex items-center justify-center text-green-500">
                    <BookOpen class="w-6 h-6" />
                </div>
            </div>
        </div>

        <!-- Row 2: Schedules & Attendance -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
             <!-- Schedules -->
             <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 overflow-hidden">
                <div class="p-5 border-b border-surface-200 dark:border-surface-700 flex items-center justify-between">
                     <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.adminDashboard.schedules") }}</h3>
                     <a href="#" class="text-primary-600 hover:text-primary-700 text-sm font-medium"><i class="pi pi-plus mr-1"></i> Add New</a>
                </div>
                <div class="p-5">
                    <div class="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                         <div class="flex flex-col items-center min-w-[3.5rem] p-3 rounded-xl cursor-pointer transition-all border border-transparent" 
                            :class="i === 3 ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30' : 'bg-surface-50 dark:bg-surface-800 text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-700'"
                            v-for="i in 14" :key="i">
                             <span class="text-xs uppercase mb-1 opacity-80">Mon</span>
                             <span class="font-bold text-lg">{{ 10 + i }}</span>
                         </div>
                    </div>
                    
                    <h5 class="text-surface-900 dark:text-surface-0 font-medium mb-4">{{ t("sis.adminDashboard.upcomingEvents") }}</h5>
                    
                    <div class="space-y-4">
                        <div class="flex gap-4 p-4 bg-surface-50 dark:bg-surface-800 rounded-xl border-l-4 border-blue-500">
                            <div class="flex-1">
                                <h4 class="font-bold text-surface-900 dark:text-surface-0 mb-1">Parents, Teacher Meet</h4>
                                <div class="flex items-center gap-4 text-xs text-surface-500">
                                    <span class="flex items-center gap-1"><Calendar class="w-3.5 h-3.5" /> 15 July 2024</span>
                                    <span class="flex items-center gap-1"><Clock class="w-3.5 h-3.5" /> 09:10AM - 10:50PM</span>
                                </div>
                            </div>
                            <div class="flex items-center -space-x-2 rtl:space-x-reverse self-center">
                                <div class="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-xs ring-2 ring-white text-blue-700 font-bold">AL</div>
                                <div class="w-9 h-9 rounded-full bg-pink-100 flex items-center justify-center text-xs ring-2 ring-white text-pink-700 font-bold">JM</div>
                                <div class="w-9 h-9 rounded-full bg-surface-200 flex items-center justify-center text-xs ring-2 ring-white text-surface-600 font-bold">+2</div>
                            </div>
                        </div>
                    </div>
                </div>
             </div>
             
              <!-- Attendance Chart -->
              <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
                <div class="flex items-center justify-between mb-8">
                    <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.adminDashboard.attendance.title") }}</h3>
                    <div class="flex bg-surface-50 dark:bg-surface-800 rounded-lg p-1">
                         <button 
                            v-for="tab in ['Students', 'Teachers', 'Staff']" 
                            :key="tab"
                            @click="activeAttendanceTab = tab"
                            :class="[
                                'px-3 py-1.5 text-xs font-medium rounded-md transition-all',
                                activeAttendanceTab === tab 
                                    ? 'bg-white dark:bg-surface-700 text-primary-600 shadow-sm' 
                                    : 'text-surface-500 hover:text-surface-700'
                            ]"
                         >
                            {{ t(`sis.adminDashboard.attendance.${tab.toLowerCase()}`) }}
                         </button>
                    </div>
                </div>
                
                <div class="flex flex-col items-center">
                     <!-- Vue Chart.js Doughnut -->
                    <div class="relative w-64 h-64 mb-8">
                        <Doughnut :data="chartData" :options="chartOptions" />
                        <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span class="text-4xl font-bold text-surface-900 dark:text-surface-0">{{ currentStats.present }}%</span>
                            <span class="text-xs text-surface-500 uppercase tracking-wider font-medium mt-1">{{ t('sis.adminDashboard.attendance.present') }}</span>
                        </div>
                    </div>
                    
                    <!-- Legend -->
                    <div class="flex justify-center gap-8 w-full">
                        <div class="text-center">
                            <span class="block text-xl font-bold text-surface-900 dark:text-surface-0">{{ currentStats.present }}</span>
                             <div class="flex items-center gap-1.5 justify-center mt-1">
                                <span class="w-2 h-2 rounded-full bg-[#3D5EE1]"></span>
                                <span class="text-xs text-surface-500">{{ t('sis.adminDashboard.attendance.present') }}</span>
                            </div>
                        </div>
                        <div class="text-center">
                            <span class="block text-xl font-bold text-surface-900 dark:text-surface-0">{{ currentStats.late }}</span>
                             <div class="flex items-center gap-1.5 justify-center mt-1">
                                <span class="w-2 h-2 rounded-full bg-[#FFBC53]"></span>
                                <span class="text-xs text-surface-500">{{ t('sis.adminDashboard.attendance.late') }}</span>
                            </div>
                        </div>
                        <div class="text-center">
                            <span class="block text-xl font-bold text-surface-900 dark:text-surface-0">{{ currentStats.absent }}</span>
                             <div class="flex items-center gap-1.5 justify-center mt-1">
                                <span class="w-2 h-2 rounded-full bg-[#E92C2C]"></span>
                                <span class="text-xs text-surface-500">{{ t('sis.adminDashboard.attendance.absent') }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

         <!-- Row 3: Admin Widgets -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
             <!-- Fees Collection -->
             <div class="lg:col-span-2 bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
                <div class="flex items-center justify-between mb-6">
                     <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.adminDashboard.feesCollection.title") }}</h3>
                     <div class="flex items-center gap-4 text-sm">
                         <div>
                             <span class="text-surface-500 block text-xs">Total Collections</span>
                             <span class="font-bold text-surface-900 dark:text-surface-0">$64,522.24</span>
                         </div>
                         <div class="h-8 w-px bg-surface-200 dark:bg-surface-700"></div>
                          <div>
                             <span class="text-surface-500 block text-xs">Total Expenses</span>
                             <span class="font-bold text-surface-900 dark:text-surface-0">$60,522.24</span>
                         </div>
                     </div>
                </div>
                <!-- Mock Bar Chart using CSS Grid -->
                <div class="h-64 flex items-end justify-between gap-2 md:gap-4 pt-10 pb-2">
                    <div v-for="i in 8" :key="i" class="flex flex-col items-center flex-1 h-full justify-end group cursor-pointer">
                        <div class="relative w-full max-w-[40px] bg-slate-100 dark:bg-surface-800 rounded-t-lg overflow-hidden flex flex-col justify-end h-full group-hover:bg-slate-200 transition-colors">
                            <div :style="{ height: `${Math.random() * 60 + 20}%` }" class="w-full bg-primary-500 rounded-t-lg relative group-hover:bg-primary-600 transition-all"></div>
                             <div :style="{ height: `${Math.random() * 30 + 10}%` }" class="w-full bg-yellow-400 absolute bottom-0"></div>
                        </div>
                        <span class="text-xs text-surface-500 mt-2">Q{{ i }}</span>
                    </div>
                </div>
             </div>

             <!-- Quick Links -->
            <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.adminDashboard.quickLinks") }}</h3>
                </div>
                <div class="grid grid-cols-2 gap-4">
                     <div class="flex flex-col items-center justify-center p-6 rounded-2xl bg-[#3D5EE1] text-white cursor-pointer hover:shadow-lg hover:scale-105 transition-all">
                        <div class="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mb-3">
                            <DollarSign class="w-6 h-6" />
                        </div>
                        <span class="text-sm font-semibold tracking-wide">Fees</span>
                    </div>
                     <div class="flex flex-col items-center justify-center p-6 rounded-2xl bg-[#1B2559] text-white cursor-pointer hover:shadow-lg hover:scale-105 transition-all">
                         <div class="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mb-3">
                            <Users class="w-6 h-6" />
                        </div>
                        <span class="text-sm font-semibold tracking-wide">Patients</span>
                    </div>
                     <div class="flex flex-col items-center justify-center p-6 rounded-2xl bg-[#1B2559] text-white cursor-pointer hover:shadow-lg hover:scale-105 transition-all">
                         <div class="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mb-3">
                            <CalendarCheck class="w-6 h-6" />
                        </div>
                        <span class="text-sm font-semibold tracking-wide">Attendance</span>
                    </div>
                     <div class="flex flex-col items-center justify-center p-6 rounded-2xl bg-surface-900 text-white cursor-pointer hover:shadow-lg hover:scale-105 transition-all">
                         <div class="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mb-3">
                            <Calendar class="w-6 h-6" />
                        </div>
                        <span class="text-sm font-semibold tracking-wide">Calendar</span>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Row 4: Star Students & Activity & Notice Board -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Star Students -->
             <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
                 <div class="flex items-center justify-between mb-4">
                     <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.adminDashboard.starStudents.title") }}</h3>
                 </div>
                 <div class="space-y-4">
                     <div class="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-800 border border-surface-100 dark:border-surface-700" v-for="student in starStudents" :key="student.name">
                         <div class="flex items-center gap-3">
                              <div class="w-10 h-10 rounded-lg bg-surface-200 overflow-hidden">
                                  <!-- Placeholder Avatar -->
                                  <div class="w-full h-full bg-gradient-to-tr from-blue-400 to-primary-500"></div>
                              </div>
                              <div>
                                  <h4 class="font-bold text-surface-900 dark:text-surface-0 text-sm">{{ student.name }}</h4>
                                  <p class="text-xs text-surface-500">{{ student.class }}</p>
                              </div>
                         </div>
                          <div class="flex items-center gap-1 text-yellow-400 text-xs">
                              <Star class="w-4 h-4 fill-current" />
                              <span class="text-surface-700 dark:text-surface-300 font-bold">98%</span>
                          </div>
                     </div>
                 </div>
             </div>

             <!-- Student Activity -->
             <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
                 <div class="flex items-center justify-between mb-4">
                     <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.adminDashboard.studentActivity") }}</h3>
                 </div>
                 <div class="space-y-6 relative ml-2">
                     <!-- Timeline Line -->
                     <div class="absolute left-3 top-2 bottom-2 w-0.5 bg-surface-200 dark:bg-surface-700"></div>
                     
                     <div class="relative flex gap-4" v-for="(activity, idx) in studentActivities" :key="idx">
                         <div class="relative z-10 w-6 h-6 rounded-full border-2 border-white dark:border-surface-900 shadow-sm flex-shrink-0" :class="activity.color"></div>
                         <div>
                             <h4 class="font-bold text-surface-900 dark:text-surface-0 text-sm">{{ activity.title }}</h4>
                             <p class="text-xs text-surface-500 mt-0.5">{{ activity.time }}</p>
                         </div>
                     </div>
                 </div>
             </div>

             <!-- Notice Board -->
             <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
                  <div class="flex items-center justify-between mb-4">
                     <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.adminDashboard.noticeBoard.title") }}</h3>
                     <a href="#" class="text-xs text-primary-600 hover:underline">{{ t("sis.adminDashboard.noticeBoard.viewAll") }}</a>
                 </div>
                 <div class="space-y-3">
                     <div class="p-3 rounded-xl bg-surface-50 dark:bg-surface-800 border-l-4 border-indigo-500 cursor-pointer hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors" v-for="(notice, i) in notices" :key="i">
                         <h4 class="font-bold text-surface-900 dark:text-surface-0 text-sm mb-1 truncate">{{ notice.title }}</h4>
                         <div class="flex items-center justify-between text-xs text-surface-500">
                             <span>{{ notice.date }}</span>
                             <span class="w-2 h-2 rounded-full" :class="notice.dotColor"></span>
                         </div>
                     </div>
                 </div>
             </div>
        </div>

        <!-- Row 5: Leave Requests (Full Width) -->
         <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 overflow-hidden">
             <div class="p-5 border-b border-surface-200 dark:border-surface-700 flex items-center justify-between">
                 <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.adminDashboard.leaveRequests") }}</h3>
                 <div class="text-sm text-surface-500">This Month <i class="pi pi-angle-down ml-1"></i></div>
             </div>
             <div class="p-0">
                 <div class="overflow-x-auto">
                     <table class="w-full text-sm text-left rtl:text-right">
                         <thead class="bg-surface-50 dark:bg-surface-800 text-surface-500">
                             <tr>
                                 <th class="px-6 py-3 font-medium">Name</th>
                                 <th class="px-6 py-3 font-medium">Leave Type</th>
                                 <th class="px-6 py-3 font-medium">Leave Date</th>
                                 <th class="px-6 py-3 font-medium">Days</th>
                                 <th class="px-6 py-3 font-medium text-right">Actions</th>
                             </tr>
                         </thead>
                         <tbody class="divide-y divide-surface-100 dark:divide-surface-700">
                             <tr v-for="req in leaveRequests" :key="req.id" class="hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors">
                                 <td class="px-6 py-4 flex items-center gap-3">
                                     <div class="w-10 h-10 rounded-full bg-surface-200 flex items-center justify-center text-surface-600 font-bold overflow-hidden">
                                          <!-- Avatar placeholder -->
                                          <div class="w-full h-full bg-gradient-to-br from-indigo-400 to-purple-500"></div>
                                     </div>
                                     <div>
                                         <div class="font-bold text-surface-900 dark:text-surface-0">{{ req.name }}</div>
                                         <div class="text-xs text-surface-500">{{ req.role }}</div>
                                     </div>
                                 </td>
                                 <td class="px-6 py-4 text-surface-600 dark:text-surface-300">Medical Leave</td>
                                 <td class="px-6 py-4 text-surface-600 dark:text-surface-300 font-medium">{{ req.date }}</td>
                                 <td class="px-6 py-4 text-surface-600 dark:text-surface-300">2 Days</td>
                                 <td class="px-6 py-4 text-surface-600 dark:text-surface-300 text-right">
                                     <div class="flex items-center gap-2 justify-end">
                                         <button class="w-8 h-8 rounded-full bg-green-50 hover:bg-green-100 text-green-600 flex items-center justify-center transition-colors">
                                             <Check class="w-4 h-4" />
                                         </button>
                                         <button class="w-8 h-8 rounded-full bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors">
                                             <X class="w-4 h-4" />
                                         </button>
                                     </div>
                                 </td>
                             </tr>
                         </tbody>
                     </table>
                 </div>
             </div>
         </div>
    </div>
</template>

<script setup>
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'vue-chartjs';

ChartJS.register(ArcElement, Tooltip, Legend);

const { t } = useI18n();
const activeAttendanceTab = ref('Students');

const statsData = {
    Students: { present: 94, absent: 4, late: 2 },
    Teachers: { present: 98, absent: 1, late: 1 },
    Staff: { present: 90, absent: 5, late: 5 }
};

const currentStats = computed(() => statsData[activeAttendanceTab.value]);

// Chart Options
const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: {
        legend: {
            display: false
        },
        tooltip: {
            enabled: true
        }
    },
    borderWidth: 0 // Remove white border around segments
};

// Chart Data Computed
const chartData = computed(() => ({
    labels: [
        t('sis.adminDashboard.attendance.present'), 
        t('sis.adminDashboard.attendance.late'), 
        t('sis.adminDashboard.attendance.absent')
    ],
    datasets: [
        {
            backgroundColor: ['#3D5EE1', '#FFBC53', '#E92C2C'],
            data: [
                currentStats.value.present, 
                currentStats.value.late, 
                currentStats.value.absent
            ],
            hoverOffset: 4
        }
    ]
}));

const leaveRequests = ref([
    { id: 1, name: "James", role: "Physics Teacher", date: "12 - 13 May", status: "Reply on 13 May" },
    { id: 2, name: "Aron", role: "Maths Teacher", date: "10 - 12 May", status: "Approved" },
    { id: 3, name: "Sarah", role: "English Teacher", date: "15 May", status: "Approved" },
]);

const starStudents = ref([
    { name: "Tenesa", class: "Class XII, A"},
    { name: "Michael", class: "Class XII, B"},
    { name: "Adrian", class: "Class XI, A"}
]);

const studentActivities = ref([
    { title: "1st place in Chess", time: "1 Day ago", color: "bg-purple-500" },
    { title: "Participated in Carrom", time: "4 week ago", color: "bg-blue-500" },
    { title: "Int. Conference", time: "2 week ago", color: "bg-green-500" },
]);

const notices = ref([
    { title: "New Syllabus Instructions", date: "11 Mar 2024", dotColor: "bg-blue-500" },
    { title: "World Environment Day", date: "21 Apr 2024", dotColor: "bg-green-500" },
    { title: "Exam Preparation", date: "13 Mar 2024", dotColor: "bg-orange-500" },
]);
</script>

<style scoped>
/* Scrollbar hide utility */
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
.scrollbar-hide {
    -ms-overflow-style: none; 
    scrollbar-width: none; 
}
</style>
