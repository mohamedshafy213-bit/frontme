<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-screen overflow-hidden">
        <!-- Header with Controls -->
        <div class="flex gap-2 items-center justify-between shrink-0">
            <SearchField v-model="search" />
            
            <!-- View Toggle and Navigation -->
            <div class="flex items-center gap-2">
                <!-- View Toggle Button -->
                <div class="flex items-center bg-surface-100 dark:bg-surface-800 rounded-lg p-1 border border-surface-200 dark:border-surface-700">
                    <Button
                        variant="text"
                        :class="[
                            'p-2! h-9 w-9 rounded-md transition-all',
                            currentView === 'month'
                                ? 'bg-white dark:bg-surface-600 shadow-sm text-primary-600 dark:text-primary-400'
                                : 'text-surface-500 hover:text-surface-700 dark:hover:text-surface-300',
                        ]"
                        @click="currentView = 'month'"
                        v-tooltip.top="$t('sis.calendar.monthView')"
                    >
                        <Calendar class="w-4 h-4" />
                    </Button>
                    <Button
                        variant="text"
                        :class="[
                            'p-2! h-9 w-9 rounded-md transition-all',
                            currentView === 'week'
                                ? 'bg-white dark:bg-surface-600 shadow-sm text-primary-600 dark:text-primary-400'
                                : 'text-surface-500 hover:text-surface-700 dark:hover:text-surface-300',
                        ]"
                        @click="currentView = 'week'"
                        v-tooltip.top="$t('sis.calendar.weekView')"
                    >
                        <LayoutGrid class="w-4 h-4" />
                    </Button>
                </div>

                <!-- Navigation Buttons -->
                <div class="flex items-center gap-2">
                    <Button
                        variant="text"
                        class="p-2! h-9 w-9 rounded-md hover:bg-surface-100 dark:hover:bg-surface-800"
                        @click="goPrevious"
                        v-tooltip.top="$t('sis.calendar.previous')"
                    >
                        <ChevronLeft class="w-4 h-4" />
                    </Button>
                    <Button
                        variant="text"
                        class="px-3! h-9 rounded-md hover:bg-surface-100 dark:hover:bg-surface-800"
                        @click="goToday"
                        v-tooltip.top="$t('sis.calendar.today')"
                    >
                        <span class="text-sm font-medium">{{ $t('sis.calendar.today') }}</span>
                    </Button>
                    <Button
                        variant="text"
                        class="p-2! h-9 w-9 rounded-md hover:bg-surface-100 dark:hover:bg-surface-800"
                        @click="goNext"
                        v-tooltip.top="$t('sis.calendar.next')"
                    >
                        <ChevronRight class="w-4 h-4" />
                    </Button>
                </div>
            </div>
        </div>

        <!-- Calendar View -->
        <div class="flex-1 min-h-0 h-full overflow-hidden">
            <CalendarView
                :key="`${currentView}-${currentDate.getTime()}`"
                :show-demo-events="false"
                :initial-date="currentDate"
                :initial-view="currentView"
                :show-controls="false"
                :show-event-button="true"
                :enable-drag-drop="true"
                height="100%"
                @event-created="handleEventCreated"
                @event-updated="handleEventUpdated"
                @event-deleted="handleEventDeleted"
            />
        </div>
    </div>
</template>

<script setup>
import { CalendarView } from '@kodeglot/vue-calendar'
import { addMonths, addWeeks } from 'date-fns'

const search = ref("")
const currentView = ref('month')
const currentDate = ref(new Date())

// Navigation functions
const goPrevious = () => {
    if (currentView.value === 'month') {
        currentDate.value = addMonths(currentDate.value, -1)
    } else {
        currentDate.value = addWeeks(currentDate.value, -1)
    }
}

const goNext = () => {
    if (currentView.value === 'month') {
        currentDate.value = addMonths(currentDate.value, 1)
    } else {
        currentDate.value = addWeeks(currentDate.value, 1)
    }
}

const goToday = () => {
    currentDate.value = new Date()
}

// Event handlers
const handleEventCreated = (event) => {
    console.log('Event created:', event)
}

const handleEventUpdated = (event) => {
    console.log('Event updated:', event)
}

const handleEventDeleted = (eventId) => {
    console.log('Event deleted:', eventId)
}
</script>

<style >
/* Make calendar fit the screen */
.vc-calendar .w-full {
    width: 100% !important;
    height: 100% !important;
}

/* For week/day view time slots on February 2nd */
:deep(.vc-calendar .vc-time-slot[data-date*="-02-02"]) {
    background-color: rgba(239, 68, 68, 0.15) !important;
}

/* Ensure the date number is visible on red background */
:deep(.vc-calendar [data-date*="-02-02"] .vc-day-number),
:deep(.vc-calendar [data-date*="-02-02"] .vc-date-number) {
    color: white !important;
    font-weight: 600;
}
</style>