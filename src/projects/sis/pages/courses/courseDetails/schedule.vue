<template>
    <div class="flex flex-col gap-4 w-full h-full overflow-hidden">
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
            <div class="overflow-auto flex-1">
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
                                        {{ formatTimeValue(period.startTime) }} - {{ formatTimeValue(period.endTime) }}
                                    </span>
                                </div>
                            </td>

                            <td
                                v-for="day in weekDays"
                                :key="`${day.dateString}-${period.id}`"
                                class="p-1 border border-surface-200 dark:border-surface-700 transition-colors relative h-24 align-top"
                                :class="{
                                    'bg-red-50 dark:bg-red-900/10 cursor-not-allowed': getDayCloseInfo(day).isClosed,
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
                                            <span class="min-w-0 break-words line-clamp-2 leading-tight">{{ getCourseCardInstructor(getDayPeriod(day.dateString, period.id)) }}</span>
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
                                    <Plus class="w-6 h-6 text-surface-400 dark:text-surface-600" />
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
            v-model:visible="showMeetingDialog"
            :mode="meetingDialogMode"
            :meeting-id="selectedMeetingId"
            :period-id="selectedPeriodId"
            :day-of-week="selectedDayOfWeek"
            :event-date="selectedEventDate"
            :initial-teacher-id="selectedTeacherId"
            :initial-hall-id="selectedHallId"
            :initial-teacher-name="selectedTeacherName"
            :initial-hall-name="selectedHallName"
        />

        <Dialog
            v-model:visible="showDeleteConfirm"
            :title="$t('sis.delete')"
            icon="Trash"
            :style="{ width: '25rem' }"
        >
            <div class="flex flex-col gap-4 pt-4">
                <span class="text-surface-700 dark:text-surface-300 block">
                    {{ deleteMeetingConfirmText }}
                </span>

                <div class="flex justify-end gap-2 mt-4">
                    <SecondaryButton @click="closeDeleteConfirm" :disabled="deletingMeeting">
                        {{ $t("cancel") }}
                    </SecondaryButton>
                    <Button @click="confirmDeleteMeeting" severity="danger" :loading="deletingMeeting">
                        {{ $t("delete") }}
                    </Button>
                </div>
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { computed } from "vue";
import { useAcademicYearStore } from "../../../stores/academicYearStore";
import { getCurrentLocale } from "@/i18n";
import AddMeetingDialog from "./AddMeetingDialog.vue";
import { useCourseStore } from "../../../stores/courseStore";

const courseStore = useCourseStore();
const academicYearStore = useAcademicYearStore();
const { t } = useI18n();
const currentLocale = computed(() => getCurrentLocale());

const selectedSection = computed(() => courseStore.selectedCourseSemesterSection?.id || null);
const selectedSectionName = computed(() => courseStore.selectedCourseSemesterSection?.sectionName || "-");
const availablePeriods = ref([]);

const showMeetingDialog = ref(false);
const meetingDialogMode = ref("create");
const selectedMeetingId = ref(null);
const selectedPeriodId = ref(null);
const selectedDayOfWeek = ref(null);
const selectedEventDate = ref(null);
const selectedTeacherId = ref(null);
const selectedHallId = ref(null);
const selectedTeacherName = ref("");
const selectedHallName = ref("");
const showDeleteConfirm = ref(false);
const deletingMeeting = ref(false);
const meetingIdToDelete = ref(null);

const recurringOffDays = computed(() => academicYearStore.academicCalendar?.recurringDays || []);
const deleteMeetingConfirmText = computed(() =>
    currentLocale.value === "ar"
        ? "هل أنت متأكد من حذف هذه المحاضرة؟"
        : "Are you sure you want to delete this meeting?"
);

const parseLocalDate = (dateValue) => {
    if (!dateValue) return new Date();
    if (dateValue instanceof Date) {
        return new Date(dateValue.getFullYear(), dateValue.getMonth(), dateValue.getDate());
    }
    const value = String(dateValue);
    const dateOnly = value.split("T")[0];
    const parts = dateOnly.split("-").map(Number);
    if (parts.length === 3 && parts.every((part) => !Number.isNaN(part))) {
        return new Date(parts[0], parts[1] - 1, parts[2]);
    }
    const fallback = new Date(value);
    return new Date(fallback.getFullYear(), fallback.getMonth(), fallback.getDate());
};

const formatLocalDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const getStartOfWeek = (date) => {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - start.getDay());
    return start;
};

const currentWeekStart = ref(getStartOfWeek(new Date()));

const weekDays = computed(() => {
    const days = [];
    const start = new Date(currentWeekStart.value);

    for (let i = 0; i < 7; i++) {
        const date = new Date(start);
        date.setDate(start.getDate() + i);
        days.push({
            date,
            dayOfWeek: date.getDay(),
            dateString: formatLocalDate(date),
            dayName: date.toLocaleDateString(currentLocale.value === "ar" ? "ar-EG" : "en-US", { weekday: "long" }),
            formattedDate: date.toLocaleDateString(currentLocale.value === "ar" ? "ar-EG" : "en-US", { day: "numeric", month: "short" }),
        });
    }

    return days;
});

const weekTitle = computed(() => {
    if (!weekDays.value.length) return "";
    const first = weekDays.value[0];
    const last = weekDays.value[weekDays.value.length - 1];
    const year = first.date.getFullYear();
    return `${first.formattedDate} - ${last.formattedDate} ${year}`;
});

const availablePeriodsMap = computed(() => {
    const map = {};
    for (const dayData of availablePeriods.value || []) {
        const parsed = parseLocalDate(dayData.date);
        map[formatLocalDate(parsed)] = dayData;
    }
    return map;
});

const periodRows = computed(() => {
    const uniquePeriods = new Map();

    for (const dayData of availablePeriods.value || []) {
        for (const period of dayData.periods || []) {
            if (!uniquePeriods.has(period.id)) {
                uniquePeriods.set(period.id, period);
            }
        }
    }

    return [...uniquePeriods.values()].sort((a, b) => {
        if ((a.sortOrder || 0) !== (b.sortOrder || 0)) {
            return (a.sortOrder || 0) - (b.sortOrder || 0);
        }
        return String(a.startTime || "").localeCompare(String(b.startTime || ""));
    });
});

const getDayData = (dateString) => {
    return availablePeriodsMap.value[dateString] || null;
};

const getDayCloseInfo = (day) => {
    const dayData = getDayData(day.dateString);
    if (dayData?.isHoliday) {
        return {
            isClosed: true,
            name: dayData.holidayNotes || t("sis.academicCalendar.closed"),
        };
    }

    if (recurringOffDays.value.includes(day.dayOfWeek)) {
        return {
            isClosed: true,
            name: t("sis.academicCalendar.closed"),
        };
    }

    return { isClosed: false, name: null };
};

const getDayPeriod = (dateString, periodId) => {
    const dayData = getDayData(dateString);
    if (!dayData?.periods?.length) return null;
    return dayData.periods.find((period) => period.id === periodId) || null;
};

const toNumberOrNull = (value) => {
    if (value === null || value === undefined || value === "") return null;
    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
};

const getMeetingId = (period) => {
    return toNumberOrNull(
        period?.meetingId ??
            period?.MeetingId ??
            period?.courseSectionMeetingId ??
            period?.CourseSectionMeetingId
    );
};

const pickFirstValue = (...values) => {
    for (const value of values) {
        if (value === null || value === undefined) continue;
        const text = String(value).trim();
        if (text) return text;
    }
    return "-";
};

const includesAny = (value, terms) => {
    const text = String(value || "").toLowerCase();
    return terms.some((term) => text.includes(term));
};

const isCourseEventPeriod = (period) => {
    if (!period) return false;
    if (getMeetingId(period)) return true;
    if (period.isAvailable) return false;

    if (period.courseName || period.sectionName || period.instructorName || period.teacherName || period.hallName || period.roomName) {
        return true;
    }

    return includesAny(period.whyNotAvailable, [
        "section",
        "course section",
        "already has",
        "already exists",
        "القسم",
        "لهذا القسم",
    ]);
};

