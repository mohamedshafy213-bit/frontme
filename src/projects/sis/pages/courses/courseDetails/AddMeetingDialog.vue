<template>
    <Dialog
        v-model:visible="visible"
        :title="t('sis.course.addMeeting')"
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
                    <label for="roomId" class="required">{{ t("sis.course.room") }}</label>
                    <SelectValid
                        name="roomId"
                        :options="availableHalls"
                        optionLabel="name"
                        optionValue="id"
                        :placeholder="t('sis.course.selectRoom')"
                        :disabled="loadingHalls"
                    />
                </div>
            </div>

            <div class="flex flex-row items-center justify-center gap-3 w-full">
                <Button @click="onSubmit()" class="w-full max-w-40">{{
                    t("add")
                }}</Button>
                <SecondaryButton
                    @click="closeDialog"
                    class="w-full max-w-40"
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
    periodId: {
        type: [String, Number],
        required: true,
    },
    dayOfWeek: {
        type: Number,
        required: true,
    },
});

const { t } = useI18n();
const visible = defineModel("visible");

// Get courseId from route
const courseId = computed(() => route.params.courseId ? parseInt(route.params.courseId) : null);

// Available teachers and halls
const availableTeachers = ref([]);
const availableHalls = ref([]);
const loadingTeachers = ref(false);
const loadingHalls = ref(false);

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

// Calculate meeting date (next occurrence of the day of week)
const calculateMeetingDate = () => {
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
    roomId: yup.number().required(),
});

const { handleSubmit, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        teacherId: null,
        roomId: null,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            periodId: props.periodId,
            dayOfWeek: props.dayOfWeek,
            teacherId: values.teacherId,
            roomId: values.roomId,
            courseSemesterSectionId: values.courseSemesterSectionId,
        };

        // TODO: Implement API call to create meeting
        console.log("Meeting payload:", payload);
        
        closeDialog();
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
            roomId: null,
            courseSemesterSectionId: null,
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
    } else {
        // Reset form when dialog closes
        resetForm({
            values: {
                teacherId: null,
                roomId: null,
                courseSemesterSectionId: null,
            },
        });
        // Clear data
        availableTeachers.value = [];
        availableHalls.value = [];
    }
});
</script>

