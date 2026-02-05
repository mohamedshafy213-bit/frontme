<template>
    <div class="space-y-6 font-sans">
        <!-- Header & Breadcrumb -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">
                    {{ t("sis.studentDashboard.welcome") }}
                </h1>
                <nav class="flex text-sm text-surface-500 dark:text-surface-400 mt-1">
                    <span class="hover:text-primary-600 cursor-pointer">{{ t("sis.dashboard") }}</span>
                    <span class="mx-2">/</span>
                    <span class="text-primary-600 font-semibold">Student Dashboard</span>
                </nav>
            </div>
        </div>

        <!-- Row 1: Profile, Attendance, Schedules -->
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
            
            <!-- Column 1: Profile & Today's Class (Left Side) -->
            <div class="xl:col-span-4 flex flex-col gap-6">
                
                <!-- Profile Widget -->
                <div class="relative group bg-[#111827] rounded-xl shadow-sm overflow-hidden w-full min-h-[180px] flex flex-col justify-center">
                    <!-- Decorative background elements -->
                    <div class="absolute inset-0 pointer-events-none overflow-hidden select-none">
                        <img :src="circleShape" alt="Bg" class="absolute end-[-20px] bottom-[-10px] w-[80px] opacity-20">
                        <img :src="shape02" alt="Bg" class="absolute start-[-10px] bottom-[10px] w-[40px] opacity-20">
                        <img :src="shape04" alt="Bg" class="absolute top-[10px] end-[40px] w-[20px] opacity-20">
                    </div>

                    <!-- Content Body -->
                    <div class="p-6 relative z-10 w-full">
                        <div class="flex items-start gap-4">
                            <!-- Avatar -->
                            <div class="flex-shrink-0 w-24 h-24 rounded-lg bg-white p-1 overflow-hidden">
                                <img src="https://preskool.dreamstechnologies.com/html/template/assets/img/profiles/avatar-02.jpg" alt="Profile" class="w-full h-full object-cover rounded-md">
                            </div>
                            
                            <!-- Details -->
                            <div class="flex flex-col justify-center min-w-0 text-white flex-1">
                                <span class="inline-block bg-[#F2F5FF] text-[#3D5EE1] text-xs font-bold px-2 py-1 rounded mb-2 tracking-wide w-fit">
                                    #ST123456
                                </span>
                                <h3 class="text-xl font-bold leading-6 truncate mb-1">
                                    Angelo Riana
                                </h3>
                                <p class="text-gray-300 text-sm mb-3">Class : III, C | Roll No : 36545</p>
                            </div>
                        </div>

                        <!-- Badge & Edit Button -->
                         <div class="flex items-center justify-between mt-6 border-t border-gray-700/50 pt-4">
                             <div class="flex items-center gap-2">
                                 <span class="text-gray-400 text-sm">1st Quarterly</span>
                                 <span class="bg-green-500 text-white text-xs font-bold px-2 py-0.5 rounded">Pass</span>
                             </div>
                             <a href="#" class="bg-[#3D5EE1] hover:bg-[#304ac1] text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
                                 {{ t("sis.studentDashboard.myProfile") }}
                             </a>
                         </div>
                    </div>
                </div>

                <!-- Today's Class -->
                <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6 flex flex-col flex-1">
                     <div class="flex items-center justify-between mb-6">
                         <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.studentDashboard.todaysClass") }}</h3>
                         <div class="text-sm text-surface-500 flex items-center gap-2">
                             <ChevronLeft class="w-4 h-4 cursor-pointer hover:text-primary-600" />
                             <span>16 May 2024</span>
                             <ChevronRight class="w-4 h-4 cursor-pointer hover:text-primary-600" />
                         </div>
                     </div>
                     
                     <div class="space-y-4 overflow-y-auto custom-scrollbar flex-1 pe-1">
                         <div v-for="(cls, idx) in todaysClasses" :key="idx" class="flex items-center gap-4 p-4 rounded-xl border border-surface-100 dark:border-surface-700 hover:border-primary-200 hover:shadow-sm transition-all bg-surface-50 dark:bg-surface-800">
                             <div class="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-surface-200">
                                 <img :src="cls.image" class="w-full h-full object-cover">
                             </div>
                             <div class="flex-1 min-w-0">
                                 <h4 class="font-bold text-surface-900 dark:text-surface-0 text-sm truncate">{{ cls.subject }}</h4>
                                 <p class="text-xs text-surface-500 flex items-center gap-1 mt-1">
                                     <Clock class="w-3 h-3" /> {{ cls.time }}
                                 </p>
                             </div>
                             <span :class="{
                                 'bg-green-100 text-green-600': cls.status === 'Completed',
                                 'bg-amber-100 text-amber-600': cls.status === 'In Progress'
                             }" class="text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap">
                                 {{ cls.status === 'Completed' ? '● Completed' : '● Inprogress' }}
                             </span>
                         </div>
                     </div>
                </div>

            </div>

             <!-- Column 2: Attendance (Middle) -->
            <div class="xl:col-span-4 bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6 flex flex-col">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.studentDashboard.attendance") }}</h3>
                    <div class="relative">
                       <button class="flex items-center gap-2 text-surface-500 hover:text-surface-700 text-sm font-medium border border-surface-200 rounded-lg px-3 py-1.5">
                           <Calendar class="w-4 h-4" /> This Week <ChevronDown class="w-3 h-3" />
                       </button>
                   </div>
                </div>

                <div class="mb-6 p-4 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-100 dark:border-surface-700">
                    <p class="text-sm text-surface-500 mb-1 flex items-center gap-2">
                        <BookOpen class="w-4 h-4 text-primary-500" />
                        No of total working days <span class="font-bold text-surface-900 dark:text-surface-0">28 Days</span>
                    </p>
                </div>

                <div class="grid grid-cols-3 divide-x divide-surface-200 dark:divide-surface-700 mb-8">
                     <div class="text-center px-2">
                         <p class="text-xs text-surface-500 mb-1">Present</p>
                         <h5 class="font-bold text-xl text-surface-900 dark:text-surface-0">25</h5>
                     </div>
                     <div class="text-center px-2">
                         <p class="text-xs text-surface-500 mb-1">Absent</p>
                         <h5 class="font-bold text-xl text-surface-900 dark:text-surface-0">2</h5>
                     </div>
                     <div class="text-center px-2">
                         <p class="text-xs text-surface-500 mb-1">Halfday</p>
                         <h5 class="font-bold text-xl text-surface-900 dark:text-surface-0">0</h5>
                     </div>
                </div>

                <div class="flex-1 flex items-center justify-center relative min-h-[220px]">
                     <Doughnut :data="attendanceChartData" :options="attendanceChartOptions" />
                </div>

                <div class="mt-6 pt-6 border-t border-surface-100 dark:border-surface-700">
                    <div class="flex justify-between items-center mb-3">
                         <h6 class="font-bold text-sm text-surface-900 dark:text-surface-0">Last 7 Days</h6>
                         <p class="text-xs text-surface-500">14 May 2024 - 21 May 2024</p>
                    </div>
                    <div class="flex gap-2 justify-between">
                        <span v-for="(day, i) in lastDays" :key="i" 
                            :class="day.status === 'P' ? 'bg-green-500 text-white border-green-500' : (day.status === 'A' ? 'bg-red-500 text-white border-red-500' : 'bg-surface-50 text-surface-500 border-surface-200')"
                            class="w-8 h-8 rounded flex items-center justify-center text-xs font-bold border">
                            {{ day.label }}
                        </span>
                    </div>
                </div>
            </div>

            <!-- Column 3: Schedules (Right Side) -->
            <div class="xl:col-span-4 bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6 flex flex-col">
                <div class="flex items-center justify-between mb-2">
                    <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.studentDashboard.schedules") }}</h3>
                    <button class="text-primary-600 font-medium text-sm flex items-center gap-1 hover:text-primary-700">
                        <Plus class="w-4 h-4" /> Add New
                    </button>
                </div>

                <!-- Calendar -->
                <div class="mb-6">
                    <DatePicker inline class="w-full border-0 shadow-none text-sm [&_.p-datepicker]:w-full [&_.p-datepicker-header]:p-2 [&_.p-datepicker-calendar]:m-0" />
                </div>

                <h4 class="font-bold text-base text-surface-900 dark:text-surface-0 mb-4">{{ t("sis.studentDashboard.exams") }}</h4>
                
                <div class="space-y-4 overflow-y-auto max-h-[300px] custom-scrollbar pe-1">
                    <!-- Exam 1 -->
                    <div class="relative ps-4 border-l-[3px] border-red-500 bg-surface-50 dark:bg-surface-800 rounded-lg p-3">
                        <div class="flex justify-between items-start mb-2">
                            <div>
                                <span class="text-xs font-semibold text-red-500 mb-1 block">1st Quarterly</span>
                                <h6 class="font-bold text-sm text-surface-900 dark:text-surface-0">Mathematics</h6>
                            </div>
                            <span class="bg-red-100 text-red-600 text-[10px] px-2 py-0.5 rounded font-bold">19 Days More</span>
                        </div>
                        <div class="flex items-center justify-between text-xs text-surface-500 mt-2 pt-2 border-t border-surface-200 dark:border-surface-700">
                             <span class="flex items-center gap-1"><Clock class="w-3 h-3" /> 01:30 - 02:15 PM</span>
                             <span class="flex items-center gap-1 text-primary-600"><MapPin class="w-3 h-3" /> Room No: 15</span>
                        </div>
                        <div class="absolute top-3 end-3 text-xs text-surface-500 font-medium">
                            06 May 2024
                        </div>
                    </div>

                    <!-- Exam 2 -->
                    <div class="relative ps-4 border-l-[3px] border-blue-500 bg-surface-50 dark:bg-surface-800 rounded-lg p-3">
                        <div class="flex justify-between items-start mb-2">
                            <div>
                                <span class="text-xs font-semibold text-blue-500 mb-1 block">2nd Quarterly</span>
                                <h6 class="font-bold text-sm text-surface-900 dark:text-surface-0">Physics</h6>
                            </div>
                            <span class="bg-blue-100 text-blue-600 text-[10px] px-2 py-0.5 rounded font-bold">20 Days More</span>
                        </div>
                        <div class="flex items-center justify-between text-xs text-surface-500 mt-2 pt-2 border-t border-surface-200 dark:border-surface-700">
                             <span class="flex items-center gap-1"><Clock class="w-3 h-3" /> 01:30 - 02:15 PM</span>
                             <span class="flex items-center gap-1 text-primary-600"><MapPin class="w-3 h-3" /> Room No: 15</span>
                        </div>
                        <div class="absolute top-3 end-3 text-xs text-surface-500 font-medium">
                            07 May 2024
                        </div>
                    </div>
                </div>
            </div>
            
        </div>
        

        
        <!-- Row 2: Performance & Home Works -->
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <!-- Performance Chart -->
            <div class="xl:col-span-8 bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6">
                 <div class="flex items-center justify-between mb-6">
                     <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.studentDashboard.performance") }}</h3>
                     <div class="flex gap-2 text-sm">
                         <button class="flex items-center gap-1 text-surface-500 hover:text-surface-700">
                             2024 - 2025 <ChevronDown class="w-3 h-3" />
                         </button>
                     </div>
                 </div>
                 <div class="h-[300px] w-full">
                     <Line :data="performanceChartData" :options="performanceChartOptions" />
                 </div>
            </div>

            <!-- Home Works -->
            <div class="xl:col-span-4 bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6 flex flex-col">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.studentDashboard.homeWorks") }}</h3>
                    <button class="text-surface-500 hover:text-primary-600 text-sm flex items-center gap-1">
                        All Subject <ChevronDown class="w-3 h-3" />
                    </button>
                </div>

                <div class="space-y-4 overflow-y-auto custom-scrollbar flex-1 pe-1">
                    <div v-for="(hw, idx) in homeWorks" :key="idx" class="flex gap-4 p-3 rounded-xl border border-surface-100 dark:border-surface-700 hover:border-primary-200 transition-colors bg-surface-50 dark:bg-surface-800 group">
                        <div class="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-white">
                             <img :src="hw.image" class="w-full h-full object-cover">
                        </div>
                        <div class="flex-1 min-w-0">
                            <span class="text-xs font-semibold text-primary-600 mb-0.5 block">{{ hw.subject }}</span>
                            <h4 class="font-bold text-surface-900 dark:text-surface-0 text-sm leading-tight mb-1 truncate group-hover:text-primary-600 transition-colors cursor-pointer">{{ hw.title }}</h4>
                            <div class="flex items-center gap-2 text-xs text-surface-500">
                                <span class="flex items-center gap-1">
                                    <User class="w-3 h-3" /> {{ hw.teacher }}
                                </span>
                                <span class="bg-surface-200 w-1 h-1 rounded-full"></span>
                                <span>Due: {{ hw.dueDate }}</span>
                            </div>
                        </div>
                        <div class="relative w-10 h-10 flex items-center justify-center shrink-0">
                           <svg class="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                                <path class="text-surface-200" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" stroke-width="4" />
                                <path :class="hw.colorClass" :stroke-dasharray="`${hw.progress}, 100`" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" stroke-width="4" />
                           </svg>
                           <span class="absolute text-[10px] font-bold text-surface-700 dark:text-surface-200">{{ hw.progress }}%</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Row 3: Class Faculties -->
        <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6">
            <div class="flex items-center justify-between mb-6">
                <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.studentDashboard.classFaculties") }}</h3>
                <div class="flex gap-2">
                     <button class="w-8 h-8 rounded-full border border-surface-200 flex items-center justify-center hover:bg-surface-50 text-surface-500"><ChevronLeft class="w-4 h-4" /></button>
                     <button class="w-8 h-8 rounded-full border border-surface-200 flex items-center justify-center hover:bg-surface-50 text-surface-500"><ChevronRight class="w-4 h-4" /></button>
                </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                <div v-for="(faculty, idx) in faculties" :key="idx" class="p-4 rounded-xl border border-surface-100 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 flex items-center gap-4 hover:shadow-md transition-all">
                    <div class="w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-sm">
                        <img :src="faculty.image" class="w-full h-full object-cover">
                    </div>
                    <div class="flex-1 min-w-0">
                        <h4 class="font-bold text-surface-900 dark:text-surface-0 text-sm truncate">{{ faculty.name }}</h4>
                        <p class="text-xs text-primary-600 font-medium mb-2">{{ faculty.subject }}</p>
                        <div class="flex gap-2">
                            <button class="bg-white dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded px-2 py-1 text-[10px] font-semibold text-surface-600 dark:text-surface-300 hover:text-primary-600 flex items-center gap-1 transition-colors">
                                <Mail class="w-3 h-3" /> Email
                            </button>
                            <button class="bg-white dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded px-2 py-1 text-[10px] font-semibold text-surface-600 dark:text-surface-300 hover:text-primary-600 flex items-center gap-1 transition-colors">
                                <MessageSquare class="w-3 h-3" /> Chat
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Row 4: Leave Status, Exam Result, Fees -->
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            <!-- Leave Status -->
            <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.studentDashboard.leaveStatus") }}</h3>
                    <button class="text-surface-500 hover:text-primary-600 text-sm flex items-center gap-1">
                        {{ t("sis.studentDashboard.thisMonth") }} <ChevronDown class="w-3 h-3" />
                    </button>
                </div>
                <div class="space-y-4">
                     <div v-for="(leave, i) in leaves" :key="i" class="flex items-center gap-4 p-3 rounded-lg bg-surface-50 dark:bg-surface-800 border border-surface-100 dark:border-surface-700">
                         <div class="w-10 h-10 rounded-full flex items-center justify-center shrink-0" :class="leave.bgClass">
                             <component :is="leave.icon" class="w-5 h-5" :class="leave.textClass" />
                         </div>
                         <div class="flex-1">
                             <h4 class="font-bold text-sm text-surface-900 dark:text-surface-0">{{ leave.type }}</h4>
                             <p class="text-xs text-surface-500 mt-1">Date : {{ leave.date }}</p>
                         </div>
                         <span class="text-xs font-bold px-2 py-1 rounded" :class="leave.badgeClass">{{ leave.status }}</span>
                     </div>
                </div>
            </div>

            <!-- Exam Result -->
            <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6">
                 <div class="flex items-center justify-between mb-6">
                    <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.studentDashboard.examResult") }}</h3>
                    <button class="text-surface-500 hover:text-primary-600 text-sm flex items-center gap-1">
                        1st Quarter <ChevronDown class="w-3 h-3" />
                    </button>
                </div>
                <div class="h-[250px]">
                    <Bar :data="examResultData" :options="examResultOptions" />
                </div>
            </div>

            <!-- Fees Reminder -->
            <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6">
                 <div class="flex items-center justify-between mb-6">
                    <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.studentDashboard.fees") }}</h3>
                    <a href="#" class="text-primary-600 text-sm hover:underline">View All</a>
                </div>
                <div class="space-y-4">
                     <div v-for="(fee, i) in fees" :key="i" class="flex items-center gap-4 p-3 rounded-lg bg-surface-50 dark:bg-surface-800 border border-surface-100 dark:border-surface-700">
                         <div class="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
                             <component :is="fee.icon" class="w-5 h-5" />
                         </div>
                         <div class="flex-1">
                             <h4 class="font-bold text-sm text-surface-900 dark:text-surface-0">{{ fee.type }}</h4>
                             <p class="text-xs text-surface-500 mt-0.5">$ {{ fee.amount }}</p>
                         </div>
                         <div class="text-end">
                             <p class="text-xs text-surface-500 font-medium">Last Date</p>
                             <p class="text-xs font-bold text-surface-900 dark:text-surface-0">{{ fee.date }}</p>
                         </div>
                     </div>
                </div>
            </div>
        </div>

        <!-- Row 5: Notice Board, Syllabus, Todo -->
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            <!-- Notice Board -->
            <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6">
                <div class="flex items-center justify-between mb-6">
                   <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.studentDashboard.notices") }}</h3>
                   <a href="#" class="text-primary-600 text-sm hover:underline">{{ t("sis.adminDashboard.noticeBoard.viewAll") }}</a>
               </div>
               <div class="space-y-4">
                    <div v-for="(notice, i) in notices" :key="i" class="flex gap-4">
                        <div class="flex-shrink-0 w-10 h-10 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center">
                            <Book class="w-5 h-5" />
                        </div>
                        <div>
                            <h4 class="font-bold text-sm text-surface-900 dark:text-surface-0 leading-snug mb-1">{{ notice.title }}</h4>
                            <p class="text-xs text-surface-500">Added on : {{ notice.date }}</p>
                        </div>
                    </div>
               </div>
            </div>

            <!-- Syllabus -->
             <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6">
                <div class="flex items-center justify-between mb-6">
                   <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.studentDashboard.syllabus") }}</h3>
               </div>
               <div class="space-y-5">
                   <div v-for="(subj, i) in syllabus" :key="i">
                       <div class="flex justify-between items-center mb-1">
                           <span class="text-xs font-bold text-surface-700 dark:text-surface-200">{{ subj.name }}</span>
                       </div>
                       <div class="w-full bg-surface-100 dark:bg-surface-700 rounded-full h-1.5 overflow-hidden">
                           <div class="h-full rounded-full" :class="subj.color" :style="{ width: '50%' }"></div>
                       </div>
                   </div>
               </div>
            </div>

            <!-- Todo -->
             <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-100 dark:border-surface-800 p-6">
                <div class="flex items-center justify-between mb-6">
                   <h3 class="font-bold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.studentDashboard.todo") }}</h3>
                   <button class="text-surface-500 hover:text-primary-600 text-sm flex items-center gap-1">
                        {{ t("sis.studentDashboard.today") }} <ChevronDown class="w-3 h-3" />
                   </button>
               </div>
               <div class="space-y-4">
                   <div v-for="(todo, i) in todos" :key="i" class="flex items-start gap-3">
                       <div class="mt-1">
                           <input type="checkbox" class="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" :checked="todo.status === 'Completed'" />
                       </div>
                       <div class="flex-1">
                           <h4 class="font-bold text-sm text-surface-900 dark:text-surface-0" :class="{ 'line-through text-surface-400': todo.status === 'Completed' }">{{ todo.task }}</h4>
                           <p class="text-xs text-surface-500 mt-0.5">{{ todo.time }}</p>
                       </div>
                       <span class="text-[10px] font-bold px-2 py-0.5 rounded" :class="{
                           'bg-green-100 text-green-600': todo.status === 'Completed',
                           'bg-blue-100 text-blue-600': todo.status === 'Inprogress',
                           'bg-amber-100 text-amber-600': todo.status === 'Yet to Start'
                       }">{{ todo.status }}</span>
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
    PointElement,
    LineElement,
    ArcElement,
    Filler
} from 'chart.js';
import { Bar, Doughnut, Line } from 'vue-chartjs';

