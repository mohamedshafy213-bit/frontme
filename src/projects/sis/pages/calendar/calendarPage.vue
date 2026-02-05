<template>
    <div class="flex flex-col gap-4 py-4 px-4 w-full h-full overflow-hidden">
        <div class="flex items-center justify-between bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 p-4">
            <div class="flex items-center gap-4">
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
            </div>
            <div class="flex items-center gap-2">
                <button class="p-2 rounded-md hover:bg-surface-100 dark:hover:bg-surface-800">
                    <Icon name="lucide:chevron-left" class="w-4 h-4" />
                </button>
                <button class="p-2 rounded-md hover:bg-surface-100 dark:hover:bg-surface-800">
                    <Icon name="lucide:chevron-right" class="w-4 h-4" />
                </button>
            </div>
        </div>
        <vue-cal :views="['month', 'week']" 
        events-on-month-view 
        start-week-on-sunday 
        :special-hours="specialHours"  
        :time-from="7 * 60" 
        :time-to="19 * 60" 
        view="month"  
        :events="events" 
        @cell-dblclick="onCellDoubleClick"
        :disable-days="disabledDays">
        </vue-cal>
    </div>

    <!-- Add Holiday Dialog -->
    <Dialog
        v-model:visible="showHolidayDialog"
        :title="t('sis.academicCalendar.addHoliday')"
        icon="Calendar"
    >
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ t("sis.academicCalendar.holidayDate") }}
                </label>
                <DatePicker
                    v-model="holidayForm.academicDate"
                    :placeholder="t('sis.academicCalendar.selectDate')"
                    class="w-full"
                    :maxDate="academicYearStore.academicCalendar?.endDate ? new Date(academicYearStore.academicCalendar.endDate) : null"
                    :minDate="academicYearStore.academicCalendar?.startDate ? new Date(academicYearStore.academicCalendar.startDate) : null"
                />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ t("sis.academicCalendar.description") }}
                </label>
                <InputText
                    v-model="holidayForm.notes"
                    :placeholder="t('sis.academicCalendar.descriptionPlaceholder')"
                    class="w-full"
                />
            </div>
            <div class="flex flex-row items-center justify-center gap-3 w-full">
                <Button @click="submitHoliday"  class="w-full max-w-40">
                    {{ t("add") }}
                </Button>
                <SecondaryButton @click="showHolidayDialog = false" class="w-full max-w-40">
                    {{ t("cancel") }}
                </SecondaryButton>
            </div>
        </div>
    </Dialog>
</template>

<script setup>
import { computed } from 'vue'
import { useAcademicYearStore } from '../../stores/academicYearStore'
import { formatDate } from '@/utilities/functions'
import { HolidayType } from '../../enums'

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

// Computed events from academic calendar
const events = computed(() => {
    const calendarEvents = []
    const calendar = academicYearStore.academicCalendar
    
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
    
    return calendarEvents
})

// Use store values
const academicCalendar = computed(() => academicYearStore.academicCalendar)
const currentAcademicYear = computed(() => academicYearStore.currentAcademicYear)

// Holiday dialog
const showHolidayDialog = ref(false)
const holidayForm = ref({
    academicDate: null,
    notes: "",
})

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

const onCellDoubleClick = (cell) => {
    // Extract date from the cell (use cursor.date if available, otherwise use cell.start)
    const selectedDate = cell.cursor?.date ? new Date(cell.cursor.date) : new Date(cell.start)
    
    // Reset form and set the selected date
    holidayForm.value = {
        academicDate: selectedDate,
        notes: "",
    }
    
    // Load calendar if not already loaded
    if (!academicYearStore.academicCalendar && academicYearStore.currentAcademicYear?.id) {
        loadAcademicCalendar().then(() => {
            showHolidayDialog.value = true
        })
    } else {
        showHolidayDialog.value = true
    }
}

const submitHoliday = async () => {
    console.log(holidayForm.value)
    if (!holidayForm.value.academicDate) return
    
    try {
        await academicYearStore.addCalendarDetail({
            academicCalendarId: academicYearStore.academicCalendar?.id,
            holidayType: HolidayType.Holiday,
            academicDate: formatDate(holidayForm.value.academicDate, "yyyy-MM-dd", "en"),
            notes: holidayForm.value.notes || null,
        })
        showHolidayDialog.value = false
        
        // Reload calendar to get updated details
        if (academicYearStore.currentAcademicYear?.id) {
            await academicYearStore.getCurrentAcademicYear(2)
            await academicYearStore.getAcademicCalendar(academicYearStore.currentAcademicYear.id)
        }
    } catch (error) {
        console.error("Error adding holiday:", error)
    }
}

onMounted(() => {
    loadAcademicCalendar()
})

</script>

<style >
.vuecal {
    height: calc(100% - 56px);
    width: 100%;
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
.vuecal__special-hours {
  text-align: center;
  &.closed {
    background: #ff000021;
    color: #ff0000;
  }
}

/* Red background for cells with closed events */
.vuecal__cell:has(.vuecal__event.closed) {
    background-color: #ff000035 !important;
}

</style>