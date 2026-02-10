<template>
    <div class="space-y-6 p-6 bg-surface-50 dark:bg-surface-900 min-h-screen" dir="rtl">
        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0 flex items-center gap-2">
                    <Shield class="w-8 h-8 text-primary-500" />
                    {{ "لوحة القيادة الرئيسية" }}
                </h1>
                <p class="text-surface-500 dark:text-surface-400 text-sm mt-1">
                    نظام الإدارة العسكرية والأكاديمية
                </p>
            </div>
            <div class="flex items-center gap-3">
                <div class="bg-white dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700 px-3 py-2 text-sm font-medium">
                    عام أكاديمي 2025-2026
                </div>
                <div class="bg-white dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700 px-3 py-2 text-sm font-medium flex items-center gap-2">
                    <Calendar class="w-4 h-4 text-surface-500" />
                    {{ new Date().toLocaleDateString('ar-EG') }}
                </div>
                <Button label="تحديث" icon="RefreshCw" severity="primary" size="small" />
            </div>
        </div>

        <!-- ROW 1: KPI Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div v-for="(stat, index) in kpiStats" :key="index" 
                class="bg-white dark:bg-surface-800 rounded-xl p-4 shadow-sm border border-surface-200 dark:border-surface-700 hover:shadow-md transition-shadow relative overflow-hidden group">
                <div class="flex justify-between items-start mb-2">
                    <div :class="`p-2 rounded-lg ${stat.bgColor} ${stat.textColor}`">
                        <component :is="stat.icon" class="w-5 h-5" />
                    </div>
                </div>
                <div class="mt-2">
                    <h3 class="text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-1">{{ stat.label }}</h3>
                    <p class="text-2xl font-bold text-surface-900 dark:text-surface-0">{{ stat.value }}</p>
                </div>
                <!-- Decorative background icon -->
                <component :is="stat.icon" class="absolute -bottom-4 -right-4 w-24 h-24 opacity-5 pointer-events-none" :class="stat.textColor" />
            </div>
        </div>

        <!-- ROW 2: Charts -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Student Distribution (Left - 2/3) -->
            <div class="lg:col-span-2 bg-white dark:bg-surface-800 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0">توزيع الطلاب</h3>
                    <div class="flex gap-2">
                        <span class="flex items-center gap-2 text-xs text-surface-500">
                            <span class="w-3 h-3 rounded-full bg-blue-500"></span> الإجمالي
                        </span>
                    </div>
                </div>
                <div class="h-64 relative">
                    <Bar :data="studentDistributionData" :options="chartOptions" />
                </div>
            </div>

            <!-- Attendance Overview (Right - 1/3) -->
            <div class="bg-white dark:bg-surface-800 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700">
                <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                    <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0">نظرة عامة على الحضور</h3>
                    <div class="flex items-center gap-2">
                        <div class="flex flex-col">
                            <span class="text-[10px] text-surface-500 mb-0.5">من</span>
                            <DatePicker v-model="attendanceStartDate" placeholder="من التاريخ" class="w-32" />
                        </div>
                        <div class="flex flex-col">
                             <span class="text-[10px] text-surface-500 mb-0.5">إلى</span>
                            <DatePicker v-model="attendanceEndDate" placeholder="إلى التاريخ" class="w-32" />
                        </div>
                    </div>
                </div>
                <div class="h-48 relative flex justify-center items-center">
                    <Doughnut :data="attendanceData" :options="doughnutOptions" />
                    <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span class="text-3xl font-bold text-surface-900 dark:text-surface-0">90%</span>
                        <span class="text-xs text-surface-500 font-medium">متوسط الحضور</span>
                    </div>
                </div>
                <div class="grid grid-cols-3 gap-2 mt-6 text-center">
                    <div class="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/10">
                        <div class="text-xs text-surface-500 mb-1">حاضر</div>
                        <div class="font-bold text-emerald-600 dark:text-emerald-400">18</div>
                    </div>
                    <div class="p-2 rounded-lg bg-amber-50 dark:bg-amber-900/10">
                        <div class="text-xs text-surface-500 mb-1">تأخير</div>
                        <div class="font-bold text-amber-600 dark:text-amber-400">1</div>
                    </div>
                    <div class="p-2 rounded-lg bg-red-50 dark:bg-red-900/10">
                        <div class="text-xs text-surface-500 mb-1">غائب</div>
                        <div class="font-bold text-red-600 dark:text-red-400">1</div>
                    </div>
                </div>
            </div>
        </div>

        <!-- ROW 3: More Charts -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- GPA Distribution -->
            <div class="bg-white dark:bg-surface-800 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700">
                <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0 mb-6">توزيع المعدل التراكمي</h3>
                <div class="h-64 relative">
                    <Bar :data="gpaDistributionData" :options="chartOptions" />
                </div>
            </div>

            <!-- Course Categories -->
            <div class="bg-white dark:bg-surface-800 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700">
                <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0 mb-6">فئات الدورات الدراسية</h3>
                <div class="space-y-5">
                    <div v-for="(category, idx) in courseCategories" :key="idx" class="space-y-2">
                        <div class="flex justify-between text-sm">
                            <span class="font-medium text-surface-700 dark:text-surface-300">{{ category.name }}</span>
                            <span class="text-surface-500">{{ category.percentage }}%</span>
                        </div>
                        <div class="h-2 bg-surface-100 dark:bg-surface-700 rounded-full overflow-hidden">
                            <div class="h-full rounded-full" 
                                :class="category.color" 
                                :style="{ width: `${category.percentage}%` }">
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- ROW 4: Schedule & Top Students -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Lecture Schedule (2/3) -->
            <div class="lg:col-span-2 bg-white dark:bg-surface-800 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0">جدول محاضرات اليوم</h3>
                    <Button label="عرض الكل" variant="text" size="small" />
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-right text-sm">
                        <thead class="text-surface-500 border-b border-surface-200 dark:border-surface-700">
                            <tr>
                                <th class="pb-3 font-medium">الوقت</th>
                                <th class="pb-3 font-medium">المادة</th>
                                <th class="pb-3 font-medium">المحاضر</th>
                                <th class="pb-3 font-medium">القاعة</th>
                                <th class="pb-3 font-medium text-left">الحالة</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-surface-100 dark:divide-surface-700">
                            <tr v-for="(lecture, idx) in lectures" :key="idx" class="hover:bg-surface-50 dark:hover:bg-surface-700/50 transition-colors">
                                <td class="py-3 font-medium text-surface-900 dark:text-surface-100">{{ lecture.time }}</td>
                                <td class="py-3 font-medium text-primary-600 dark:text-primary-400">{{ lecture.course }}</td>
                                <td class="py-3 text-surface-600 dark:text-surface-300">{{ lecture.instructor }}</td>
                                <td class="py-3 text-surface-600 dark:text-surface-300">{{ lecture.hall }}</td>
                                <td class="py-3 text-left">
                                    <span :class="`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${lecture.statusClass}`">
                                        {{ lecture.status }}
                                    </span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Top Students (1/3) -->
            <div class="bg-white dark:bg-surface-800 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0 text-amber-500 flex items-center gap-2">
                        <Trophy class="w-5 h-5" /> أوائل الطلاب
                    </h3>
                </div>
                <div class="space-y-4">
                    <div v-for="(student, idx) in topStudents" :key="idx" class="flex items-center gap-3 pb-3 border-b border-surface-100 dark:border-surface-700 last:border-0 last:pb-0">
                        <div class="w-8 h-8 flex items-center justify-center font-bold text-surface-400 rounded-full bg-surface-100 dark:bg-surface-700 shrink-0"
                             :class="{ 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400': idx === 0 }">
                            <Crown v-if="idx === 0" class="w-4 h-4" />
                            <span v-else>#{{ idx + 1 }}</span>
                        </div>
                        <div class="w-10 h-10 rounded-full bg-surface-200 overflow-hidden shrink-0">
                             <img v-if="student.image" :src="student.image" class="w-full h-full object-cover" />
                             <User v-else class="w-full h-full p-2 text-surface-400" />
                        </div>
                        <div class="flex-1 min-w-0">
                            <p class="font-medium text-surface-900 dark:text-surface-0 truncate">{{ student.name }}</p>
                            <p class="text-xs text-surface-500 truncate">معدل {{ student.gpa }} | سنة {{ student.year }}</p>
                        </div>
                        <div class="text-xs font-bold text-primary-600 dark:text-primary-400">{{ student.score }}%</div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- ROW 5: Military Unit & Discipline -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- Military Unit Distribution -->
            <div class="bg-white dark:bg-surface-800 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700">
                <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0 mb-6 uppercase text-sm tracking-widest text-surface-500">توزيع الوحدات العسكرية</h3>
                <div class="grid grid-cols-4 gap-4 h-64">
                    <div class="col-span-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 flex flex-col justify-between border-l-4 border-blue-500 relative overflow-hidden">
                        <span class="text-sm font-medium text-surface-600 dark:text-surface-300">الكتيبة الأولى</span>
                        <span class="text-3xl font-bold text-surface-900 dark:text-surface-0">8</span>
                        <Shield class="absolute bottom-2 right-2 w-16 h-16 text-blue-500/10" />
                    </div>
                    <div class="col-span-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 flex flex-col justify-between border-l-4 border-purple-500 relative overflow-hidden">
                        <span class="text-sm font-medium text-surface-600 dark:text-surface-300">الكتيبة الثانية</span>
                        <span class="text-3xl font-bold text-surface-900 dark:text-surface-0">6</span>
                         <Shield class="absolute bottom-2 right-2 w-16 h-16 text-purple-500/10" />
                    </div>
                    <div class="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-4 flex flex-col justify-between border-l-4 border-amber-500">
                         <span class="text-xs font-medium text-surface-600 dark:text-surface-300">القوات الخاصة</span>
                         <span class="text-xl font-bold text-surface-900 dark:text-surface-0">4</span>
                    </div>
                     <div class="bg-surface-50 dark:bg-surface-800 rounded-lg p-4 flex flex-col justify-between border-l-4 border-surface-500">
                         <span class="text-xs font-medium text-surface-600 dark:text-surface-300">القيادة العامة</span>
                         <span class="text-xl font-bold text-surface-900 dark:text-surface-0">2</span>
                    </div>
                </div>
            </div>

            <!-- Discipline Overview -->
            <div class="bg-white dark:bg-surface-800 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0 uppercase text-sm tracking-widest text-surface-500">ملخص الانضباط</h3>
                    <div class="bg-surface-100 dark:bg-surface-700 rounded px-2 py-1 text-xs">شهري</div>
                </div>
                <div class="grid grid-cols-3 gap-6 mb-6">
                    <div>
                        <div class="text-xs text-surface-500 mb-1">المخالفات</div>
                        <div class="text-2xl font-bold text-surface-900 dark:text-surface-0">2</div>
                        <div class="text-xs text-red-500 font-medium">~10%</div>
                    </div>
                    <div>
                        <div class="text-xs text-surface-500 mb-1">المكافآت</div>
                        <div class="text-2xl font-bold text-surface-900 dark:text-surface-0">5</div>
                         <div class="text-xs text-green-500 font-medium">~25%</div>
                    </div>
                    <div>
                        <div class="text-xs text-surface-500 mb-1">الإيقافات</div>
                        <div class="text-2xl font-bold text-surface-900 dark:text-surface-0">0</div>
                        <div class="text-xs text-green-500 font-medium">0%</div>
                    </div>
                </div>
                <div class="h-32 w-full relative">
                     <!-- Simplified Line Chart Placeholder using CSS or SVG -->
                     <svg class="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                         <path d="M0,35 Q10,32 20,25 T40,20 T60,15 T80,10 T100,5" fill="none" class="stroke-primary-500" stroke-width="2" />
                         <path d="M0,35 Q10,32 20,25 T40,20 T60,15 T80,10 T100,5 V40 H0 Z" class="fill-primary-500/10" />
                     </svg>
                     <div class="flex justify-between text-xs text-surface-400 mt-2">
                         <span>مايو</span><span>يونيو</span><span>يوليو</span><span>أغسطس</span><span>سبتمبر</span><span>أكتوبر</span>
                     </div>
                </div>
            </div>
        </div>

        <!-- ROW 6: Academic Calendar -->
        <div class="bg-white dark:bg-surface-800 rounded-xl p-6 shadow-sm border border-surface-200 dark:border-surface-700">
             <div class="flex justify-between items-center mb-6">
                 <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0">التقويم الأكاديمي والعسكري</h3>
                 <div class="flex gap-4 text-xs">
                     <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-blue-500"></span> اختبار أكاديمي</span>
                     <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-amber-500"></span> تدريب ميداني</span>
                     <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-red-500"></span> عطلة رسمية</span>
                 </div>
             </div>
             <div class="relative pt-6 pb-2">
                 <div class="h-1 bg-surface-200 dark:bg-surface-700 w-full absolute top-[1.6rem] z-0"></div>
                 <div class="grid grid-cols-7 gap-1 z-10 relative">
                     <div v-for="(event, idx) in calendarEvents" :key="idx" class="flex flex-col items-center">
                         <div class="w-3 h-3 rounded-full border-2 border-white dark:border-surface-800" :class="event.color"></div>
                         <div class="mt-2 text-xs text-surface-400 font-medium">{{ event.date }}</div>
                         <div v-if="event.name" class="mt-1 px-2 py-0.5 rounded text-[10px] uppercase font-bold text-white shadow-sm -translate-y-[3.5rem]" :class="event.badgeColor">
                             {{ event.name }}
                         </div>
                     </div>
                 </div>
             </div>
        </div>

    </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { 
    Shield, Calendar, RefreshCw, GraduationCap, UserCheck, Users, 
    BookOpen, LayoutGrid, CalendarCheck, MoreHorizontal, Trophy, Crown, User
} from 'lucide-vue-next';
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement
} from 'chart.js';
import { Bar, Doughnut } from 'vue-chartjs';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const { t } = useI18n();

