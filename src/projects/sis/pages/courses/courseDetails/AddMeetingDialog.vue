<template>
    <Dialog
        v-model:visible="visible"
        :title="dialogTitle"
        :subtitle="t('sis.course.addMeetingSubtitle')"
        icon="Calendar"
    >
        <div class="flex flex-col gap-4">
            <!-- Form fields - shown only when not creating recurring or showing results -->
            <template v-if="!creatingRecurring && !recurringResult">
                <div class="flex flex-col gap-1 w-full">
                    <label for="courseSemesterSectionId" class="required">{{ t("sis.course.courseSemesterSection") }}</label>
                    <Select
                    disabled
                        name="courseSemesterSectionId"
                        :defaultValue="courseSemesterSectionId"
                        :options="courseStore.courseSemesterSections"
                        optionLabel="sectionName"
                        optionValue="id"
                        :placeholder="t('sis.course.selectCourseSemesterSection')"
                    />
                </div>
                <div class="grid grid-cols-2 gap-4">
                    <div class="flex flex-col gap-1 w-full">
                        <label for="periodId" class="text-sm font-medium text-surface-700 dark:text-surface-300">
                            {{ t("sis.course.period") }}
                        </label>
                        <InputText :value="periodId" disabled class="w-full" />
                    </div>
                    <div class="flex flex-col gap-1 w-full">
                        <label for="dayOfWeek" class="text-sm font-medium text-surface-700 dark:text-surface-300">
                            {{ t("sis.course.dayOfWeek") }}
                        </label>
                        <InputText :value="dayOfWeekLabel" disabled class="w-full" />
                    </div>
                </div>
                <div class="flex flex-col gap-1 w-full" v-if="eventDate">
                    <label for="eventDate" class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ t("sis.course.eventDate") }}
                    </label>
                    <InputText :value="formattedEventDate" disabled class="w-full" />
                </div>
                <div class="grid grid-cols-2 gap-4">
                    <div class="flex flex-col gap-1 w-full">
                        <label for="teacherId" class="required">{{ t("sis.course.teacher") }}</label>
                        <SelectValid
                            name="teacherId"
                            :options="availableTeachers"
                            optionLabel="personFullName"
                            optionValue="id"
                            :placeholder="t('sis.course.selectTeacher')"
                            :disabled="loadingTeachers"
                        />
                    </div>
                    <div class="flex flex-col gap-1 w-full">
                        <label for="hallId" class="required">{{ t("sis.course.room") }}</label>
                        <SelectValid
                            name="hallId"
                            :options="availableHalls"
                            optionLabel="title"
                            optionValue="id"
                            :placeholder="t('sis.course.selectRoom')"
                            :disabled="loadingHalls"
                        />
                    </div>
                </div>

                <div class="flex flex-row gap-3 w-full items-center p-3 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700">
                    <CheckboxValid name="isRecurringLecture" />
                    <div class="flex flex-col">
                        <label for="isRecurringLecture" class="font-medium">{{ t("sis.academicCalendar.recurringHoliday") }}</label>
                        <span class="text-xs text-surface-500">{{ t("sis.academicCalendar.recurringHolidayHint") }}</span>
                    </div>
                </div>

                <div class="flex flex-row items-center justify-center gap-3 w-full">
                    <Button @click="onSubmit()" class="w-full max-w-40" :disabled="submitting">
                        {{ submitting ? t("loading") : submitLabel }}
                    </Button>
                    <SecondaryButton
                        @click="closeDialog"
                        class="w-full max-w-40"
                        :disabled="submitting"
                        >{{ t("cancel") }}</SecondaryButton
                    >
                </div>
            </template>

            <!-- Loading state for recurring meetings -->
            <template v-else-if="creatingRecurring">
                <div class="flex flex-col items-center justify-center gap-4 p-8 bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 rounded-xl border-2 border-primary-200 dark:border-primary-700">
                    <div class="relative">
                        <div class="animate-spin rounded-full h-12 w-12 border-3 border-primary-500 border-t-transparent"></div>
                        <div class="absolute inset-0 flex items-center justify-center">
                            <Calendar class="w-5 h-5 text-primary-600 dark:text-primary-400" />
                        </div>
                    </div>
                    <div class="flex flex-col items-center gap-1">
                        <p class="text-base font-semibold text-primary-900 dark:text-primary-100">جاري تسكين المحاضرات</p>
                        <p class="text-xs text-primary-700 dark:text-primary-300">يرجى الانتظار...</p>
                    </div>
                </div>
            </template>

            <!-- Results display for recurring meetings -->
            <template v-else-if="recurringResult">
                <!-- Success Header -->
                <div class="flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-success-50 to-success-100 dark:from-success-900/30 dark:to-success-800/20 rounded-xl border-2 border-success-200 dark:border-success-700">
                    <div class="flex items-center justify-center gap-3">
                        <div class="flex items-center justify-center w-12 h-12 rounded-full bg-success-500 dark:bg-success-600 shadow-lg">
                            <CheckCircle class="w-7 h-7 text-white" />
                        </div>
                        <h3 class="text-lg font-bold text-success-900 dark:text-success-100">
                            {{ t("sis.course.recurringMeetingsCreated") }}
                        </h3>
                    </div>
                </div>

                <!-- Statistics Grid -->
                <div class="grid grid-cols-2 gap-4">
                    <!-- Total Meetings Created -->
                    <div class="flex flex-col gap-2 p-4 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700 hover:shadow-md transition-shadow">
                        <div class="flex items-center gap-2">
                            <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30">
                                <Calendar class="w-4 h-4 text-primary-600 dark:text-primary-400" />
                            </div>
                            <span class="text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wide">
                                {{ t("sis.course.totalMeetingsCreated") }}
                            </span>
                        </div>
                        <span class="text-2xl font-bold text-surface-900 dark:text-surface-100">
                            {{ recurringResult.totalMeetingsCreated }}
                        </span>
                    </div>

                    <!-- Course Credit Hours -->
                    <div class="flex flex-col gap-2 p-4 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700 hover:shadow-md transition-shadow">
                        <div class="flex items-center gap-2">
                            <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                <Clock class="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            </div>
                            <span class="text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wide">
                                {{ t("sis.course.courseCreditHours") }}
                            </span>
                        </div>
                        <span class="text-2xl font-bold text-surface-900 dark:text-surface-100">
                            {{ recurringResult.courseCreditHours }}
                        </span>
                    </div>

                    <!-- Total Scheduled Hours -->
                    <div class="flex flex-col gap-2 p-4 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700 hover:shadow-md transition-shadow">
                        <div class="flex items-center gap-2">
                            <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                                <Clock class="w-4 h-4 text-purple-600 dark:text-purple-400" />
                            </div>
                            <span class="text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wide">
                                {{ t("sis.course.totalScheduledHours") }}
                            </span>
                        </div>
                        <span class="text-2xl font-bold text-surface-900 dark:text-surface-100">
                            {{ recurringResult.totalScheduledHours }}
                        </span>
                    </div>

                    <!-- Skipped Days Count -->
                    <div class="flex flex-col gap-2 p-4 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700 hover:shadow-md transition-shadow">
                        <div class="flex items-center gap-2">
                            <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-900/30">
                                <CalendarX class="w-4 h-4 text-orange-600 dark:text-orange-400" />
                            </div>
                            <span class="text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wide">
                                {{ t("sis.course.skippedDaysCount") }}
                            </span>
                        </div>
                        <span class="text-2xl font-bold text-surface-900 dark:text-surface-100">
                            {{ recurringResult.skippedDaysCount }}
                        </span>
                    </div>
                </div>

                <!-- Date Range Section -->
                <div class="flex flex-col gap-3 p-5 bg-gradient-to-r from-surface-50 to-surface-100 dark:from-surface-800 dark:to-surface-700 rounded-lg border border-surface-200 dark:border-surface-600">
                    <div class="flex items-center gap-2 mb-1">
                        <CalendarDays class="w-5 h-5 text-surface-600 dark:text-surface-400" />
                        <span class="text-sm font-semibold text-surface-700 dark:text-surface-300">
                            {{ t("sis.course.meetingDateRange") }}
                        </span>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div class="flex flex-col gap-1">
                            <span class="text-xs font-medium text-surface-500 dark:text-surface-400">
                                {{ t("sis.course.firstMeetingDate") }}
                            </span>
                            <span class="text-base font-semibold text-surface-900 dark:text-surface-100">
                                {{ formatRecurringDate(recurringResult.firstMeetingDate) }}
                            </span>
                        </div>
                        <div class="flex flex-col gap-1">
                            <span class="text-xs font-medium text-surface-500 dark:text-surface-400">
                                {{ t("sis.course.lastMeetingDate") }}
                            </span>
                            <span class="text-base font-semibold text-surface-900 dark:text-surface-100">
                                {{ formatRecurringDate(recurringResult.lastMeetingDate) }}
                            </span>
                        </div>
                    </div>
                </div>

                <!-- Close Button -->
                <div class="flex flex-row items-center justify-center gap-3 w-full pt-2">
                    <Button @click="closeDialog" class="w-full max-w-48">
                        {{ t("cancel") }}
                    </Button>
                </div>
            </template>
        </div>
    </Dialog>
