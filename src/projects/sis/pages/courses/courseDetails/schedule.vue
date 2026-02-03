<template>
    <div class="flex flex-col gap-4 py-4 px-4 w-full h-full overflow-hidden">
        <div class="flex items-center justify-between bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 p-4">
            <div class="flex items-center justify-between w-full gap-4">
                <div v-if="currentAcademicYear" class="flex items-center gap-2 text">
                    <Calendar class="w-4 h-4 text-surface-600 dark:text-surface-400" />
                    <span class="text-surface-600 dark:text-surface-400">
                        {{ $t("sis.academicYear.academicYear") }}:
                    </span>
                    <span class="font-semibold text-surface-800 dark:text-surface-200">
                        {{ currentAcademicYear.title || "-" }}
                    </span>
                    <span class="text-surface-600 dark:text-surface-400">
                        {{ $t("from") }}
                    </span>
                    <span class="font-semibold text-surface-800 dark:text-surface-200">
                        {{ formatDate(currentAcademicYear.startDate) || "-" }}
                    </span>
                    <span class="text-surface-600 dark:text-surface-400">
                        {{ $t("to") }}
                    </span>
                    <span class="font-semibold text-surface-800 dark:text-surface-200">
                        {{ formatDate(currentAcademicYear.endDate) || "-" }}
                    </span>
                </div>
                                    <!-- View Switcher Buttons -->
                <div class="flex items-center justify-center gap-2">
                        <button
                            v-for="section in ['section 1', 'section 2']"
                            :key="section"
                            @click="currentSection = section"
                            class="px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                            :class="
                                currentSection === section
                                    ? 'bg-primary-500/10 dark:bg-primary-500/20 text-primary-600 dark:text-primary-400'
                                    : 'hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-700 dark:text-surface-300'
                            "
                        >
                            {{ section }}
                        </button>
                    </div>  
            </div>
        </div>
        <vue-cal 
            ref="calendarRef"
            :views="['week']" 
            start-week-on-sunday 
            :special-hours="specialHours"  
            :time-from="7 * 60" 
            :time-to="19 * 60" 
            view="week"
            :events="events" 
            :disable-days="disabledDays"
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
            <template #event.week="{ event }">
    <pre>{{ event }}</pre>
  </template>
        </vue-cal>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAcademicYearStore } from '../../../stores/academicYearStore'
import { formatDate } from '@/utilities/functions'
import { HolidayType } from '../../../enums'

const academicYearStore = useAcademicYearStore()
const { t } = useI18n()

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
const currentSection = ref('section 1')
const calendarRef = ref(null)
const currentViewState = ref(null)

// Lecture times (4 lectures per day)
const lectureTimes = [
    { start: 8, end: 9.5, title: 'Lecture 1' },   // 8:00 - 9:30
    { start: 10, end: 11.5, title: 'Lecture 2' },  // 10:00 - 11:30
    { start: 12, end: 13.5, title: 'Lecture 3' }, // 12:00 - 13:30
    { start: 14, end: 15.5, title: 'Lecture 4' },  // 14:00 - 15:30
]

// Function to generate lecture events for visible days (week view only)
const generateLectureEvents = (view) => {
    if (!view) return []
    
    const lectureEvents = []
    let startDate, endDate
    
    // Get visible date range for week view
    if (view.startDate && view.endDate) {
        startDate = new Date(view.startDate)
        endDate = new Date(view.endDate)
    } else if (view.start && view.end) {
        startDate = new Date(view.start)
        endDate = new Date(view.end)
    } else {
        // Fallback: calculate current week (Sunday to Saturday)
        const today = new Date()
        const day = today.getDay()
        startDate = new Date(today)
        startDate.setDate(today.getDate() - day)
        endDate = new Date(startDate)
        endDate.setDate(startDate.getDate() + 6)
    }
    
    // Generate events for each day in the visible range
    const currentDate = new Date(startDate)
    // Reset time to start of day for comparison
    currentDate.setHours(0, 0, 0, 0)
    endDate.setHours(23, 59, 59, 999)
    
    while (currentDate <= endDate) {
        // Skip disabled days
        const dayOfWeek = currentDate.getDay()
        if (disabledDays.includes(dayOfWeek)) {
            currentDate.setDate(currentDate.getDate() + 1)
            continue
        }
        
        // Skip recurring closed days
        const recurringDays = academicYearStore.academicCalendar?.recurringDays || []
        if (recurringDays.includes(dayOfWeek)) {
            currentDate.setDate(currentDate.getDate() + 1)
            continue
        }
        
        // Check if this day is a holiday (closed)
        const dateStr = formatDate(currentDate, 'yyyy-MM-dd', 'en')
        const isHoliday = academicYearStore.academicCalendar?.academicCalendarDetails?.some(
            detail => {
                if (detail.holidayType === HolidayType.Holiday && detail.academicDate) {
                    const holidayDate = formatDate(detail.academicDate, 'yyyy-MM-dd', 'en')
                    return holidayDate === dateStr
                }
                return false
            }
        )
        
        // Only add lectures if not a holiday
        if (!isHoliday) {
            // Create 4 lecture events for this day
            lectureTimes.forEach((lecture) => {
                const start = new Date(currentDate)
                const startHour = Math.floor(lecture.start)
                const startMinute = (lecture.start % 1) * 60
                start.setHours(startHour, startMinute, 0, 0)
                
                const end = new Date(currentDate)
                const endHour = Math.floor(lecture.end)
                const endMinute = (lecture.end % 1) * 60
                end.setHours(endHour, endMinute, 0, 0)
                
                lectureEvents.push({
                    start: start,
                    end: end,
                    title: lecture.title,
                    type: 'openLecture',
                    section: null,
                    content: lecture.title
                })
            })
        }
        
        // Move to next day
        currentDate.setDate(currentDate.getDate() + 1)
    }
    
    return lectureEvents
}

// Handle view change to update visible days
const onViewChange = (view) => {
    currentViewState.value = view
}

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
                label: '<strong>Closed</strong>'
            }
        }
    })
    return hours
})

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
    
    // Add lecture events for visible days
    if (currentViewState.value) {
        const lectureEvents = generateLectureEvents(currentViewState.value)
        calendarEvents.push(...lectureEvents)
    }
    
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
})

// Watch for section changes to update lecture titles
watch(currentSection, () => {
    // Events will automatically update due to computed property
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
    background-color: #6b7280;
    color: #fff;
    border: 1px solid #374151;
    border-radius: 4px;
    padding: 4px 8px;
    font-size: 0.875rem;
}
.vuecal__event.closedLecture {
    background-color: #ff000035;
    color: #ff0000;
    border: 1px solid #ff0000;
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