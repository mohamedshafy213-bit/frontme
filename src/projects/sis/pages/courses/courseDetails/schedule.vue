<template>
    <div  class="flex flex-col gap-4  w-full h-full overflow-hidden">
        <vue-cal 
            ref="calendarRef"
            :views="['week']" 
            start-week-on-sunday 
            :special-hours="specialHours"  
            :time-from="7 * 60" 
            :time-to="17 * 60" 
            view="week"
            :dark="isDarkMode"
            :locale="currentLocale"
            :time-cell-height="58"
            :events="events" 
            :disable-days="disabledDays"
            @event-click="onEventClick"
            @view-change="onViewChange"
        >
            <template #header="{ view, availableViews }">
                <div class="flex items-center justify-center w-full gap-4 p-1 rounded-t-xl bg-surface-0 dark:bg-surface-900 border border-surface-200 dark:border-surface-700">
                    <!-- Navigation and Title -->
                    <div class="flex items-center w-full justify-center gap-4 flex-1">
                        <!-- Previous Button -->
                        <button
                            @click="view.previous"
                            class="flex items-center justify-center w-10 h-10 rounded-lg transition-colors hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-700 dark:text-surface-300"
                        >
                            <ChevronLeft class="w-5 h-5 rtl:rotate-180" />
                        </button>

                        <!-- View Title -->
                        <div 
                            class="text-lg font-semibold text-surface-800 dark:text-surface-200"
                            v-html="view.title"
                        ></div>

                        <!-- Next Button -->
                        <button
                            @click="view.next"
                            class="flex items-center justify-center w-10 h-10 rounded-lg transition-colors hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-700 dark:text-surface-300"
                        >
                            <ChevronRight class="w-5 h-5 rtl:rotate-180" />
                        </button>
                    </div>
                </div>
            </template>
            <template #weekday-heading="{ label, id }">
                <span class="text-lg font-bold text-surface-800 dark:text-surface-200">
                    {{ label }}
                </span>
            </template>
            <template #event.week="{ event }">
                <div v-tooltip.top="event.whyNotAvailable" class="flex flex-col items-start w-full h-full">
                    <span class="text-lg font-bold text-surface-800 dark:text-surface-200">
                        {{ event.title }}
                    </span>
                    <span class="text-sm font-semibold text-surface-500 dark:text-surface-400 w-full">
                        {{ event._.startTimeFormatted24 }} - {{ event._.endTimeFormatted24 }}
                    </span>
                </div>
            </template>
        </vue-cal>

        <AddMeetingDialog
            v-model:visible="showMeetingDialog"
            :period-id="selectedPeriodId"
            :day-of-week="selectedDayOfWeek"
            :event-date="selectedEventDate"
        />
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAcademicYearStore } from '../../../stores/academicYearStore'
import { formatDate } from '@/utilities/functions'
import { HolidayType } from '../../../enums'
import { getCurrentLocale } from '@/i18n'
import AddMeetingDialog from './AddMeetingDialog.vue'
import { useCourseStore } from '../../../stores/courseStore'
const courseStore = useCourseStore()
const academicYearStore = useAcademicYearStore()
const { t } = useI18n()
const currentLocale = computed(() => getCurrentLocale())
const isDarkMode = computed(() => {
    return document.documentElement.classList.contains('dark');
});
// Day mapping: 0 = Sunday, 1 = Monday, ..., 6 = Saturday
const dayMap = {
    0: 'sun',
    1: 'mon',
    2: 'tue',
    3: 'wed',
    4: 'thu',
    5: 'fri',
    6: 'sat',
}
const calendarRef = ref(null)
const selectedSection = computed(() => courseStore.selectedCourseSemesterSection?.id || null)
const currentViewState = ref(null)
const availablePeriods = ref([])