const attendanceStartDate = ref(new Date());
const attendanceEndDate = ref(new Date());

// --- Mock Data ---

const kpiStats = [
    { label: 'الطلاب', value: '20', trend: 0.0, icon: GraduationCap, bgColor: 'bg-blue-50 dark:bg-blue-900/20', textColor: 'text-blue-500 dark:text-blue-400' },
    { label: 'المعلمون', value: '6', trend: 0.0, icon: UserCheck, bgColor: 'bg-emerald-50 dark:bg-emerald-900/20', textColor: 'text-emerald-500 dark:text-emerald-400' },
    { label: 'الموظفون', value: '4', trend: 0.0, icon: Users, bgColor: 'bg-amber-50 dark:bg-amber-900/20', textColor: 'text-amber-500 dark:text-amber-400' },
    { label: 'الدورات', value: '3', trend: 0.0, icon: BookOpen, bgColor: 'bg-indigo-50 dark:bg-indigo-900/20', textColor: 'text-indigo-500 dark:text-indigo-400' },
    { label: 'نسبة الحضور', value: '90%', trend: 0.0, icon: CalendarCheck, bgColor: 'bg-rose-50 dark:bg-rose-900/20', textColor: 'text-rose-500 dark:text-rose-400' },
];

const courseCategories = [
    { name: 'العلوم العسكرية', percentage: 32, color: 'bg-blue-500' },
    { name: 'الهندسة العسكرية', percentage: 45, color: 'bg-indigo-500' },
    { name: 'الدراسات الاستراتيجية', percentage: 23, color: 'bg-purple-500' },
    { name: 'اللياقة البدنية', percentage: 60, color: 'bg-emerald-500' },
    { name: 'الحرب السيبرانية', percentage: 15, color: 'bg-red-500' },
    { name: 'القيادة والأركان', percentage: 80, color: 'bg-amber-500' },
];

