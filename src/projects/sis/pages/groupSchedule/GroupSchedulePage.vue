<template>
    <div class="flex flex-col gap-4 py-4 px-4 w-full h-full overflow-hidden">
        <!-- Filter Panel -->
        <div class="flex flex-wrap items-end gap-4 p-4 bg-surface-0 dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700">
            <!-- Academic Year -->
            <div class="flex flex-col gap-1 min-w-48">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("sis.academicYear.academicYear") }}
                </label>
                <Select
                    v-model="selectedAcademicYearId"
                    :options="store.academicYears"
                    optionLabel="title"
                    optionValue="id"
                    :placeholder="$t('sis.academicYear.select')"
                    :loading="loadingAcademicYears"
                    class="w-full"
                    @change="onAcademicYearChange"
                />
            </div>

            <!-- Academic Level -->
            <div class="flex flex-col gap-1 min-w-48">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("sis.academicLevel.academicLevel") }}
                </label>
                <Select
                    v-model="selectedAcademicLevelId"
                    :options="store.academicLevels"
                    optionLabel="title"
                    optionValue="id"
                    :placeholder="$t('sis.academicLevel.select')"
                    :disabled="!selectedAcademicYearId"
                    class="w-full"
                    @change="onAcademicLevelChange"
                />
            </div>

            <!-- Semester -->
            <div class="flex flex-col gap-1 min-w-48">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("sis.semester.semester") }}
                </label>
                <Select
                    v-model="selectedSemesterId"
                    :options="store.semesters"
                    optionLabel="title"
                    optionValue="id"
                    :placeholder="$t('sis.semester.select')"
                    :disabled="!selectedAcademicYearId"
                    class="w-full"
                    @change="onSemesterChange"
                />
            </div>

            <!-- Section (Group) -->
            <div class="flex flex-col gap-1 min-w-48">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.section.section") }}
                </label>
                <Select
                    v-model="selectedSectionId"
                    :options="availableSections"
                    optionLabel="name"
                    optionValue="id"
                    :placeholder="$t('sis.section.select')"
                    :disabled="!selectedSemesterId || loadingSections"
                    :loading="loadingSections"
                    class="w-full"
                />
            </div>

            <!-- View Toggle -->
            <div class="flex items-center gap-2 ms-auto">
                <button
                    @click="currentView = 'week'"
                    class="px-4 h-10 rounded-lg text-sm font-semibold transition-colors border border-transparent"
                    :class="currentView === 'week' 
                        ? 'bg-primary-500 text-white' 
                        : 'bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-300 hover:bg-surface-200 dark:hover:bg-surface-700 border-surface-200 dark:border-surface-700'"
                >
                    {{ $t("sis.groupSchedule.weekView") }}
                </button>
                <button
                    @click="currentView = 'month'"
                    class="px-4 h-10 rounded-lg text-sm font-semibold transition-colors border border-transparent"
                    :class="currentView === 'month' 
                        ? 'bg-primary-500 text-white' 
                        : 'bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-300 hover:bg-surface-200 dark:hover:bg-surface-700 border-surface-200 dark:border-surface-700'"
                >
                    {{ $t("sis.groupSchedule.monthView") }}
                </button>
            </div>
        </div>



        <!-- Custom Week View Grid -->
        <div v-if="scheduleLoaded && currentView === 'week'" class="flex-1 overflow-auto bg-surface-0 dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 flex flex-col">
            <!-- Navigation Header -->
            <div class="flex items-center justify-center p-4 gap-4 border-b border-surface-200 dark:border-surface-700">
                <button
                    @click="navigateWeek(-1)"
                    class="flex items-center justify-center w-10 h-10 rounded-lg transition-colors hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-700 dark:text-surface-300"
                >
                    <ChevronLeft class="w-5 h-5 rtl:rotate-180" />
                </button>
                <div class="text-lg font-semibold text-surface-800 dark:text-surface-200 dir-ltr">
                     {{ weekTitle }}
                </div>
                <button
                    @click="navigateWeek(1)"
                    class="flex items-center justify-center w-10 h-10 rounded-lg transition-colors hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-700 dark:text-surface-300"
                >
                    <ChevronRight class="w-5 h-5 rtl:rotate-180" />
                </button>
            </div>

            <div class="overflow-auto flex-1">
            <table class="w-full text-sm border-collapse">
                <thead>
                    <tr>
                        <th class="p-3 border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 min-w-32 sticky top-0 start-0 z-20">
                            <!-- Empty corner -->
                        </th>
                        <th 
                            v-for="day in weekDays" 
                            :key="day.dateString"
                            class="p-3 border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 min-w-40 sticky top-0 z-10"
                        >
                            <div class="flex flex-col items-center gap-1">
                                <span class="font-bold text-surface-700 dark:text-surface-200">{{ day.dayName }}</span>
                                <span class="text-xs text-surface-500 dark:text-surface-400">{{ day.formattedDate }}</span>
                            </div>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(period, index) in displayPeriods" :key="period.id">
                        <!-- Period Label Column -->
                        <td class="p-3 border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 font-semibold sticky start-0 z-10 w-32 border-e-2 border-e-primary-500/20 text-center align-middle">
                            <div class="flex flex-col items-center justify-center w-full h-full">
                                <span class="font-bold text-primary-600 dark:text-primary-400 mb-1 text-center leading-tight">
                                    {{ period.name || period.title || ($t('sis.period') + ' ' + (index + 1)) }}
                                </span>
                                <span class="text-xs text-surface-500 dark:text-surface-400 font-normal whitespace-nowrap" dir="ltr">{{ period.startTime }} - {{ period.endTime }}</span>
                            </div>
                        </td>
                        
                        <!-- Day Cells -->
                        <td 
                            v-for="day in weekDays" 
                            :key="day.dateString"
                            class="p-1 border border-surface-200 dark:border-surface-700 transition-colors relative h-24 align-top"
                             :class="{
                                'hover:bg-surface-50 dark:hover:bg-surface-800': !day.isHoliday,
                                'bg-red-50 dark:bg-red-900/10 cursor-not-allowed': day.isHoliday
                            }"
                            @click="onCustomCellClick(day.dateString, period)"
                        >
                            <!-- Holiday/Closed State -->
                            <div v-if="day.isHoliday" class="w-full h-full flex flex-col items-center justify-center gap-1 p-2 opacity-80 select-none">
                                <span class="bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold px-2 py-1 rounded-md text-center leading-tight">
                                    {{ day.name || $t('sis.academicCalendar.closed') }}
                                </span>
                            </div>

                            <!-- Scheduled Event Card -->
                            <div 
                                v-else-if="getEvent(day.dateString, period.id)" 
                                class="group relative w-full h-full p-2 rounded-lg cursor-pointer transition-all hover:shadow-md flex flex-col gap-1 text-white border-s-4"
                                :class="getEvent(day.dateString, period.id).eventType === 2 
                                    ? 'bg-red-500 border-red-700 hover:bg-red-600' 
                                    : 'bg-primary-500 border-primary-700 hover:bg-primary-600'"
                                @click.stop="onCustomEventClick(getEvent(day.dateString, period.id))"
                            >
                                <span class="text-xs font-bold bg-white/20 px-1.5 py-0.5 rounded w-fit mb-0.5">{{ period.name }}</span>
                                <span class="font-bold text-sm line-clamp-2 leading-tight">
                                    {{ getEvent(day.dateString, period.id).courseName }}
                                </span>
                                <div class="mt-auto flex flex-col gap-0.5 text-xs opacity-90">
                                    <span v-if="getEvent(day.dateString, period.id).sectionName" class="flex items-center gap-1">
                                        <Users class="w-3 h-3" /> {{ getEvent(day.dateString, period.id).sectionName }}
                                    </span>
                                    <span v-if="getEvent(day.dateString, period.id).instructorName" class="flex items-center gap-1">
                                        <User class="w-3 h-3" /> {{ getEvent(day.dateString, period.id).instructorName }}
                                    </span>
                                    <span v-if="getEvent(day.dateString, period.id).hallName" class="flex items-center gap-1">
                                        <MapPin class="w-3 h-3" /> {{ getEvent(day.dateString, period.id).hallName }}
                                    </span>
                                </div>

                                <!-- Actions overlay -->
                                <div class="absolute top-1 end-1 hidden group-hover:flex gap-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                        @click.stop="onEditEvent(getEvent(day.dateString, period.id))" 
                                        class="p-1 bg-white/20 hover:bg-white/40 rounded text-white transition-colors" 
                                        :title="$t('sis.edit')"
                                    >
                                        <Pencil class="w-3 h-3" />
                                    </button>
                                    <button 
                                        @click.stop="onDeleteEvent(getEvent(day.dateString, period.id))" 
                                        class="p-1 bg-white/20 hover:bg-red-600/80 rounded text-white transition-colors" 
                                        :title="$t('sis.delete')"
                                    >
                                        <Trash class="w-3 h-3" />
                                    </button>
                                </div>
                            </div>
                            
                            <!-- Available/Empty Placeholder (on hover mostly) -->
                            <div v-else class="w-full h-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                <Plus class="w-6 h-6 text-surface-400 dark:text-surface-600" />
                            </div>
                        </td>
                    </tr>
                    
                     <tr v-if="displayPeriods.length === 0">
                        <td :colspan="8" class="p-8 text-center text-surface-500">
                             {{ $t('noData') }}
                        </td>
                    </tr>
                </tbody>
            </table>
            </div>
        </div>

        <!-- Custom Month View Grid -->
        <div v-if="scheduleLoaded && currentView === 'month'" class="flex-1 bg-surface-0 dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 flex flex-col overflow-hidden">
            <!-- Navigation Header -->
            <div class="flex items-center justify-center p-4 gap-4 border-b border-surface-200 dark:border-surface-700">
                <button
                    @click="navigateMonth(-1)"
                    class="flex items-center justify-center w-10 h-10 rounded-lg transition-colors hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-700 dark:text-surface-300"
                >
                    <ChevronLeft class="w-5 h-5 rtl:rotate-180" />
                </button>
                <div class="text-lg font-semibold text-surface-800 dark:text-surface-200">
                    {{ monthTitle }}
                </div>
                <button
                    @click="navigateMonth(1)"
                    class="flex items-center justify-center w-10 h-10 rounded-lg transition-colors hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-700 dark:text-surface-300"
                >
                    <ChevronRight class="w-5 h-5 rtl:rotate-180" />
                </button>
            </div>

            <!-- Month Calendar Grid -->
            <div class="overflow-auto flex-1 p-2">
                <!-- Day Names Header -->
                <div class="grid grid-cols-7 gap-1 mb-1">
                    <div 
                        v-for="dayName in dayNames" 
                        :key="dayName"
                        class="text-center py-2 text-sm font-bold text-surface-600 dark:text-surface-400"
                    >
                        {{ dayName }}
                    </div>
                </div>

                <!-- Weeks -->
                <div class="grid grid-cols-7 gap-1 auto-rows-fr" style="min-height: calc(100% - 40px);">
                    <div 
                        v-for="day in monthDays" 
                        :key="day.key"
                        class="min-h-28 p-1 rounded-lg border transition-colors flex flex-col"
                        :class="{
                            'bg-surface-50 dark:bg-surface-800/50 border-surface-200 dark:border-surface-700': !day.isCurrentMonth && !day.isHoliday,
                            'bg-surface-0 dark:bg-surface-900 border-surface-200 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-800': day.isCurrentMonth && !day.isHoliday,
                            'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800/30 cursor-not-allowed': day.isHoliday,
                            'ring-2 ring-primary-500 ring-offset-1': day.isToday
                        }"
                        @click="onMonthDayClick(day)"
                    >
                        <!-- Day Header -->
                        <div class="flex items-center justify-between mb-1 px-1">
                            <span 
                                class="text-sm font-semibold"
                                :class="{
                                    'text-surface-400 dark:text-surface-500': !day.isCurrentMonth,
                                    'text-surface-700 dark:text-surface-300': day.isCurrentMonth && !day.isToday,
                                    'text-primary-600 dark:text-primary-400': day.isToday
                                }"
                            >
                                {{ day.dayNumber }}
                            </span>
                            <span 
                                v-if="day.isHoliday" 
                                class="text-xs text-red-500 dark:text-red-400 font-medium truncate max-w-[70%]"
                                :title="day.name"
                            >
                                {{ day.name }}
                            </span>
                        </div>

                        <!-- Events List -->
                        <div v-if="!day.isHoliday && day.isCurrentMonth" class="flex-1 overflow-y-auto flex flex-col gap-0.5">
                            <div 
                                v-for="event in getEventsForDate(day.dateString)" 
                                :key="event.id"
                                class="group relative text-xs px-1.5 py-1 rounded cursor-pointer transition-colors flex items-center gap-1"
                                :class="event.eventType === 2 
                                    ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/50' 
                                    : 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 hover:bg-primary-200 dark:hover:bg-primary-900/50'"
                                :title="getMonthEventTooltip(event)"
                                @click.stop="onEditEvent(event)"
                            >
                                <Clock class="w-3 h-3 shrink-0 opacity-80" />
                                <span class="font-bold truncate flex-1">{{ event.courseName }}</span>
                                
                                <!-- Delete button on hover -->
                                <button 
                                    @click.stop="onDeleteEvent(event)"
                                    class="hidden group-hover:flex items-center justify-center w-4 h-4 rounded bg-red-500 hover:bg-red-600 text-white shrink-0"
                                    :title="$t('sis.delete')"
                                >
                                    <X class="w-3 h-3" />
                                </button>
                            </div>

                            <!-- Add Event Button (when empty or on hover) -->
                            <button 
                                v-if="getEventsForDate(day.dateString).length === 0"
                                class="flex-1 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity text-surface-400 hover:text-primary-500"
                                @click.stop="onMonthDayClick(day)"
                            >
                                <Plus class="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Empty State -->
        <div v-if="!scheduleLoaded" class="flex-1 flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col items-center gap-4 text-center">
                <Calendar class="w-16 h-16 text-surface-400" />
                <h2 class="text-xl font-semibold text-surface-700 dark:text-surface-300">
                    {{ $t("sis.groupSchedule.selectFilters") }}
                </h2>
                <p class="text-surface-500 dark:text-surface-400 max-w-md">
                    {{ $t("sis.groupSchedule.selectFiltersDescription") }}
                </p>
            </div>
        </div>

        <!-- Add/Edit Schedule Dialog -->
        <GroupScheduleDialog
            v-model:visible="showScheduleDialog"
            :period-id="selectedPeriodId"
            :meeting-date="selectedMeetingDate"
            :section-id="selectedSectionId"
            :event-id="selectedEventId"
            :event-data="selectedEventData"
            @created="onScheduleSaved"
            @updated="onScheduleSaved"
        />

        <!-- Delete Confirmation Dialog -->
        <DeleteDialog 
            v-model="showDeleteConfirm" 
            :itemType="deleteItemType"
            :itemName="deleteItemName"
            :confirm="confirmDelete"
        />
    </div>