const getCourseCardSection = (period) => {
    return pickFirstValue(period?.sectionName, selectedSectionName.value);
};

const getCourseCardInstructor = (period) => {
    return pickFirstValue(period?.instructorName, period?.teacherName, period?.instructorFullName);
};

const getCourseCardHall = (period) => {
    return pickFirstValue(period?.hallName, period?.roomName, period?.hallTitle, period?.roomTitle);
};

const formatTimeValue = (timeValue) => {
    if (!timeValue) return "";
    const value = String(timeValue);
    const parts = value.split(":");
    if (parts.length < 2) return value;
    return `${parts[0]}:${parts[1]}`;
};

const onPeriodClick = (day, period) => {
    if (!period || !period.isAvailable) return;
    if (getDayCloseInfo(day).isClosed) return;

    meetingDialogMode.value = "create";
    selectedMeetingId.value = null;
    selectedPeriodId.value = period.id;
    selectedDayOfWeek.value = day.dayOfWeek;
    selectedEventDate.value = new Date(day.date);
    selectedTeacherId.value = null;
    selectedHallId.value = null;
    selectedTeacherName.value = "";
    selectedHallName.value = "";
    showMeetingDialog.value = true;
};

const onEditMeeting = (day, period) => {
    const meetingId = getMeetingId(period);
    if (!meetingId) return;

    meetingDialogMode.value = "edit";
    selectedMeetingId.value = meetingId;
    selectedPeriodId.value = period.id;
    selectedDayOfWeek.value = day.dayOfWeek;
    selectedEventDate.value = new Date(day.date);
    selectedTeacherId.value = toNumberOrNull(period.courseInstructorId ?? period.CourseInstructorId);
    selectedHallId.value = toNumberOrNull(period.hallId ?? period.HallId);
    selectedTeacherName.value = period.instructorName ?? period.InstructorName ?? "";
    selectedHallName.value = period.hallName ?? period.HallName ?? "";
    showMeetingDialog.value = true;
};

const onDeleteMeeting = (period) => {
    const meetingId = getMeetingId(period);
    if (!meetingId) return;

    meetingIdToDelete.value = meetingId;
    showDeleteConfirm.value = true;
};

const closeDeleteConfirm = () => {
    showDeleteConfirm.value = false;
    meetingIdToDelete.value = null;
};

const confirmDeleteMeeting = async () => {
    if (!meetingIdToDelete.value) return;

    deletingMeeting.value = true;
    try {
        await apiDelete(`/sis_api/CourseSectionMeeting/${meetingIdToDelete.value}`, {}, true);
        closeDeleteConfirm();
        await fetchAvailablePeriods();
    } catch (error) {
        console.error("Error deleting meeting:", error);
    } finally {
        deletingMeeting.value = false;
    }
};

const loadAcademicCalendar = async () => {
    try {
        await academicYearStore.getCurrentAcademicYear(2);
        if (academicYearStore.currentAcademicYear?.id) {
            await academicYearStore.getAcademicCalendar(academicYearStore.currentAcademicYear.id);
        }
    } catch (error) {
        console.error("Error loading academic calendar:", error);
    }
};

const fetchAvailablePeriods = async () => {
    if (!selectedSection.value) return;

    try {
        const startDate = new Date(currentWeekStart.value);
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 6);

        const periods = await courseStore.getAvailablePeriods(
            2,
            selectedSection.value,
            formatLocalDate(startDate),
            formatLocalDate(endDate)
        );

        availablePeriods.value = periods || [];
    } catch (error) {
        console.error("Error fetching available periods:", error);
        availablePeriods.value = [];
    }
};

const navigateWeek = async (step) => {
    const next = new Date(currentWeekStart.value);
    next.setDate(next.getDate() + (step * 7));
    currentWeekStart.value = next;
    await fetchAvailablePeriods();
};

onMounted(async () => {
    await loadAcademicCalendar();
    await fetchAvailablePeriods();
});

watch([selectedSection, showMeetingDialog], async () => {
    if (selectedSection.value) {
        await fetchAvailablePeriods();
    }
});
</script>
