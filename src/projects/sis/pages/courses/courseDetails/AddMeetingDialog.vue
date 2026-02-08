<template>
    <Dialog
        v-model:visible="visible"
        :title="dialogTitle"
        :subtitle="t('sis.course.addMeetingSubtitle')"
        icon="Calendar"
    >
        <div class="flex flex-col gap-4">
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
                <CheckboxValid name="isRecurringHoliday" />
                <div class="flex flex-col">
                    <label for="isRecurringHoliday" class="font-medium">{{ t("sis.academicCalendar.recurringHoliday") }}</label>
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
    isRecurringHoliday: yup.boolean(),
});

const { handleSubmit, resetForm, setFieldValue } = useForm({
    validationSchema: schema,
    initialValues: {
        teacherId: null,
        hallId: null,
        isRecurringHoliday: false,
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
        setFieldValue("isRecurringHoliday", false);
        return;
    }

    setFieldValue("teacherId", null);
    setFieldValue("hallId", null);
    setFieldValue("isRecurringHoliday", false);
};

const onSubmit = handleSubmit(
    async (values) => {
        if (!props.eventDate) {
            console.error("Event date is required");
            return;
        }

        submitting.value = true;
        try {
            const meetingDate = formatDate(new Date(props.eventDate), 'yyyy-MM-dd', 'en');
            
            const payload = {
                courseSemesterSectionId: courseSemesterSectionId.value,
                hallId: values.hallId,
                courseInstructorId: values.teacherId,
                periodId: parseInt(props.periodId),
                meetingDate: meetingDate,
                isRecurringHoliday: values.isRecurringHoliday || false,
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
    resetForm({
        values: {
            teacherId: null,
            hallId: null,
            courseSemesterSectionId: null,
            isRecurringHoliday: false,
        },
    });
};

watch(visible, async (newValue) => {
    if (newValue) {
        // Fetch data when dialog opens
        await Promise.all([
            fetchAvailableInstructors(),
            fetchAvailableHalls()
        ]);
        ensureEditOptionsExist();
        applyInitialSelections();
    } else {
        // Reset form when dialog closes
        resetForm({
            values: {
                teacherId: null,
                hallId: null,
                courseSemesterSectionId: null,
                isRecurringHoliday: false,
            },
        });
        // Clear data
        availableTeachers.value = [];
        availableHalls.value = [];
    }
});
</script>