</template>

<script setup>
import { useGroupScheduleStore } from "@/projects/sis/stores/groupScheduleStore";
import { useAcademicYearStore } from "@/projects/sis/stores/academicYearStore";
import { useAcademicLevelStore } from "@/projects/sis/stores/academicLevelStore";
import { useDark } from "@vueuse/core";
import GroupScheduleDialog from "./GroupScheduleDialog.vue";
import DeleteDialog from "@/components/DeleteDialog.vue";
import { HolidayType } from "@/projects/sis/enums";

const store = useGroupScheduleStore();
const academicYearStore = useAcademicYearStore();
const academicLevelStore = useAcademicLevelStore();
const { t, locale } = useI18n();
const isDarkMode = useDark();

// Helper to format date as YYYY-MM-DD in LOCAL timezone (not UTC)
const formatLocalDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Get locale for calendar
const currentLocale = computed(() => locale.value === "ar" ? "ar" : "en");

// Filter selections (local refs synced with store)
const selectedAcademicYearId = ref(null);
const selectedAcademicLevelId = ref(null);
const selectedSemesterId = ref(null);
const selectedSectionId = ref(null); // Kept for dialog compatibility, but not required for filtering

// Semester calendar data
const semesterCalendar = ref(null);

// Loading states
const loadingAcademicYears = ref(false);
const loadingSections = ref(false);

