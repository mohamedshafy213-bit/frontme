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
        <div class="flex flex-col gap-4 w-full h-full">

        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAcademicYearStore } from '../../../stores/academicYearStore'
import { formatDate } from '@/utilities/functions'

const academicYearStore = useAcademicYearStore()
const currentSection = ref('section 1')
// Use store values
const currentAcademicYear = computed(() => academicYearStore.currentAcademicYear)

const loadAcademicCalendar = async () => {
    try {
        // Get current academic year (saved to store)
        await academicYearStore.getCurrentAcademicYear(2)
        
    } catch (error) {
        console.error("Error loading academic calendar:", error)
    }
}

onMounted(() => {
    loadAcademicCalendar()
})

</script>

<style >


</style>