// Import Assets
import circleShape from './assets/circle-shape.png';
import shape02 from './assets/shape-02.png';
import shape04 from './assets/shape-04.png';

ChartJS.register(
    CategoryScale, 
    LinearScale, 
    BarElement, 
    Title, 
    Tooltip, 
    Legend, 
    ArcElement, 
    PointElement, 
    LineElement, 
    Filler
);

const { t } = useI18n();

// Mock Data
const todaysClasses = ref([
    { subject: "English", time: "09:00 - 09:45 AM", status: "Completed", image: "https://preskool.dreamstechnologies.com/html/template/assets/img/icons/lesson-icon-01.svg" },
    { subject: "Chemistry", time: "10:45 - 11:30 AM", status: "Completed", image: "https://preskool.dreamstechnologies.com/html/template/assets/img/icons/lesson-icon-02.svg" },
    { subject: "Physics", time: "11:30 - 12:15 AM", status: "In Progress", image: "https://preskool.dreamstechnologies.com/html/template/assets/img/icons/lesson-icon-03.svg" },
]);

const lastDays = ref([
    { label: 'M', status: 'P' },
    { label: 'T', status: 'P' },
    { label: 'W', status: 'P' },
    { label: 'T', status: 'P' },
    { label: 'F', status: 'A' },
    { label: 'S', status: '-' },
    { label: 'S', status: '-' },
]);