// Calendar state
const calendarRef = ref(null);
const currentView = ref("week");
const scheduleLoaded = ref(false);

// Dialog state
const showScheduleDialog = ref(false);
const selectedPeriodId = ref(null);
const selectedMeetingDate = ref(null);
const selectedEventId = ref(null);
const selectedEventData = ref(null);

// Delete Confirmation State
const showDeleteConfirm = ref(false);
const eventToDelete = ref(null);

// Computed properties for delete dialog
const deleteItemType = computed(() => t('sis.groupSchedule.meeting'));
const deleteItemName = computed(() => {
    if (!eventToDelete.value) return "";
    return eventToDelete.value.courseName || t('sis.groupSchedule.meeting');
});

// Computed Holiday Data
const academicCalendar = computed(() => academicYearStore.academicCalendar);

const recurringOffDays = computed(() => {
    return academicCalendar.value?.recurringDays || [];
});

const explicitHolidays = computed(() => {
    const details = academicCalendar.value?.academicCalendarDetails || [];
    return details
        .filter(d => d.holidayType === HolidayType.Holiday)
        .reduce((acc, curr) => {
            acc[curr.academicDate] = curr.notes || t('sis.academicCalendar.holiday');
            return acc;
        }, {});
});

// Helper to format time from HH:mm:ss to HH:mm
const formatTimeDisplay = (timeString) => {
    if (!timeString) return "";
    return timeString.substring(0, 5); // Take first 5 characters (HH:mm)
};