const specialHours = computed(() => {
    const hours = {}
    const recurringDays = academicYearStore.academicCalendar?.recurringDays || []
    
    recurringDays.forEach(dayNumber => {
        const dayName = dayMap[dayNumber]
        if (dayName) {
            hours[dayName] = {
                from: 7 * 60,
                to: 20 * 60,
                class: 'closed',
                label: t('sis.academicCalendar.closed')
            }
        }
    })
    return hours
})
// Function to generate lecture events from available periods
const generateLectureEvents = () => {
    if (!availablePeriods.value || availablePeriods.value.length === 0) return []
    
    const lectureEvents = []
    
    // Iterate over each date in availablePeriods
    availablePeriods.value.forEach((dateData) => {
        const eventDate = new Date(dateData.date)
        const dayOfWeek = eventDate.getDay()
        
        // Skip disabled days
        if (disabledDays.includes(dayOfWeek)) {
            return
        }
        
        // Skip recurring closed days
        const recurringDays = academicYearStore.academicCalendar?.recurringDays || []
        if (recurringDays.includes(dayOfWeek)) {
            return
        }
        
        // Skip if it's a holiday (already handled by calendar events)
        if (dateData.isHoliday) {
            return
        }
        
        // Create events from periods for this date
        if (dateData.periods && dateData.periods.length > 0) {
            dateData.periods.forEach((period) => {
                // Parse startTime (format: "HH:MM:SS")
                const [startHour, startMinute] = period.startTime.split(':').map(Number)
                const start = new Date(eventDate)
                start.setHours(startHour, startMinute, 0, 0)
                
                // Parse endTime (format: "HH:MM:SS")
                const [endHour, endMinute] = period.endTime.split(':').map(Number)
                const end = new Date(eventDate)
                end.setHours(endHour, endMinute, 0, 0)
                
                // Determine event class based on availability
                const eventClass = period.isAvailable ? 'openLecture' : 'closedLecture'
                const eventType = period.isAvailable ? 'openLecture' : 'closedLecture'
                
                lectureEvents.push({
                    start: start,
                    end: end,
                    title: period.title,
                    type: eventType,
                    section: null,
                    content: period.title,
                    class: eventClass,
                    periodId: period.id,
                    dayOfWeek: dayOfWeek,
                    isAvailable: period.isAvailable,
                    whyNotAvailable: period.whyNotAvailable
                })
            })
        }
    })
    
    return lectureEvents
}

// Handle view change to update visible days
const onViewChange = (view) => {
    currentViewState.value = view
    // Refetch available periods when view changes
    fetchAvailablePeriods()
}


const disabledDays = []

// Computed events from academic calendar + lecture events
const events = computed(() => {
    const calendarEvents = []
    const calendar = academicYearStore.academicCalendar
    
    // Add holiday events
    if (calendar?.academicCalendarDetails) {
        calendar.academicCalendarDetails.forEach(detail => {
            // Add closed events for holidayType === 2 (Holiday)
            if (detail.holidayType === HolidayType.Holiday) {
                const eventDate = new Date(detail.academicDate)
                const startDate = new Date(eventDate)
                startDate.setHours(7, 0, 0, 0)
                const endDate = new Date(eventDate)
                endDate.setHours(18, 0, 0, 0)
                
                calendarEvents.push({
                    start: startDate,
                    end: endDate,
                    title: detail.notes || t('sis.academicCalendar.holiday'),
                    class: 'closed'
                })
            }
        })
    }
    
    // Add lecture events from available periods
    const lectureEvents = generateLectureEvents()
    calendarEvents.push(...lectureEvents)
    
    return calendarEvents
})

// Use store values
const currentAcademicYear = computed(() => academicYearStore.currentAcademicYear)

const loadAcademicCalendar = async () => {
    try {
        // Get current academic year (saved to store)
        await academicYearStore.getCurrentAcademicYear(2)
        
        // Get calendar for this academic year (saved to store)
        if (academicYearStore.currentAcademicYear?.id) {
            await academicYearStore.getAcademicCalendar(academicYearStore.currentAcademicYear.id)
        }
    } catch (error) {
        console.error("Error loading academic calendar:", error)
    }
}

const showMeetingDialog = ref(false)
const selectedPeriodId = ref(null)
const selectedDayOfWeek = ref(null)
const selectedEventDate = ref(null)

const onEventClick = (event) => {
    if(event.event.type === 'openLecture') {
        selectedPeriodId.value = event.event.periodId
        selectedDayOfWeek.value = event.event.dayOfWeek
        selectedEventDate.value = event.event.start
        showMeetingDialog.value = true
    }
}

