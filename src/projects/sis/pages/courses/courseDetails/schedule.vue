<template>
    <div  class="flex flex-col gap-4 w-full h-full overflow-hidden">
        <div class="flex items-center justify-center p-2 rounded-t-xl bg-surface-0 dark:bg-surface-900 border border-surface-200 dark:border-surface-700">
            <button
                @click="navigateWeek(-1)"
                class="flex items-center justify-center w-10 h-10 rounded-lg transition-colors hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-700 dark:text-surface-300"
            >
                <ChevronLeft class="w-5 h-5 rtl:rotate-180" />
            </button>

            <div class="text-lg font-semibold text-surface-800 dark:text-surface-200 dir-ltr mx-3">
                {{ weekTitle }}
            </div>

            <button
                @click="navigateWeek(1)"
                class="flex items-center justify-center w-10 h-10 rounded-lg transition-colors hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-700 dark:text-surface-300"
            >
                <ChevronRight class="w-5 h-5 rtl:rotate-180" />
            </button>
        </div>

        <div class="flex-1 overflow-auto bg-surface-0 dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 flex flex-col">
            <LoadingSection v-if="loading" />
            <div v-else class="overflow-auto flex-1">
                <table class="w-full text-sm border-collapse">
                    <thead>
                        <tr>
                            <th class="p-3 border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 min-w-32 sticky top-0 start-0 z-20"></th>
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
                        <tr v-for="period in periodRows" :key="period.id">
                            <td class="p-3 border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 font-semibold sticky start-0 z-10 w-32 border-e-2 border-e-primary-500/20 text-center align-middle">
                                <div class="flex flex-col items-center justify-center w-full h-full">
                                    <span class="font-bold text-primary-600 dark:text-primary-400 mb-1 text-center leading-tight">
                                        {{ period.title }}
                                    </span>
                                    <span class="text-xs text-surface-500 dark:text-surface-400 font-normal whitespace-nowrap" dir="ltr">
                                        {{ formatTime(period.startTime) }} - {{ formatTime(period.endTime) }}
                                    </span>
                                </div>
                            </td>

                            <td
                                v-for="day in weekDays"
                                :key="`${day.dateString}-${period.id}`"
                                class="p-1 border border-surface-200 dark:border-surface-700 transition-colors relative h-24 align-top"
                                :class="{
                                    'bg-red-50 dark:bg-red-900/10 cursor-not-allowed': getDayCloseInfo(day).isClosed || isUnavailablePeriod(getDayPeriod(day.dateString, period.id)),
                                    'hover:bg-surface-50 dark:hover:bg-surface-800': !getDayCloseInfo(day).isClosed,
                                }"
                                @click="onPeriodClick(day, getDayPeriod(day.dateString, period.id))"
                            >
                                <div v-if="getDayCloseInfo(day).isClosed" class="w-full h-full flex flex-col items-center justify-center gap-1 p-2 opacity-80 select-none" :title="getDayCloseInfo(day).name">
                                    <span class="bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold px-2 py-1 rounded-md text-center leading-tight">
                                        {{ getDayCloseInfo(day).name || $t("sis.academicCalendar.closed") }}
                                    </span>
                                </div>

                                <div
                                    v-else-if="isUnavailablePeriod(getDayPeriod(day.dateString, period.id))"
                                    class="w-full h-full flex flex-col items-center justify-center gap-1 p-2 opacity-80 select-none bg-red-50 dark:bg-red-900/10"
                                    :title="getDayPeriod(day.dateString, period.id)?.whyNotAvailable || ''"
                                >
                                    <span class="bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold px-2 py-1 rounded-md text-center leading-tight">
                                        {{ getDayPeriod(day.dateString, period.id)?.whyNotAvailable || $t("sis.academicCalendar.closed") }}
                                    </span>
                                </div>

                                <div
                                    v-else-if="isCourseEventPeriod(getDayPeriod(day.dateString, period.id))"
                                    class="group relative w-full h-full p-2 rounded-lg transition-all flex flex-col gap-1 text-white border-s-4 bg-primary-500 border-primary-700 hover:bg-primary-600 cursor-default overflow-hidden"
                                    :title="getDayPeriod(day.dateString, period.id).whyNotAvailable || ''"
                                >
                                    <span class="text-xs font-bold bg-white/20 px-1.5 py-0.5 rounded w-fit mb-0.5">
                                        {{ period.title }}
                                    </span>

                                    <div class="mt-auto flex flex-col gap-0.5 text-xs opacity-90 overflow-hidden">
                                        <span class="flex items-start gap-1 min-w-0">
                                            <Users class="w-3 h-3 shrink-0 mt-0.5" />
                                            <span class="font-semibold shrink-0">الفرقة:</span>
                                            <span class="min-w-0 break-words line-clamp-2 leading-tight">{{ getCourseCardSection(getDayPeriod(day.dateString, period.id)) }}</span>
                                        </span>

                                        <span class="flex items-start gap-1 min-w-0">
                                            <User class="w-3 h-3 shrink-0 mt-0.5" />
                                            <span class="font-semibold shrink-0">المحاضر:</span>
                                            <span 
                                                class="min-w-0 max-w-20 truncate leading-tight" 
                                                v-tooltip.top="getCourseCardInstructor(getDayPeriod(day.dateString, period.id))"
                                            >
                                                {{ getCourseCardInstructor(getDayPeriod(day.dateString, period.id)) }}
                                            </span>
                                        </span>

                                        <span class="flex items-start gap-1 min-w-0">
                                            <MapPin class="w-3 h-3 shrink-0 mt-0.5" />
                                            <span class="font-semibold shrink-0">القاعة:</span>
                                            <span class="min-w-0 break-words line-clamp-2 leading-tight">{{ getCourseCardHall(getDayPeriod(day.dateString, period.id)) }}</span>
                                        </span>
                                    </div>

                                    <div
                                        v-if="getMeetingId(getDayPeriod(day.dateString, period.id))"
                                        class="absolute top-1 end-1 flex gap-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto"
                                    >
                                        <button
                                            @click.stop="onEditMeeting(day, getDayPeriod(day.dateString, period.id))"
                                            class="p-1 bg-white/20 hover:bg-white/40 rounded text-white transition-colors"
                                            :title="$t('sis.edit')"
                                        >
                                            <Pencil class="w-3 h-3" />
                                        </button>
                                        <button
                                            @click.stop="onDeleteMeeting(getDayPeriod(day.dateString, period.id))"
                                            class="p-1 bg-white/20 hover:bg-red-600/80 rounded text-white transition-colors"
                                            :title="$t('sis.delete')"
                                        >
                                            <Trash class="w-3 h-3" />
                                        </button>
                                    </div>
                                </div>

                                <div v-else-if="getDayPeriod(day.dateString, period.id)?.isAvailable" class="w-full h-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                    <Plus class="w-8 h-8 text-surface-500 dark:text-surface-400" />
                                </div>
                            </td>
                        </tr>

                        <tr v-if="periodRows.length === 0">
                            <td :colspan="8" class="p-8 text-center text-surface-500">
                                {{ $t("noData") }}
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <AddMeetingDialog
            v-model:visible="meetingDialog.visible"
            :mode="meetingDialog.mode"
            :meeting-id="meetingDialog.meetingId"
            :period-id="meetingDialog.periodId"
            :day-of-week="meetingDialog.dayOfWeek"
            :event-date="meetingDialog.eventDate"
            :initial-teacher-id="meetingDialog.teacherId"
            :initial-hall-id="meetingDialog.hallId"
            :initial-teacher-name="meetingDialog.teacherName"
            :initial-hall-name="meetingDialog.hallName"
        />

        <Dialog
            v-model:visible="deleteDialog.visible"
            :title="$t('sis.delete')"
            icon="Trash"
            :style="{ width: '25rem' }"
        >
            <div class="flex flex-col gap-4 pt-4">
                <span class="text-surface-700 dark:text-surface-300 block">
                    {{ currentLocale === 'ar' ? 'هل أنت متأكد من حذف هذه المحاضرة؟' : 'Are you sure you want to delete this meeting?' }}
                </span>

                <div class="flex justify-end gap-2 mt-4">
                    <SecondaryButton @click="deleteDialog.visible = false" :disabled="deleteDialog.loading">
                        {{ $t("cancel") }}
                    </SecondaryButton>
                    <Button @click="confirmDeleteMeeting" severity="danger" :loading="deleteDialog.loading">
                        {{ $t("delete") }}
                    </Button>
                </div>
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { computed } from "vue";
import { getCurrentLocale } from "@/i18n";
import AddMeetingDialog from "./AddMeetingDialog.vue";
import { useCourseStore } from "../../../stores/courseStore";