// Available sections (fetched from academicLevelStore)
const availableSections = ref([]);

// Process semester calendar meetings for selected section
const semesterCalendarMeetings = computed(() => {
    if (!semesterCalendar.value?.singleObject?.calendarDays || !selectedSectionId.value) return [];
    
    const meetings = [];
    const calendarDays = semesterCalendar.value.singleObject.calendarDays;
    
    calendarDays.forEach(day => {
        if (!day.periods) return;
        
        day.periods.forEach(period => {
            if (!period.sectionMeetings) return;
            
            // Filter meetings for selected section
            const sectionMeetings = period.sectionMeetings.filter(
                meeting => meeting.sectionId === selectedSectionId.value && !meeting.isCancelled
            );
            
            sectionMeetings.forEach(meeting => {
                meetings.push({
                    id: meeting.meetingId,
                    meetingDate: day.date,
                    periodId: period.periodId,
                    courseId: meeting.courseSemesterSectionId,
                    courseName: meeting.courseName,
                    courseCode: meeting.courseCode,
                    sectionName: meeting.sectionName,
                    instructorName: meeting.instructorName,
                    hallName: meeting.hallName,
                    startTime: formatTimeDisplay(period.startTime),
                    endTime: formatTimeDisplay(period.endTime),
                    eventType: 1, // Course type
                    // Additional fields for compatibility
                    courseInstructorId: meeting.courseInstructorId,
                    hallId: meeting.hallId,
                });
            });
        });
    });
    
    return meetings;
});

// Extract periods from semester calendar
const semesterCalendarPeriods = computed(() => {
    if (!semesterCalendar.value?.singleObject?.calendarDays) return [];
    
    const periodsMap = new Map();
    const calendarDays = semesterCalendar.value.singleObject.calendarDays;
    
    calendarDays.forEach(day => {
        if (!day.periods) return;
        
        day.periods.forEach(period => {
            if (period.periodType === 1 && !periodsMap.has(period.periodId)) {
                periodsMap.set(period.periodId, {
                    id: period.periodId,
                    name: period.title,
                    title: period.title,
                    startTime: formatTimeDisplay(period.startTime),
                    endTime: formatTimeDisplay(period.endTime),
                    sortOrder: period.sortOrder,
                    periodType: period.periodType,
                });
            }
        });
    });
    
    return Array.from(periodsMap.values()).sort((a, b) => {
        const timeA = a.startTime || "00:00";
        const timeB = b.startTime || "00:00";
        if (timeA !== timeB) return timeA.localeCompare(timeB);
        return (a.sortOrder || 0) - (b.sortOrder || 0);
    });
});

