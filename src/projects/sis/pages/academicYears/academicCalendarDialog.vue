<template>
    <Dialog
        v-model:visible="visible"
        :title="t('sis.academicCalendar.configureCalendar')"
        :subtitle="t('sis.academicCalendar.configureCalendarSubtitle')"
        icon="CalendarCog"
    
    >
        <div v-if="loading" class="flex items-center justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
        
        <!-- No Calendar Exists State -->
        <div v-else-if="!academicCalendar" class="flex flex-col gap-6 items-center py-8">
            <div class="flex flex-col gap-4 items-center text-center">
                <CalendarX class="w-16 h-16 text-surface-400" />
                <h3 class="text-lg font-semibold text-surface-700 dark:text-surface-300">
                    {{ t("sis.academicCalendar.noCalendarExists") }}
                </h3>
                <p class="text-sm text-surface-500 dark:text-surface-400 max-w-sm">
                    {{ t("sis.academicCalendar.noCalendarDescription") }}
                </p>
            </div>
            <Button @click="createCalendar" :loading="creatingCalendar" class="gap-2">
                <CalendarPlus class="w-4 h-4" />
                {{ t("sis.academicCalendar.createCalendar") }}
            </Button>
        </div>

        <!-- Calendar Exists - Show Details -->
        <div v-else class="flex flex-col gap-6">
            <!-- Recurring Holidays Section -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-semibold text-surface-700 dark:text-surface-300">
                    {{ t("sis.academicCalendar.recurringHolidays") }}
                </label>
                <MultiSelect
                    v-model="selectedRecurringDays"
                    :options="dayOptions"
                    optionLabel="label"
                    optionValue="value"
                    :placeholder="t('sis.academicCalendar.selectDaysPlaceholder')"
                    :disabled="savingRecurring"
                    class="w-full"
                    display="chip"
                />
            </div>

            <!-- Regular Holidays Section -->
            <div class="flex flex-col gap-3">
                <div class="flex items-center justify-between">
                    <h4 class="text-sm font-semibold text-surface-700 dark:text-surface-300">
                        {{ t("sis.academicCalendar.holidays") }}
                    </h4>
                    <Button size="small" @click="openAddHoliday">
                        <Plus class="w-4 h-4" />
                        {{ t("add") }}
                    </Button>
                </div>
                <div class="bg-surface-50 dark:bg-surface-800 rounded-xl p-4 min-h-24">
                    <div v-if="regularHolidays.length === 0" class="flex items-center justify-center h-16 text-surface-500">
                        {{ t("sis.academicCalendar.noHolidays") }}
                    </div>
                    <div v-else class="flex flex-col gap-2">
                        <div
                            v-for="holiday in regularHolidays"
                            :key="holiday.id"
                            class="flex items-center justify-between p-3 bg-white dark:bg-surface-700 rounded-lg border border-surface-200 dark:border-surface-600 hover:border-surface-300 dark:hover:border-surface-500 transition-colors"
                        >
                            <div class="flex flex-col gap-0.5">
                                <span class="text-sm font-semibold text-surface-800 dark:text-surface-200">
                                    {{ holiday.notes || t("sis.academicCalendar.holiday") }}
                                </span>
                                <div class="flex items-center gap-1.5 text-xs text-surface-500 dark:text-surface-400">
                                    <Calendar class="w-3.5 h-3.5" />
                                    <span>{{ formatDate(holiday.academicDate) }}</span>
                                </div>
                            </div>
                            <deleteButton @click="deleteCalendarDetail(holiday.id)" />
                        </div>
                    </div>
                </div>
            </div>

            <div class="flex flex-row items-center justify-center gap-3 w-full pt-2">
                <Button 
                    @click="submitRecurringDays" 
                    :loading="savingRecurring"
                    :disabled="!hasRecurringChanges"
                    class="w-full max-w-40"
                >
                    {{ t("save") }}
                </Button>
                <SecondaryButton @click="visible = false" class="w-full max-w-40">
                    {{ t("close") }}
                </SecondaryButton>
            </div>
        </div>
    </Dialog>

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
                    :maxDate="new Date(academicCalendar?.endDate)"
                    :minDate="new Date(academicCalendar?.startDate)"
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
                <Button @click="submitHoliday" :disabled="!holidayForm.academicDate" class="w-full max-w-40">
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
import { useI18n } from "vue-i18n";
import { useAcademicYearStore } from "../../stores/academicYearStore";
import { formatDate } from "@/utilities/functions";
import { HolidayType } from "../../enums";


const props = defineProps({
    academicYear: {
        type: Object,
        default: null,
    },
});

const academicYearStore = useAcademicYearStore();
const { t, locale } = useI18n();
const visible = defineModel("visible");
const loading = ref(false);
const creatingCalendar = ref(false);
const savingRecurring = ref(false);

// Academic Calendar data
const academicCalendar = ref(null);

