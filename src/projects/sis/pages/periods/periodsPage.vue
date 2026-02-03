<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <!-- Header with Search and Add Button -->
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end">
                <Button class="p-2! text-sm gap-2" @click="addDialogVisible = true" aria-label="Add Period">
                    <Clock class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("sis.period.addPeriod") }}
                    </span>
                </Button>
            </div>
        </div>

        <!-- Loading State -->
        <LoadingSection v-if="periodStore.loading" />

        <!-- Empty State -->
        <div v-else-if="periodsFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col gap-4 items-center">
                <Clock class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.period.noPeriods") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.period.noPeriodsDescription") }}
                </p>
            </div>
        </div>

        <!-- Schedule View -->
        <div v-else class="flex flex-col gap-4">
                
                <!-- Schedule Cards -->
                <div class="flex flex-col gap-4">
                    <div
                        v-for="(period, index) in periodStore.sortedPeriods"
                        :key="period.id"
                        class="group"
                    >
                        <div 
                            class="flex rounded-xl border shadow-sm hover:shadow-md transition-all overflow-hidden"
                            :class="getPeriodTypeCardClasses(period.periodType)"
                        >
                            <!-- Color Indicator -->
                            <div 
                                class="w-2 shrink-0"
                                :style="{ backgroundColor: getPeriodTypeColor(period.periodType) }"
                            ></div>
                            
                            <!-- Content -->
                            <div class="flex-1 flex items-center p-4 gap-6">
                                <!-- Time Column -->
                                <div class="flex flex-col items-start min-w-24">
                                    <span class="text-lg font-mono font-bold text-surface-800 dark:text-surface-100">
                                        {{ formatTime(period.startTime) }}
                                    </span>
                                    <span class="text-sm font-mono text-primary">
                                        {{ formatTime(period.endTime) }}
                                    </span>
                                </div>

                                <!-- Period Info -->
                                <div class="flex-1 flex flex-col gap-1">
                                    
                                        <h3 class="text-base font-semibold text-surface-800 dark:text-surface-100">
                                            {{ period.title }}
                                        </h3>
                                        
                                    <div class="flex items-center gap-2 flex-wrap">
                                    <!-- Period Type Badge - Prominent -->
                                    <span 
                                        class="inline-flex items-center gap-1.5 px-3 py-1 text-sm font-semibold rounded-lg shadow-sm"
                                        :class="getPeriodTypeBadgeClasses(period.periodType)"
                                    >
                                        <component 
                                            :is="period.periodType === PeriodType.Lecture ? 'BookOpen' : 'Users'" 
                                            class="w-4 h-4 shrink-0"
                                        />
                                        {{ period.periodType === PeriodType.Lecture ? t("sis.periodTypeOptions.lecture") : t("sis.periodTypeOptions.line") }}
                                    </span>
                                    <span class="text-surface-500 dark:text-surface-400">•</span>
                                    <p class="text-sm text-surface-500 dark:text-surface-400">
                                        {{ period.lengthMinutes }} {{ $t("sis.period.minutes") }}
                                    </p>
                                    <span class="text-surface-500 dark:text-surface-400">•</span>
                                    <!-- Attendance Badge -->
                                    <span 
                                            v-if="period.isAttendanceRequired"
                                            class="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
                                        >
                                            <CheckCircle class="w-3 h-3" />
                                            {{ $t("sis.period.attendanceRequired") }}
                                        </span>
                                        <span 
                                            v-else
                                            class="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-surface-100 text-surface-500 dark:bg-surface-700 dark:text-surface-400 border border-surface-200 dark:border-surface-600"
                                        >
                                            <XCircle class="w-3 h-3" />
                                            {{ $t("sis.period.attendanceNotRequired") }}
                                        </span>
                                    </div>
                                </div>

                                <!-- Actions -->
                                <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <EditButton @click="editPeriod(period)" />
                                    <DeleteButtonPrompt
                                        :itemType="$t('sis.period.period')"
                                        :itemName="period.title"
                                        :confirm="() => periodStore.deletePeriod(period.id)"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>


            <Paginator
                class="justify-self-end"
                :currentPage="page"
                :itemsPerPage="pageSize"
                :totalItems="periodStore.periods.length"
                @page-change="onPageChange"
            />
        </div>

        <!-- Add/Edit Dialog -->
        <AddPeriodDialog v-model:visible="addDialogVisible" v-model:editData="editedPeriod" />
    </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import AddPeriodDialog from "./addPeriod.vue";
import { usePeriodStore } from "@/projects/sis/stores/periodStore";
import { PeriodType } from "@/projects/sis/enums";

const { locale, t } = useI18n();
const periodStore = usePeriodStore();
const addDialogVisible = ref(false);

const editedPeriod = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

// Period type colors and styling
const getPeriodTypeColor = (periodType) => {
    if (periodType === PeriodType.Lecture) {
        return '#6366f1'; // indigo
    } else {
        return '#f59e0b'; // amber/orange
    }
};

const getPeriodTypeCardClasses = (periodType) => {
    if (periodType === PeriodType.Lecture) {
        return 'bg-white dark:bg-surface-800 border-indigo-200 dark:border-indigo-800/50';
    } else {
        return 'bg-white dark:bg-surface-800 border-amber-200 dark:border-amber-800/50';
    }
};

const getPeriodTypeBadgeClasses = (periodType) => {
    if (periodType === PeriodType.Lecture) {
        return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-700';
    } else {
        return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-300 dark:border-amber-700';
    }
};

const formatTime = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours);
    const isArabic = locale.value === 'ar';
    const ampm = h >= 12 ? (isArabic ? 'م' : 'PM') : (isArabic ? 'ص' : 'AM');
    const hour12 = h % 12 || 12;
    return `${String(hour12).padStart(2, '0')}:${minutes} ${ampm}`;
};

const periodsFiltered = computed(() => {
    return periodStore.sortedPeriods
        .filter((period) => {
            const searchLower = search.value.toLowerCase();
            return (
                period.title?.toLowerCase().includes(searchLower) ||
                period.startTime?.includes(searchLower) ||
                period.endTime?.includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editPeriod = (data) => {
    editedPeriod.value = data;
    addDialogVisible.value = true;
};

onMounted(() => {
    periodStore.getPeriods();
});

onUnmounted(() => {
    periodStore.$dispose();
});
</script>