// Extract holiday info from semester calendar
const semesterCalendarHolidays = computed(() => {
    if (!semesterCalendar.value?.singleObject?.calendarDays) return {};
    
    const holidays = {};
    const calendarDays = semesterCalendar.value.singleObject.calendarDays;
    
    calendarDays.forEach(day => {
        if (day.isHoliday) {
            holidays[day.date] = {
                isHoliday: true,
                name: day.holidayNotes || t('sis.academicCalendar.holiday'),
                isRecurringHoliday: day.isRecurringHoliday,
                holidayType: day.holidayType,
            };
        }
    });
    
    return holidays;
});

const getHolidayInfo = (dateString) => {
    // First check semester calendar holidays
    if (semesterCalendarHolidays.value[dateString]) {
        return semesterCalendarHolidays.value[dateString];
    }
    
    // Check explicit holiday from academic calendar
    if (explicitHolidays.value[dateString]) {
        return { isHoliday: true, name: explicitHolidays.value[dateString] };
    }

    // Check recurring off day
    const date = new Date(dateString);
    const dayOfWeek = date.getDay(); // 0 = Sunday
    if (recurringOffDays.value.includes(dayOfWeek)) {
        return { isHoliday: true, name: t('sis.academicCalendar.closed') };
    }

    return null;
};

// Computed disabled days for VueCal (Month View)
const disabledDays = computed(() => {
    // VueCal expects formatted strings for specific dates
    // For recurring days, we can't easily pass them to 'disable-days' as mixed types unless we map them to dates
    // But VueCal 'disable-days' accepts array of formatted dates OR integers (1-7, where 7 is Sunday?) 
    // Wait, VueCal doc says: "Array of days to disable. Elements can be: 'YYYY-MM-DD' formatted dates, or integers (1 to 7) for days of the week."
    // JS getDay(): 0=Sun. VueCal integers: 1=Mon, ..., 7=Sun (ISO).
    // Let's check our system's dayMap or usage.
    // In `schedule.vue` we saw `special-hours` used for recurring.
    // Here we want to disable WHOLE days.
    
    // Map JS Day (0=Sun) to VueCal Day (1=Mon ... 7=Sun)? 
    // Use `special-hours` in month view? "special-hours" is usually for week/day views.
    // Let's stick to handling explicit holidays as disabled dates.
    
    return Object.keys(explicitHolidays.value);
});


