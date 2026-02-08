<template>
    <div class="flex flex-col gap-4 py-4 px-4 w-full h-full overflow-hidden">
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