</template>

<script setup>
import * as yup from "yup";
import { useCourseStore } from "../../../stores/courseStore";
import { formatDate } from "@/utilities/functions";

const courseStore = useCourseStore();
const route = useRoute();

const props = defineProps({
    mode: {
        type: String,
        default: "create",
    },
    meetingId: {
        type: [String, Number, null],
        default: null,
    },
    periodId: {
        type: [String, Number],
        required: true,
    },
    dayOfWeek: {
        type: Number,
        required: true,
    },
    eventDate: {
        type: Date,
        default: null,
    },
    initialTeacherId: {
        type: [String, Number, null],
        default: null,
    },
    initialHallId: {
        type: [String, Number, null],
        default: null,
    },
    initialTeacherName: {
        type: String,
        default: "",
    },
    initialHallName: {
        type: String,
        default: "",
    },
});

const { t } = useI18n();
const visible = defineModel("visible");
const isEditMode = computed(() => props.mode === "edit");
const dialogTitle = computed(() => isEditMode.value ? t("sis.edit") : t("sis.course.addMeeting"));
const submitLabel = computed(() => isEditMode.value ? t("sis.edit") : t("add"));

// Get courseId from route
const courseId = computed(() => route.params.courseId ? parseInt(route.params.courseId) : null);

// Available teachers and halls
const availableTeachers = ref([]);
const availableHalls = ref([]);
const loadingTeachers = ref(false);
const loadingHalls = ref(false);
const submitting = ref(false);
const creatingRecurring = ref(false);
const recurringResult = ref(null);