// Computed Week Days for Custom Grid
const weekDays = computed(() => {
    if (!store.calendarFromDate) return [];
    const days = [];
    const start = new Date(store.calendarFromDate);
    
    for (let i = 0; i < 7; i++) {
         const d = new Date(start);
         d.setDate(start.getDate() + i);
         const dateString = formatLocalDate(d);
         
         // Holiday Info
         const holidayInfo = getHolidayInfo(dateString);

         days.push({
             dateString: dateString,
             dayName: d.toLocaleDateString(currentLocale.value === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long' }),
             formattedDate: d.toLocaleDateString(currentLocale.value === 'ar' ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short' }),
             ...holidayInfo
         });
    }
    return days;
});

// Combined periods for display (semester calendar periods take priority)
const displayPeriods = computed(() => {
    if (semesterCalendarPeriods.value.length > 0) {
        return semesterCalendarPeriods.value;
    }
    return store.sortedPeriods;
});

// Helper to find event for custom grid (only uses semester calendar meetings)
const getEvent = (date, periodId) => {
    return semesterCalendarMeetings.value.find(e => 
        e.meetingDate === date && 
        e.periodId === periodId
    );
};

// ============ MONTH VIEW LOGIC ============

// Current month reference for navigation
const currentMonthDate = ref(new Date());

// Day names for header (starting Sunday)
const dayNames = computed(() => {
    const names = [];
    const baseDate = new Date(2024, 0, 7); // A known Sunday
    for (let i = 0; i < 7; i++) {
        const d = new Date(baseDate);
        d.setDate(baseDate.getDate() + i);
        names.push(d.toLocaleDateString(currentLocale.value === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'short' }));
    }
    return names;
});

// Month title
const monthTitle = computed(() => {
    return currentMonthDate.value.toLocaleDateString(currentLocale.value === 'ar' ? 'ar-EG' : 'en-US', { 
        month: 'long', 
        year: 'numeric' 
    });
});

// Generate all days for month grid (including padding days from prev/next months)
const monthDays = computed(() => {
    const days = [];
    const year = currentMonthDate.value.getFullYear();
    const month = currentMonthDate.value.getMonth();
    
    // First day of month
    const firstDay = new Date(year, month, 1);
    // Last day of month
    const lastDay = new Date(year, month + 1, 0);
    
    // Start from the Sunday of the first week
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    // End on Saturday of the last week
    const endDate = new Date(lastDay);
    endDate.setDate(endDate.getDate() + (6 - lastDay.getDay()));
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let current = new Date(startDate);
    while (current <= endDate) {
        const dateString = formatLocalDate(current);
        const holidayInfo = getHolidayInfo(dateString);
        const isCurrentMonth = current.getMonth() === month;
        
        days.push({
            key: dateString,
            dateString: dateString,
            dayNumber: current.getDate(),
            isCurrentMonth: isCurrentMonth,
            isToday: current.getTime() === today.getTime(),
            ...holidayInfo
        });
        
        current.setDate(current.getDate() + 1);
    }
    
    return days;
});

// Navigate month
const navigateMonth = async (step) => {
    const newDate = new Date(currentMonthDate.value);
    newDate.setMonth(newDate.getMonth() + step);
    currentMonthDate.value = newDate;
    
    // Update store date range to cover the month
    const year = newDate.getFullYear();
    const month = newDate.getMonth();
    const fromDate = formatLocalDate(new Date(year, month, 1));
    const toDate = formatLocalDate(new Date(year, month + 1, 0));
    
    store.setCalendarDateRange(fromDate, toDate);
    
    // Refetch semester calendar with new date range
    if (selectedSemesterId.value) {
        try {
            const calendarData = await store.getSemesterCalendar(selectedSemesterId.value, fromDate, toDate);
            semesterCalendar.value = calendarData;
        } catch (error) {
            console.error("Failed to reload semester calendar on month navigation:", error);
        }
    }
};

// Get all events for a specific date (month view) - only uses semester calendar meetings
const getEventsForDate = (dateString) => {
    return semesterCalendarMeetings.value.filter(e => e.meetingDate === dateString);
};

// Get period name for event
const getEventPeriodName = (event) => {
    const period = displayPeriods.value.find(p => p.id === event.periodId);
    return period?.name || period?.title || '';
};

const formatTimeForMonth = (timeValue) => {
    if (!timeValue) return "";
    const value = String(timeValue);
    const parts = value.split(":");
    if (parts.length < 2) return value;
    return `${parts[0]}:${parts[1]}`;
};

const getMonthEventTooltip = (event) => {
    const lines = [];
    lines.push(event.courseName || event.courseShortName || "");

    const periodName = getEventPeriodName(event);
    const startTime = formatTimeForMonth(event.startTime);
    const endTime = formatTimeForMonth(event.endTime);
    const periodLine = [periodName, startTime && endTime ? `${startTime} - ${endTime}` : ""]
        .filter(Boolean)
        .join(" | ");
    if (periodLine) lines.push(periodLine);

    if (event.instructorName) lines.push(`${t("sis.course.teacher")}: ${event.instructorName}`);
    if (event.hallName) lines.push(`${t("sis.course.room")}: ${event.hallName}`);
    if (event.sectionName) lines.push(`${t("sis.section.section")}: ${event.sectionName}`);

    return lines.filter(Boolean).join("\n");
};

// Handle day click in month view (opens dialog without period)
const onMonthDayClick = async (day) => {
    if (day.isHoliday || !day.isCurrentMonth) return;
    
    selectedMeetingDate.value = day.dateString;
    selectedPeriodId.value = null; // No period - user will select in dialog
    selectedEventId.value = null;
    selectedEventData.value = null;

    // Fetch available periods for the selected date
    if (selectedSectionId.value) {
        try {
            await store.getAvailablePeriods(selectedSectionId.value, day.dateString, day.dateString);
        } catch (error) {
            console.error("Failed to fetch available periods:", error);
        }
    }
    
    showScheduleDialog.value = true;
};

// ============ END MONTH VIEW LOGIC ============

// Custom Grid Interactions
const navigateWeek = async (step) => {
    if (!store.calendarFromDate) return;
    const currentStart = new Date(store.calendarFromDate);
    currentStart.setDate(currentStart.getDate() + (step * 7));
    
    const newEnd = new Date(currentStart);
    newEnd.setDate(currentStart.getDate() + 6);
    
    const fromDate = formatLocalDate(currentStart);
    const toDate = formatLocalDate(newEnd);
    
    store.setCalendarDateRange(fromDate, toDate);
    
    // Refetch semester calendar with new date range
    if (selectedSemesterId.value) {
        try {
            const calendarData = await store.getSemesterCalendar(selectedSemesterId.value, fromDate, toDate);
            semesterCalendar.value = calendarData;
        } catch (error) {
            console.error("Failed to reload semester calendar on month navigation:", error);
        }
    }
};

const weekTitle = computed(() => {
    if (!weekDays.value.length) return "";
    const first = weekDays.value[0];
    const last = weekDays.value[weekDays.value.length - 1];
    const year = new Date(store.calendarFromDate).getFullYear();
    return `${first.formattedDate} - ${last.formattedDate} ${year}`;
});

const onCustomCellClick = (date, period) => {
    // Block if holiday
    const holiday = getHolidayInfo(date);
    if (holiday?.isHoliday) {
        return;
    }

    selectedMeetingDate.value = date;
    selectedPeriodId.value = period.id;
    // Reset edit mode
    selectedEventId.value = null;
    selectedEventData.value = null;
    showScheduleDialog.value = true;
};

const onCustomEventClick = (event) => {
    onEditEvent(event);
};

const onEditEvent = (event) => {
    selectedMeetingDate.value = event.meetingDate.split("T")[0];
    selectedPeriodId.value = event.periodId;
    selectedEventId.value = event.id;
    selectedEventData.value = {
        eventType: event.eventType,
        courseId: event.courseId,
        courseInstructorId: event.courseInstructorId,
        hallId: event.hallId
    };
    showScheduleDialog.value = true;
};

const onDeleteEvent = (event) => {
    eventToDelete.value = event;
    showDeleteConfirm.value = true;
};

const confirmDelete = async () => {
    if (!eventToDelete.value) return;
    
    try {
        await store.deleteGroupSchedule(eventToDelete.value.id);
        
        // Refetch semester calendar to get updated meetings
        if (selectedSemesterId.value) {
            try {
                const today = new Date();
                let fromDate, toDate;
                
                if (currentView.value === "week") {
                    const startOfWeek = new Date(today);
                    const day = today.getDay();
                    const diff = today.getDate() - day;
                    startOfWeek.setDate(diff);
                    
                    const endOfWeek = new Date(startOfWeek);
                    endOfWeek.setDate(startOfWeek.getDate() + 6);
                    
                    fromDate = formatLocalDate(startOfWeek);
                    toDate = formatLocalDate(endOfWeek);
                } else {
                    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
                    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                    fromDate = formatLocalDate(startOfMonth);
                    toDate = formatLocalDate(endOfMonth);
                }
                
                const calendarData = await store.getSemesterCalendar(selectedSemesterId.value, fromDate, toDate);
                semesterCalendar.value = calendarData;
            } catch (error) {
                console.error("Failed to reload semester calendar after delete:", error);
            }
        }
        
        eventToDelete.value = null;
    } catch (error) {
        console.error("Delete failed", error);
        throw error; // Re-throw so DeleteDialog can handle it
    }
};

const selectedSectionName = computed(() => {
    const section = availableSections.value.find(s => s.id === selectedSectionId.value);
    return section?.name || "";
});

// Filter change handlers
const onAcademicYearChange = async () => {
    selectedAcademicLevelId.value = null;
    selectedSemesterId.value = null;
    selectedSectionId.value = null;
    scheduleLoaded.value = false;
    semesterCalendar.value = null;
    availableSections.value = [];
    
    if (selectedAcademicYearId.value) {
        // Fetch Calendar
        try {
             await academicYearStore.getAcademicCalendar(selectedAcademicYearId.value);
        } catch (e) {
            console.error("Failed to load academic calendar", e);
        }

        await Promise.all([
            store.getAcademicLevels(),
            store.getSemesters(selectedAcademicYearId.value),
        ]);
    }
};

const onAcademicLevelChange = async () => {
    selectedSemesterId.value = null;
    selectedSectionId.value = null;
    scheduleLoaded.value = false;
    semesterCalendar.value = null;
    availableSections.value = [];
    
    if (selectedAcademicLevelId.value && selectedAcademicYearId.value) {
        await store.getSemesters(selectedAcademicYearId.value, selectedAcademicLevelId.value);
    }
};

const onSemesterChange = async () => {
    scheduleLoaded.value = false;
    semesterCalendar.value = null;
    selectedSectionId.value = null; // Reset section when semester changes
    availableSections.value = []; // Clear sections
    
    if (selectedSemesterId.value) {
        try {
            // Get the selected semester to find academicLevelIterationId
            const selectedSemester = store.semesters.find(s => s.id === selectedSemesterId.value);
            
            if (selectedSemester?.academicLevelIterationId) {
                // Fetch sections using academicLevelStore
                loadingSections.value = true;
                try {
                    const sections = await academicLevelStore.getSections(selectedSemester.academicLevelIterationId);
                    availableSections.value = sections.map(section => ({
                        id: section.id,
                        name: section.name,
                    })).sort((a, b) => 
                        (a.name || "").localeCompare(b.name || "")
                    );
                } catch (error) {
                    console.error("Failed to load sections:", error);
                    availableSections.value = [];
                } finally {
                    loadingSections.value = false;
                }
            }
            
            // Calculate date range based on current view
            const today = new Date();
            let fromDate, toDate;
            
            if (currentView.value === "week") {
                const startOfWeek = new Date(today);
                const day = today.getDay(); // 0 is Sunday
                const diff = today.getDate() - day; // Adjust to Sunday
                startOfWeek.setDate(diff);
                
                const endOfWeek = new Date(startOfWeek);
                endOfWeek.setDate(startOfWeek.getDate() + 6);
                
                fromDate = formatLocalDate(startOfWeek);
                toDate = formatLocalDate(endOfWeek);
            } else {
                const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
                const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                fromDate = formatLocalDate(startOfMonth);
                toDate = formatLocalDate(endOfMonth);
            }
            
            store.setCalendarDateRange(fromDate, toDate);
            const calendarData = await store.getSemesterCalendar(selectedSemesterId.value, fromDate, toDate);
            semesterCalendar.value = calendarData;
            
            // Auto-select first section if available
            if (availableSections.value.length > 0 && !selectedSectionId.value) {
                selectedSectionId.value = availableSections.value[0].id;
            }
            
            scheduleLoaded.value = true;
        } catch (error) {
            console.error("Failed to load semester calendar:", error);
            semesterCalendar.value = null;
            scheduleLoaded.value = false;
        }
    } else {
        scheduleLoaded.value = false;
    }
};

// Section change handler - no action needed, filtering happens automatically via computed property

// VueCal Event Handlers (Month View)
const onEventClick = (event) => {
    console.log("Event clicked:", event);
};

const onCellClick = (cell) => {
   // Implementation left as is
};

const onViewChange = async (view) => {
    if (!scheduleLoaded.value) return;
    
    const startDate = new Date(view.startDate);
    const endDate = new Date(view.endDate);
    
    const fromDate = startDate.toISOString().split("T")[0];
    const toDate = endDate.toISOString().split("T")[0];
    
    store.setCalendarDateRange(fromDate, toDate);
    
    // Refetch semester calendar with new date range
    if (selectedSemesterId.value) {
        try {
            const calendarData = await store.getSemesterCalendar(selectedSemesterId.value, fromDate, toDate);
            semesterCalendar.value = calendarData;
        } catch (error) {
            console.error("Failed to reload semester calendar on month navigation:", error);
        }
    }
};

const onScheduleSaved = async () => {
    // Refetch semester calendar to get updated meetings
    if (selectedSemesterId.value) {
        try {
            const today = new Date();
            let fromDate, toDate;
            
            if (currentView.value === "week") {
                const startOfWeek = new Date(today);
                const day = today.getDay();
                const diff = today.getDate() - day;
                startOfWeek.setDate(diff);
                
                const endOfWeek = new Date(startOfWeek);
                endOfWeek.setDate(startOfWeek.getDate() + 6);
                
                fromDate = formatLocalDate(startOfWeek);
                toDate = formatLocalDate(endOfWeek);
            } else {
                const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
                const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                fromDate = formatLocalDate(startOfMonth);
                toDate = formatLocalDate(endOfMonth);
            }
            
            const calendarData = await store.getSemesterCalendar(selectedSemesterId.value, fromDate, toDate);
            semesterCalendar.value = calendarData;
        } catch (error) {
            console.error("Failed to reload semester calendar after save:", error);
        }
    }
};

// Initialize
onMounted(async () => {
    loadingAcademicYears.value = true;
    try {
        await Promise.all([
            store.getAcademicYears(),
            store.getAcademicLevels(),
        ]);
        
        // Try to load initial calendar if year is pre-selected (unlikely but safe)
        if (selectedAcademicYearId.value) {
            await academicYearStore.getAcademicCalendar(selectedAcademicYearId.value);
        }
    } finally {
        loadingAcademicYears.value = false;
    }
});

// Watch currentView to reload data
watch(currentView, async (newView) => {
    // If semester is selected, refetch calendar with new date range
    if (selectedSemesterId.value) {
        try {
            const today = new Date();
            let fromDate, toDate;
            
            if (newView === "week") {
                const startOfWeek = new Date(today);
                const day = today.getDay(); // 0 is Sunday
                const diff = today.getDate() - day; // Adjust to Sunday
                startOfWeek.setDate(diff);
                
                const endOfWeek = new Date(startOfWeek);
                endOfWeek.setDate(startOfWeek.getDate() + 6);
                
                fromDate = formatLocalDate(startOfWeek);
                toDate = formatLocalDate(endOfWeek);
            } else {
                const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
                const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                fromDate = formatLocalDate(startOfMonth);
                toDate = formatLocalDate(endOfMonth);
            }
            
            store.setCalendarDateRange(fromDate, toDate);
            const calendarData = await store.getSemesterCalendar(selectedSemesterId.value, fromDate, toDate);
            semesterCalendar.value = calendarData;
        } catch (error) {
            console.error("Failed to reload semester calendar on view change:", error);
        }
    }
});

onUnmounted(() => {
    store.resetState();
});
</script>

<style>
.vuecal {
    height: 100%;
    width: 100%;
}

.vuecal__event {
    border-radius: 6px;
    overflow: hidden;
}

.vuecal__event.course {
    background-color: #3b82f6;
    border: 1px solid #2563eb;
}

.vuecal__event.exam {
    background-color: #ef4444;
    border: 1px solid #dc2626;
}

.vuecal__cell-content {
    cursor: pointer;
}

.vuecal__cell-content:hover {
    background-color: rgba(var(--primary-500), 0.1);
}
</style>