// Attendance Chart
const attendanceChartData = computed(() => ({
    labels: ['Present', 'Late', 'Half Day', 'Absent'],
    datasets: [{
        backgroundColor: ['#1abe17', '#1170e4', '#e9edf4', '#e82646'], // Green, Blue, Light, Red
        data: [60, 5, 0, 5], 
        borderWidth: 0,
        hoverOffset: 4
    }]
}));

const attendanceChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: {
        legend: { 
            display: true,
            position: 'bottom',
            labels: {
                usePointStyle: true,
                boxWidth: 8,
                padding: 20,
                font: { size: 11 }
            }
        },
        tooltip: { enabled: true }
    }
};

// Performance Chart
const performanceChartData = computed(() => ({
    labels: ['2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024'],
    datasets: [
        {
            label: 'Avg. Exam Score',
            data: [65, 59, 80, 81, 56, 55, 40, 60],
            borderColor: '#3D5EE1',
            backgroundColor: 'rgba(61, 94, 225, 0.1)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#3D5EE1',
            pointRadius: 4
        },
        {
            label: 'Avg. Attendance',
            data: [50, 65, 75, 70, 75, 80, 85, 90],
            borderColor: '#5fb5f8', // Sky blue
            backgroundColor: 'rgba(95, 181, 248, 0.1)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#5fb5f8',
            pointRadius: 4
        }
    ]
}));

const performanceChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
        y: {
            beginAtZero: true,
            grid: { display: true, drawBorder: false, color: '#f0f0f0' },
            ticks: { stepSize: 20 }
        },
        x: {
            grid: { display: false }
        }
    },
    plugins: {
        legend: { display: true, position: 'bottom' }
    }
};

// Home Works
const homeWorks = ref([
    { subject: "Physics", title: "Write about Theory of Pendulum", teacher: "Aaron", dueDate: "16 Jun 2024", progress: 90, colorClass: "text-green-500", image: "https://preskool.dreamstechnologies.com/html/template/assets/img/icons/lesson-icon-03.svg" },
    { subject: "Chemistry", title: "Chemistry - Change of Elements", teacher: "Hellana", dueDate: "16 Jun 2024", progress: 65, colorClass: "text-blue-500", image: "https://preskool.dreamstechnologies.com/html/template/assets/img/icons/lesson-icon-02.svg" },
    { subject: "Maths", title: "Maths - Problems to Solve Page 21", teacher: "Morgan", dueDate: "21 Jun 2024", progress: 30, colorClass: "text-amber-500", image: "https://preskool.dreamstechnologies.com/html/template/assets/img/icons/lesson-icon-01.svg" },
    { subject: "English", title: "English - Vocabulary Introduction", teacher: "Daniel", dueDate: "21 Jun 2024", progress: 10, colorClass: "text-red-500", image: "https://preskool.dreamstechnologies.com/html/template/assets/img/icons/lesson-icon-04.svg" },
]);