// Day of week labels mapping
const dayOfWeekLabels = {
    0: t("sis.course.sunday"),
    1: t("sis.course.monday"),
    2: t("sis.course.tuesday"),
    3: t("sis.course.wednesday"),
    4: t("sis.course.thursday"),
    5: t("sis.course.friday"),
    6: t("sis.course.saturday"),
};

const dayOfWeekLabel = computed(() => {
    return dayOfWeekLabels[props.dayOfWeek] || "";
});
const courseSemesterSectionId = computed(() => courseStore.selectedCourseSemesterSection?.id);

const formattedEventDate = computed(() => {
    if (!props.eventDate) return "";
    return formatDate(new Date(props.eventDate), 'yyyy-MM-dd', 'en');
});

// Calculate meeting date (use event date if provided, otherwise calculate next occurrence of the day of week)
const calculateMeetingDate = () => {
    // If event date is provided, use it
    if (props.eventDate) {
        return formatDate(new Date(props.eventDate), 'yyyy-MM-dd', 'en');
    }
    
    // Otherwise, calculate next occurrence of the day of week
    const today = new Date();
    const currentDay = today.getDay();
    const targetDay = props.dayOfWeek;
    
    // Calculate days until next occurrence of target day
    let daysUntilTarget = targetDay - currentDay;
    if (daysUntilTarget < 0) {
        daysUntilTarget += 7; // Next week if day has passed
    }
    // If daysUntilTarget is 0, use today (same day)
    
    const meetingDate = new Date(today);
    meetingDate.setDate(today.getDate() + daysUntilTarget);
    
    // Format as YYYY-MM-DD
    return formatDate(meetingDate, 'yyyy-MM-dd', 'en');
};

// Fetch available instructors
const fetchAvailableInstructors = async () => {
    if (!courseId.value || !props.periodId) return;
    
    loadingTeachers.value = true;
    try {
        const meetingDate = calculateMeetingDate();
        const response = await apiPost("/sis_api/CourseSectionMeeting/GetAvailableInstructors", {
            courseId: courseId.value,
            periodId: parseInt(props.periodId),
            meetingDate: meetingDate,
        }, false);
        
        availableTeachers.value = response.data.objects || response.data || [];
    } catch (error) {
        console.error("Error fetching available instructors:", error);
        availableTeachers.value = [];
    } finally {
        loadingTeachers.value = false;
    }
};

// Fetch available halls
const fetchAvailableHalls = async () => {
    if (!props.periodId) return;
    
    loadingHalls.value = true;
    try {
        const meetingDate = calculateMeetingDate();
        const response = await apiPost("/sis_api/CourseSectionMeeting/GetAvailableHalls", {
            periodId: parseInt(props.periodId),
            meetingDate: meetingDate,
        }, false);
        
        availableHalls.value = response.data.objects || response.data || [];
    } catch (error) {
        console.error("Error fetching available halls:", error);
        availableHalls.value = [];
    } finally {
        loadingHalls.value = false;
    }
};

const schema = yup.object().shape({
    teacherId: yup.number().required(),
    hallId: yup.number().required(),
    isRecurringLecture: yup.boolean(),
});