const lectures = [
    { time: '08:00 - 09:30', course: 'المقذوفات المتقدمة', instructor: 'عقيد/ جاسم محمد', hall: 'قاعة ألفا-3', section: null, status: 'مكتمل', statusClass: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    { time: '10:00 - 11:30', course: 'الحرب السيبرانية', instructor: 'مقدم/ سارة أحمد', hall: 'معمل 9', section: null, status: 'جاري', statusClass: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    { time: '12:30 - 14:00', course: 'التكتيك الميداني', instructor: 'رائد/ رامي شن', hall: 'الساحة الرئيسية', section: null, status: 'قادم', statusClass: 'bg-surface-100 text-surface-600 dark:bg-surface-700 dark:text-surface-400' },
    { time: '14:30 - 16:00', course: 'المقذوفات المتقدمة', instructor: 'عقيد/ جاسم محمد', hall: 'قاعة ألفا-3', section: null, status: 'قادم', statusClass: 'bg-surface-100 text-surface-600 dark:bg-surface-700 dark:text-surface-400' },
    { time: '16:30 - 18:00', course: 'التكتيك الميداني', instructor: 'رائد/ رامي شن', hall: 'المدرج الكبير', section: null, status: 'قادم', statusClass: 'bg-surface-100 text-surface-600 dark:bg-surface-700 dark:text-surface-400' },
];

const topStudents = [
    { name: 'أحمد محمود', gpa: '4.0', year: '4', score: '98.4%', image: null },
    { name: 'مريم الغامدي', gpa: '3.98', year: '3', score: '97.8%', image: null },
    { name: 'جاسم الرويلي', gpa: '3.95', year: '5', score: '97.2%', image: null },
    { name: 'سارة العتيبي', gpa: '3.92', year: '2', score: '96.5%', image: null },
    { name: 'فهد الشمري', gpa: '3.90', year: '6', score: '96.1%', image: null },
];

const calendarEvents = [
    { date: '24 أكتوبر', color: 'bg-surface-200 dark:bg-surface-700' },
    { date: '25 أكتوبر', color: 'bg-blue-500', name: 'بدء الاختبارات', badgeColor: 'bg-blue-500' },
    { date: '26 أكتوبر', color: 'bg-surface-200 dark:bg-surface-700' },
    { date: '27 أكتوبر', color: 'bg-amber-500', name: 'رماية حية', badgeColor: 'bg-amber-500' },
    { date: '28 أكتوبر', color: 'bg-surface-200 dark:bg-surface-700' },
    { date: '29 أكتوبر', color: 'bg-red-500', name: 'عطلة', badgeColor: 'bg-red-500' },
    { date: '30 أكتوبر', color: 'bg-surface-200 dark:bg-surface-700' },
];

// --- Chart Data & Options ---

const chartColors = {
    primary: '#3b82f6', // blue-500
    success: '#10b981', // emerald-500
    warning: '#f59e0b', // amber-500
    danger: '#ef4444', // red-500
    info: '#6366f1', // indigo-500
    surface: '#e2e8f0', // surface-200 (grid lines)
};

const studentDistributionData = {
    labels: ['الإعدادي', 'المتوسط', 'النهائي'],
    datasets: [{
        label: 'الطلاب',
        backgroundColor: chartColors.primary,
        data: [7, 7, 6], // Sum = 20
        borderRadius: 4,
        barThickness: 40,
    }]
};

const gpaDistributionData = {
    labels: ['منخفض (0.0)', 'متوسط (2.0)', 'مرتفع (4.0)'],
    datasets: [{
        label: 'المعدل التراكمي',
        backgroundColor: [chartColors.danger, chartColors.warning, chartColors.success],
        data: [3, 12, 5], // Sum = 20
        borderRadius: 4,
        barThickness: 50,
    }]
};

const attendanceData = {
    labels: ['حاضر', 'تأخير', 'غائب'],
    datasets: [{
        backgroundColor: [chartColors.primary, chartColors.warning, chartColors.danger],
        data: [18, 1, 1], // Sum = 20
        borderWidth: 0,
        hoverOffset: 4
    }]
};

const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false },
        tooltip: {
            backgroundColor: '#1e293b',
            titleFont: { family: 'sans-serif' },
            bodyFont: { family: 'sans-serif' },
            rtl: true, // Enable RTL for tooltips
            textDirection: 'rtl'
        }
    },
    scales: {
        y: {
            beginAtZero: true,
            position: 'right', // Move Y axis to right for RTL
            grid: { color: document.documentElement.classList.contains('dark') ? '#334155' : '#f1f5f9' },
            ticks: { color: '#94a3b8', font: { size: 11 } }
        },
        x: {
            grid: { display: false },
            ticks: { color: '#64748b', font: { size: 12, weight: '500' } },
            reverse: true // Common in RTL charts if needed, but for categorical it just reorders. Let's keep normal order but correct labels.
        }
    }
};

const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: {
        legend: { display: false },
        tooltip: {
            rtl: true,
            callbacks: {
                label: (context) => ` ${context.label}: ${context.raw}`
            }
        }
    }
};
</script>