// Faculties
const faculties = ref([
    { name: "Aaron", subject: "Chemistry", image: "https://ui-avatars.com/api/?name=Aaron+P&background=random" },
    { name: "Hellana", subject: "English", image: "https://ui-avatars.com/api/?name=Hellana+M&background=random" },
    { name: "Morgan", subject: "Physics", image: "https://ui-avatars.com/api/?name=Morgan+K&background=random" },
    { name: "Daniel Josua", subject: "Spanish", image: "https://ui-avatars.com/api/?name=Daniel+J&background=random" },
    { name: "Teresa", subject: "Maths", image: "https://ui-avatars.com/api/?name=Teresa+R&background=random" },
]);

// Leave Status
const leaves = ref([
    { type: "Emergency Leave", date: "15 Jun 2024", status: "Pending", icon: "AlertOctagon", bgClass: "bg-red-50", textClass: "text-red-500", badgeClass: "bg-amber-100 text-amber-600" },
    { type: "Medical Leave", date: "15 Jun 2024", status: "Approved", icon: "Stethoscope", bgClass: "bg-blue-50", textClass: "text-blue-500", badgeClass: "bg-green-100 text-green-600" },
    { type: "Medical Leave", date: "16 Jun 2024", status: "Declined", icon: "Stethoscope", bgClass: "bg-blue-50", textClass: "text-blue-500", badgeClass: "bg-red-100 text-red-600" },
    { type: "Fever", date: "16 Jun 2024", status: "Approved", icon: "Thermometer", bgClass: "bg-red-50", textClass: "text-red-500", badgeClass: "bg-green-100 text-green-600" },
]);