const courseStore = useCourseStore();
const route = useRoute();
const { t } = useI18n();
const currentLocale = computed(() => getCurrentLocale());

// Computed properties
const selectedSection = computed(() => courseStore.selectedCourseSemesterSection?.id || null);
const selectedSectionName = computed(() => courseStore.selectedCourseSemesterSection?.sectionName || "-");


// State
const loading = ref(false);
const availablePeriods = ref([]);
const getStartOfWeek = (date = new Date()) => {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - start.getDay());
    return start;
};
const currentWeekStart = ref(getStartOfWeek());

const meetingDialog = ref({
    visible: false,
    mode: "create",
    meetingId: null,
    periodId: null,
    dayOfWeek: null,
    eventDate: null,
    teacherId: null,
    hallId: null,
    teacherName: "",
    hallName: "",
});

const deleteDialog = ref({
    visible: false,
    meetingId: null,
    loading: false,
});

// Helper functions
const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const formatTime = (timeValue) => {
    if (!timeValue) return "";
    const parts = String(timeValue).split(":");
    return parts.length >= 2 ? `${parts[0]}:${parts[1]}` : timeValue;
};

const getMeetingId = (period) => {
    const id = period?.meetingId ?? period?.MeetingId ?? period?.courseSectionMeetingId ?? period?.CourseSectionMeetingId;
    return id ? Number(id) : null;
};