const { handleSubmit, resetForm, setFieldValue } = useForm({
    validationSchema: schema,
    initialValues: {
        teacherId: null,
        hallId: null,
        isRecurringLecture: false,
    },
});

const toNumberOrNull = (value) => {
    if (value === null || value === undefined || value === "") return null;
    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
};

const ensureEditOptionsExist = () => {
    if (!isEditMode.value) return;

    const teacherId = toNumberOrNull(props.initialTeacherId);
    const hallId = toNumberOrNull(props.initialHallId);

    if (teacherId && !availableTeachers.value.some((t) => Number(t.id) === teacherId)) {
        availableTeachers.value = [
            ...availableTeachers.value,
            {
                id: teacherId,
                personFullName: props.initialTeacherName || `#${teacherId}`,
            },
        ];
    }

    if (hallId && !availableHalls.value.some((h) => Number(h.id) === hallId)) {
        availableHalls.value = [
            ...availableHalls.value,
            {
                id: hallId,
                title: props.initialHallName || `#${hallId}`,
            },
        ];
    }
};

const applyInitialSelections = () => {
    if (isEditMode.value) {
        setFieldValue("teacherId", toNumberOrNull(props.initialTeacherId));
        setFieldValue("hallId", toNumberOrNull(props.initialHallId));
        setFieldValue("isRecurringLecture", false);
        return;
    }

    setFieldValue("teacherId", null);
    setFieldValue("hallId", null);
    setFieldValue("isRecurringLecture", false);
};

const formatRecurringDate = (dateString) => {
    if (!dateString) return "";
    return formatDate(new Date(dateString), 'yyyy-MM-dd', 'en');
};

const onSubmit = handleSubmit(
    async (values) => {
        if (!props.eventDate) {
            console.error("Event date is required");
            return;
        }

        // Check if recurring lecture is selected
        if (values.isRecurringLecture && !isEditMode.value) {
            creatingRecurring.value = true;
            recurringResult.value = null;
            
            try {
                const firstMeetingDate = formatDate(new Date(props.eventDate), 'yyyy-MM-dd', 'en');
                
                const payload = {
                    courseSemesterSectionId: courseSemesterSectionId.value,
                    hallId: values.hallId,
                    courseInstructorId: values.teacherId,
                    periodId: parseInt(props.periodId),
                    dayOfWeek: props.dayOfWeek,
                    firstMeetingDate: firstMeetingDate,
                };

                const response = await apiPost("/sis_api/CourseSectionMeeting/CreateRecurringMeetings", payload, false);
                
                // Store the result
                if (response.data?.singleObject) {
                    recurringResult.value = response.data.singleObject;
                }
            } catch (error) {
                console.error("Error creating recurring meetings:", error);
                recurringResult.value = null;
            } finally {
                creatingRecurring.value = false;
            }
            return; // Don't close dialog for recurring meetings
        }

        // Regular meeting creation/update
        submitting.value = true;
        try {
            const meetingDate = formatDate(new Date(props.eventDate), 'yyyy-MM-dd', 'en');
            
            const payload = {
                courseSemesterSectionId: courseSemesterSectionId.value,
                hallId: values.hallId,
                courseInstructorId: values.teacherId,
                periodId: parseInt(props.periodId),
                meetingDate: meetingDate,
                isRecurringLecture: values.isRecurringLecture || false,
            };

            if (isEditMode.value) {
                const meetingId = toNumberOrNull(props.meetingId);
                if (!meetingId) {
                    console.error("Meeting id is required for update");
                    return;
                }

                await apiPut("/sis_api/CourseSectionMeeting", {
                    id: meetingId,
                    ...payload,
                });
            } else {
                await apiPost("/sis_api/CourseSectionMeeting", payload);
            }
            
            closeDialog();
        } catch (error) {
            console.error("Error saving meeting:", error);
        } finally {
            submitting.value = false;
        }
    },
    (errors) => {
        console.log(errors);
    }
);

const closeDialog = () => {
    visible.value = false;
    recurringResult.value = null;
    resetForm({
        values: {
            teacherId: null,
            hallId: null,
            courseSemesterSectionId: null,
            isRecurringLecture: false,
        },
    });
};

watch(visible, async (newValue) => {
    if (newValue) {
        // Fetch data when dialog opens
        recurringResult.value = null;
        await Promise.all([
            fetchAvailableInstructors(),
            fetchAvailableHalls()
        ]);
        ensureEditOptionsExist();
        applyInitialSelections();
    } else {
        // Reset form when dialog closes
        recurringResult.value = null;
        resetForm({
            values: {
                teacherId: null,
                hallId: null,
                courseSemesterSectionId: null,
                isRecurringLecture: false,
            },
        });
        // Clear data
        availableTeachers.value = [];
        availableHalls.value = [];
    }
});
</script>