// Fetch available periods
const fetchAvailablePeriods = async () => {
    if (!selectedSection.value || !currentViewState.value) return;
    
    try {
        const universityId = 2;
        let fromDate, toDate;
        
        // Get date range from current view
        if (currentViewState.value.startDate && currentViewState.value.endDate) {
            fromDate = formatDate(new Date(currentViewState.value.startDate), 'yyyy-MM-dd', 'en');
            toDate = formatDate(new Date(currentViewState.value.endDate), 'yyyy-MM-dd', 'en');
        } else if (currentViewState.value.start && currentViewState.value.end) {
            fromDate = formatDate(new Date(currentViewState.value.start), 'yyyy-MM-dd', 'en');
            toDate = formatDate(new Date(currentViewState.value.end), 'yyyy-MM-dd', 'en');
        } else {
            // Fallback to current week
            const today = new Date();
            const day = today.getDay();
            const startDate = new Date(today);
            startDate.setDate(today.getDate() - day);
            const endDate = new Date(startDate);
            endDate.setDate(startDate.getDate() + 6);
            fromDate = formatDate(startDate, 'yyyy-MM-dd', 'en');
            toDate = formatDate(endDate, 'yyyy-MM-dd', 'en');
        }
        
        const periods = await courseStore.getAvailablePeriods(
            universityId,
            selectedSection.value,
            fromDate,
            toDate
        );
        
        availablePeriods.value = periods;
    } catch (error) {
        console.error("Error fetching available periods:", error);
        availablePeriods.value = [];
    }
}

// Initialize view state when calendar is ready
onMounted(async () => {
    await loadAcademicCalendar()
    // Wait for calendar to be ready and get initial view
    await nextTick()
    if (calendarRef.value) {
        // Get initial view from calendar
        const calendar = calendarRef.value
        if (calendar.view) {
            currentViewState.value = calendar.view
        }
    }
    
    // Fetch available periods after calendar is ready
    await fetchAvailablePeriods()
})

// Watch for section changes to refetch available periods
watch([selectedSection, showMeetingDialog], async () => {
    if (selectedSection.value) {
        await fetchAvailablePeriods()
    }
})


</script>

<style >
.vuecal {
    height: 100%;
    width: 100%;
}

/* Calendar header styling */
.vuecal__header {
    padding: 0 !important;
    background: transparent !important;
    border: none !important;
}
.vuecal__event {color: #fff;border: 1px solid;}
.vuecal__event.leisure {background-color: #fd9c42d9;}
.vuecal__event.health {background-color: #57cea9cc;}
.vuecal__event.sport {background-color: #ff6666d9;}
.vuecal__event.lunch {
  background-color: repeating-linear-gradient(45deg, transparent 0 10px, #00000011 10px 20px);
  border: none;
}
.vuecal__event.closed {
    text-align: center;
    font-weight: bold;
    background: #ff000035;
    color: #ff0000;
}

.vuecal__event.openLecture {
    background-color: var(--p-card-background) ;
    border: none;
    border-inline-start: 6px solid var(--p-text-color);
    color: #29303b;
    border-radius: 4px;
    padding: 4px 8px;
    font-size: 0.875rem;
}
.vuecal__event.closedLecture {
    background-color: #ff000035;
    color: #ff0000;
    border: none;
    border-inline-start: 6px solid #c20000;
    border-radius: 4px;
    padding: 4px 8px;
    font-size: 0.875rem;
}
.vuecal__event.assignedLecture {
    background-color: #3b82f6;
    color: #fff;
    border: 1px solid #2563eb;
    border-radius: 4px;
    padding: 4px 8px;
    font-size: 0.875rem;
    font-weight: bold;
}
.vuecal__special-hours {
  text-align: center;
  &.closed {
    background: repeating-linear-gradient(
      45deg,
      transparent 0,
      transparent 16px,
      rgba(255, 100, 100, 0.3) 16px,
      rgba(255, 150, 150, 0.3) 32px,
      transparent 32px,
      transparent 4px
    );
    color: #ff5555;
    text-shadow: 0 1px 2px rgba(255, 255, 255, 0.9);
    font-weight: 600;
  }
}

/* Red background for cells with closed events */
.vuecal__cell:has(.vuecal__event.closed) {
    background-color: #ff000035 !important;
}

</style>