const pickValue = (...values) => {
    for (const value of values) {
        if (value != null && String(value).trim()) return String(value).trim();
    }
    return "-";
};

// Computed properties
const weekDays = computed(() => {
    const days = [];
    const start = new Date(currentWeekStart.value);
    const locale = currentLocale.value === "ar" ? "ar-EG" : "en-US";

    for (let i = 0; i < 7; i++) {
        const date = new Date(start);
        date.setDate(start.getDate() + i);
        days.push({
            date,
            dayOfWeek: date.getDay(),
            dateString: formatDate(date),
            dayName: date.toLocaleDateString(locale, { weekday: "long" }),
            formattedDate: date.toLocaleDateString(locale, { day: "numeric", month: "short" }),
        });
    }
    return days;
});

const weekTitle = computed(() => {
    if (!weekDays.value.length) return "";
    const { formattedDate: first } = weekDays.value[0];
    const { formattedDate: last, date } = weekDays.value[6];
    return `${first} - ${last} ${date.getFullYear()}`;
});

const availablePeriodsMap = computed(() => {
    const map = {};
    for (const dayData of availablePeriods.value || []) {
        map[dayData.date] = dayData;
    }
    return map;
});

const periodRows = computed(() => availablePeriods.value[0]?.periods || []);

// Period state checks
const isUnavailablePeriod = (period) => {
    return period && !period.isAvailable && !period.reservedWithCourseSemsterSection;
};