// Fees
const fees = ref([
    { type: "Transport Fees", amount: "2500", date: "25 May 2024", icon: "Bus" },
    { type: "Book Fees", amount: "2500", date: "25 May 2024", icon: "Book" },
    { type: "Exam Fees", amount: "2500", date: "25 May 2024", icon: "FileText" },
    { type: "Mess Fees Due", amount: "2650", date: "27 May 2024", icon: "Utensils" },
    { type: "Hostel", amount: "2500", date: "25 May 2024", icon: "Home" },
]);

// Notices
const notices = ref([
    { title: "New Syllabus Instructions", date: "11 Mar 2024" },
    { title: "World Environment Day Program.....!!!", date: "21 Apr 2024" },
    { title: "Exam Preparation Notification!", date: "13 Mar 2024" },
    { title: "Online Classes Preparation", date: "24 May 2024" },
    { title: "Exam Time Table Release", date: "24 May 2024" },
]);

// Syllabus
const syllabus = ref([
    { name: "Maths", color: "bg-blue-500" },
    { name: "Physics", color: "bg-cyan-500" },
    { name: "Chemistry", color: "bg-teal-500" },
    { name: "Botany", color: "bg-green-500" },
    { name: "English", color: "bg-indigo-500" },
    { name: "Spanish", color: "bg-purple-500" },
    { name: "Japanese", color: "bg-pink-500" },
]);

// Todo
const todos = ref([
    { task: "Send Reminder to Students", time: "01:00 PM", status: "Completed" },
    { task: "Create Routine to new staff", time: "04:50 PM", status: "Inprogress" },
    { task: "Extra Class Info to Students", time: "04:55 PM", status: "Yet to Start" },
    { task: "Fees for Upcoming Academics", time: "04:55 PM", status: "Yet to Start" },
    { task: "English - Essay on Visit", time: "05:55 PM", status: "Yet to Start" },
]);

// Exam Result Chart
const examResultData = computed(() => ({
    labels: ['Mat', 'Phy', 'Che', 'Eng', 'Sci'],
    datasets: [{
        label: 'Marks',
        data: [100, 92, 90, 80, 50],
        backgroundColor: ['#404040', '#3D5EE1', '#EAB308', '#E82646', '#14b8a6'],
        barThickness: 20,
        borderRadius: 4
    }]
}));

const examResultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false }
    },
    scales: {
        y: {
            beginAtZero: true,
            max: 100,
            grid: { color: '#f0f0f0', drawBorder: false }
        },
        x: {
            grid: { display: false }
        }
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
