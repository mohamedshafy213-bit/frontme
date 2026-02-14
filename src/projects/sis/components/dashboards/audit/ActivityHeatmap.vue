<template>
    <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5 overflow-x-auto">
        <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.auditDashboard.charts.activityHeatmap") }}</h3>
        </div>
        
        <div class="flex gap-1 min-w-[800px]">
            <!-- Weeks as columns -->
            <div v-for="(week, weekIndex) in weeks" :key="weekIndex" class="flex flex-col gap-1">
                <!-- Days as rows -->
                <div 
                    v-for="(day, dayIndex) in week" 
                    :key="day.date"
                    class="w-3 h-3 rounded-sm cursor-pointer hover:ring-2 ring-surface-400 transition-all relative group"
                    :class="getColor(day.count)"
                >
                     <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-surface-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap z-10">
                        {{ day.date }}: {{ day.count }} activities
                    </div>
                </div>
            </div>
        </div>
        
        <div class="flex items-center gap-2 mt-4 text-xs text-surface-500">
            <span>Less</span>
            <div class="w-3 h-3 rounded-sm bg-surface-100 dark:bg-surface-800"></div>
            <div class="w-3 h-3 rounded-sm bg-green-200"></div>
            <div class="w-3 h-3 rounded-sm bg-green-400"></div>
            <div class="w-3 h-3 rounded-sm bg-green-600"></div>
            <div class="w-3 h-3 rounded-sm bg-green-800"></div>
            <span>More</span>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import { startOfYear, eachDayOfInterval, format, parseISO, getDay, subDays } from 'date-fns';

const props = defineProps({
    data: {
        type: Array,
        default: () => []
    }
});

const { t } = useI18n();

const getColor = (count) => {
    if (count === 0) return 'bg-surface-100 dark:bg-surface-800';
    if (count < 5) return 'bg-green-200';
    if (count < 10) return 'bg-green-400';
    if (count < 20) return 'bg-green-600';
    return 'bg-green-800';
};

const weeks = computed(() => {
    // Generate last 90 days grid or based on data
    const today = new Date();
    const startDate = subDays(today, 90); // approximate 3 months
    
    const days = eachDayOfInterval({ start: startDate, end: today });
    const dataMap = new Map(props.data.map(item => [item.date, item.activityCount]));
    
    const grid = [];
    let currentWeek = [];
    
    // Pad start to align with Sunday/Monday
    const startDay = getDay(startDate);
    for(let i=0; i<startDay; i++) {
         currentWeek.push({ date: 'empty-' + i, count: 0 }); // Placeholder
    }

    days.forEach(day => {
        const dateStr = format(day, 'yyyy-MM-dd');
        const count = dataMap.get(dateStr) || 0;
        
        currentWeek.push({ date: dateStr, count });
        
        if (currentWeek.length === 7) {
            grid.push(currentWeek);
            currentWeek = [];
        }
    });
    
    if (currentWeek.length > 0) {
        grid.push(currentWeek);
    }
    
    return grid; // Returns array of weeks (columns), but usually heatmap is weeks on X, days on Y.
    // GitHub style: Columns = weeks, Rows = days (Sun-Sat).
    // My grid construction above pushes rows of 7 days.
    // To display as GitHub (horizontal scroll), I need weeks as columns in the outer loop properly.
    // The CSS flex-col inside v-for week implies weeks are COLUMNS.
    // My logic above pushes `currentWeek` when it has 7 days.
    // So `grid` is an array of weeks.
    // `v-for="week in weeks"` renders a column for each week.
    // Inside, `v-for="day in week"` renders cells vertically.
    // This matches GitHub style.
});
</script>