// Selected recurring days for multiselect
const selectedRecurringDays = ref([]);
const initialRecurringDays = ref([]);

const regularHolidays = computed(() => 
academicCalendar.value?.academicCalendarDetails.filter(h => h.holidayType == HolidayType.Holiday)
);

// Check if recurring days have changed
const hasRecurringChanges = computed(() => {
    if (selectedRecurringDays.value.length !== initialRecurringDays.value.length) return true;
    const sortedSelected = [...selectedRecurringDays.value].sort();
    const sortedInitial = [...initialRecurringDays.value].sort();
    return sortedSelected.some((day, index) => day !== sortedInitial[index]);
});

// Regular holiday dialog
const showHolidayDialog = ref(false);
const holidayForm = ref({
    academicDate: null,
    notes: "",
});

// Day options for recurring holidays (0 = Sunday, 6 = Saturday)
const dayOptions = computed(() => [
    { value: 0, label: t("sis.academicCalendar.sunday") },
    { value: 1, label: t("sis.academicCalendar.monday") },
    { value: 2, label: t("sis.academicCalendar.tuesday") },
    { value: 3, label: t("sis.academicCalendar.wednesday") },
    { value: 4, label: t("sis.academicCalendar.thursday") },
    { value: 5, label: t("sis.academicCalendar.friday") },
    { value: 6, label: t("sis.academicCalendar.saturday") },
]);

const loadCalendar = async () => {
    if (!props.academicYear) return;
    
    loading.value = true;
    try {
        // Get calendar for this academic year (includes details)
        academicCalendar.value = await academicYearStore.getAcademicCalendar(props.academicYear.id);
        
        // If calendar exists, initialize recurring days from the details
        if (academicCalendar.value?.id) {

            selectedRecurringDays.value = academicCalendar.value.recurringDays;
            initialRecurringDays.value = [...academicCalendar.value.recurringDays];
        } else {
            selectedRecurringDays.value = [];
            initialRecurringDays.value = [];
        }
    } catch (error) {
        console.error("Error loading calendar:", error);
        academicCalendar.value = null;
        selectedRecurringDays.value = [];
        initialRecurringDays.value = [];
    } finally {
        loading.value = false;
    }
};

const createCalendar = async () => {
    if (!props.academicYear) return;
    
    creatingCalendar.value = true;
    try {
        const response = await academicYearStore.createAcademicCalendar({
            title: props.academicYear.title,
            academicYearId: props.academicYear.id,
            universityId: 2,
        });
        academicCalendar.value = response.singleObject;
        selectedRecurringDays.value = [];
        initialRecurringDays.value = [];
    } catch (error) {
        console.error("Error creating calendar:", error);
    } finally {
        creatingCalendar.value = false;
    }
};

const submitRecurringDays = async () => {
    if (!academicCalendar.value?.id || !hasRecurringChanges.value) return;
    
    savingRecurring.value = true;
    try {
        // Send all selected days to the API
        await academicYearStore.createRecurringVacations({
            academicCalendarId: academicCalendar.value.id,
            daysOfWeek: selectedRecurringDays.value,
            notes: null,
        });
        // Reload calendar to get updated details
        academicCalendar.value = await academicYearStore.getAcademicCalendar(props.academicYear.id);
        // Update initial state after successful save
        initialRecurringDays.value = [...selectedRecurringDays.value];
    } catch (error) {
        console.error("Error updating recurring vacations:", error);
        // Revert selection on error
        selectedRecurringDays.value = [...initialRecurringDays.value];
    } finally {
        savingRecurring.value = false;
    }
};

const openAddHoliday = () => {
    holidayForm.value = { academicDate: null, notes: "" };
    showHolidayDialog.value = true;
};

const submitHoliday = async () => {
    if (!holidayForm.value.academicDate || !academicCalendar.value?.id) return;
    
    try {
        await academicYearStore.addCalendarDetail({
            academicCalendarId: academicCalendar.value.id,
            holidayType: HolidayType.Holiday,
            academicDate: formatDate(holidayForm.value.academicDate, "yyyy-MM-dd", "en"),
            notes: holidayForm.value.notes || null,
        });
        showHolidayDialog.value = false;
        // Reload calendar to get updated details
        academicCalendar.value = await academicYearStore.getAcademicCalendar(props.academicYear.id);
    } catch (error) {
        console.error("Error adding holiday:", error);
    }
};

const deleteCalendarDetail = async (id) => {
    try {
        await academicYearStore.deleteCalendarDetail(id);
        // Reload calendar to get updated details
        academicCalendar.value = await academicYearStore.getAcademicCalendar(props.academicYear.id);
    } catch (error) {
        console.error("Error deleting calendar detail:", error);
    }
};

watch(visible, (newVal) => {
    if (newVal && props.academicYear) {
        loadCalendar();
    }
});
</script>