const isCourseEventPeriod = (period) => {
    if (!period) return false;
    return !!(
        getMeetingId(period) ||
        period.reservedWithCourseSemsterSection ||
        period.courseName ||
        period.sectionName ||
        period.instructorName ||
        period.teacherName ||
        period.hallName ||
        period.roomName
    );
};

// Data getters
const getDayData = (dateString) => availablePeriodsMap.value[dateString] || null;

const getDayCloseInfo = (day) => {
    const dayData = getDayData(day.dateString);
    return dayData?.isHoliday
        ? { isClosed: true, name: dayData.holidayNotes || t("sis.academicCalendar.closed") }
        : { isClosed: false, name: null };
};

const getDayPeriod = (dateString, periodId) => {
    return getDayData(dateString)?.periods?.find((p) => p.id === periodId) || null;
};

const getCourseCardSection = (period) => pickValue(period?.sectionName, selectedSectionName.value);
const getCourseCardInstructor = (period) => pickValue(period?.instructorName, period?.teacherName, period?.instructorFullName);
const getCourseCardHall = (period) => pickValue(period?.hallName, period?.roomName, period?.hallTitle, period?.roomTitle);

// Event handlers
const openMeetingDialog = (mode, day, period = null) => {
    meetingDialog.value = {
        visible: true,
        mode,
        meetingId: period ? getMeetingId(period) : null,
        periodId: period?.id || null,
        dayOfWeek: day.dayOfWeek,
        eventDate: new Date(day.date),
        teacherId: period ? Number(period.courseInstructorId ?? period.CourseInstructorId) || null : null,
        hallId: period ? Number(period.hallId ?? period.HallId) || null : null,
        teacherName: period ? (period.instructorName ?? period.InstructorName ?? "") : "",
        hallName: period ? (period.hallName ?? period.HallName ?? "") : "",
    };
};

const onPeriodClick = (day, period) => {
    if (!period?.isAvailable || getDayCloseInfo(day).isClosed) return;
    openMeetingDialog("create", day, period);
};

const onEditMeeting = (day, period) => {
    if (!getMeetingId(period)) return;
    openMeetingDialog("edit", day, period);
};

const onDeleteMeeting = (period) => {
    const meetingId = getMeetingId(period);
    if (!meetingId) return;
    deleteDialog.value = { visible: true, meetingId, loading: false };
};

const confirmDeleteMeeting = async () => {
    if (!deleteDialog.value.meetingId) return;

    deleteDialog.value.loading = true;
    try {
        await apiDelete(`/sis_api/CourseSectionMeeting/${deleteDialog.value.meetingId}`, {}, true);
        deleteDialog.value = { visible: false, meetingId: null, loading: false };
        await fetchAvailablePeriods();
    } catch (error) {
        console.error("Error deleting meeting:", error);
    } finally {
        deleteDialog.value.loading = false;
    }
};

// API calls
const fetchAvailablePeriods = async () => {
    if (!selectedSection.value) return;

    loading.value = true;
    availablePeriods.value = []; // Clear old data immediately to prevent showing stale data
    try {
        const startDate = new Date(currentWeekStart.value);
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 6);

        const periods = await courseStore.getAvailablePeriods(2, selectedSection.value, formatDate(startDate), formatDate(endDate));
        availablePeriods.value = periods || [];
    } catch (error) {
        console.error("Error fetching available periods:", error);
        availablePeriods.value = [];
    } finally {
        loading.value = false;
    }
};

const navigateWeek = async (step) => {
    const next = new Date(currentWeekStart.value);
    next.setDate(next.getDate() + step * 7);
    currentWeekStart.value = next;
    await fetchAvailablePeriods();
};

// Lifecycle
onMounted(() => fetchAvailablePeriods());

watch([selectedSection, () => meetingDialog.value.visible], () => {
    if (selectedSection.value) fetchAvailablePeriods();
});
</script>
