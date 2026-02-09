<template>
    <Dialog
        v-model:visible="dialogVisible"
        :title="isEditMode ? $t('sis.groupSchedule.editSchedule') : $t('sis.groupSchedule.addSchedule')"
        :subtitle="isEditMode ? $t('sis.groupSchedule.editScheduleSubtitle') : $t('sis.groupSchedule.addScheduleSubtitle')"
        icon="Calendar"
    >
        <div class="flex flex-col gap-4">
            <!-- Period and Date -->
            <div class="grid grid-cols-2 gap-4">
                <!-- Period: Selectable or Readonly -->
                <div class="flex flex-col gap-1">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300" :class="{ 'required': !periodId }">
                        {{ $t("sis.groupSchedule.period") }}
                    </label>
                    <!-- Period Selector (Month View) -->
                    <Select
                        v-if="!periodId"
                        v-model="form.periodId"
                        :options="dialogAvailablePeriods"
                        :optionLabel="getOptionLabel"
                        optionValue="id"
                        :placeholder="$t('sis.period.select')"
                        class="w-full"
                        @change="onPeriodChange"
                    >
                        <template #option="{ option }">
                            <div class="flex flex-col">
                                <span class="font-semibold">{{ getOptionLabel(option) }}</span>
                                <span class="text-xs text-surface-500" dir="ltr">{{ option.startTime }} - {{ option.endTime }}</span>
                            </div>
                        </template>
                    </Select>
                    <!-- Period Readonly (Week View) -->
                    <InputText v-else :value="periodLabel" disabled class="w-full" />
                </div>
                <div class="flex flex-col gap-1">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("sis.groupSchedule.date") }}
                    </label>
                    <InputText :value="formattedDate" disabled class="w-full" />
                </div>
            </div>

            <!-- Event Type -->
            <div class="flex flex-col gap-1">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("sis.groupSchedule.eventType") }}
                </label>
                <SelectButton
                    v-model="form.eventType"
                    :options="eventTypeOptions"
                    optionLabel="label"
                    optionValue="value"
                    class="w-full"
                />
            </div>

            <!-- Course (shown when event type is Course) -->
            <div v-if="form.eventType === 1" class="flex flex-col gap-1">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("sis.course.course") }}
                </label>
                <Select
                    v-model="form.courseId"
                    :options="store.availableCourses"
                    optionLabel="title"
                    optionValue="id"
                    :placeholder="$t('sis.academicLevel.selectCourse')"
                    :loading="store.coursesLoading"
                    filter
                    class="w-full"
                    @change="onCourseChange"
                />
            </div>

            <!-- Teacher -->
            <div class="flex flex-col gap-1">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.course.teacher") }}
                </label>
                <Select
                    v-model="form.courseInstructorId"
                    :options="store.availableInstructors"
                    optionLabel="personFullName"
                    optionValue="id"
                    :placeholder="$t('sis.course.selectTeacher')"
                    :loading="store.instructorsLoading"
                    :disabled="form.eventType === 1 && !form.courseId"
                    filter
                    class="w-full"
                />
            </div>

            <!-- Hall -->
            <div class="flex flex-col gap-1">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("sis.course.room") }}
                </label>
                <Select
                    v-model="form.hallId"
                    :options="store.availableHalls"
                    optionLabel="title"
                    optionValue="id"
                    :placeholder="$t('sis.course.selectRoom')"
                    :loading="store.hallsLoading"
                    filter
                    class="w-full"
                />
            </div>

            <!-- Validation Error -->
            <div v-if="errorMessage" class="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p class="text-sm text-red-600 dark:text-red-400">{{ errorMessage }}</p>
            </div>

            <!-- Actions -->
            <div class="flex flex-row items-center justify-center gap-3 w-full mt-2">
                <Button @click="onSubmit" class="w-full max-w-40" :disabled="submitting || !canSubmit">
                    {{ submitting ? $t("loading") : (isEditMode ? $t("save") : $t("add")) }}
                </Button>
                <SecondaryButton @click="closeDialog" class="w-full max-w-40" :disabled="submitting">
                    {{ $t("cancel") }}
                </SecondaryButton>
            </div>
        </div>
    </Dialog>
</template>

<script setup>
import { useGroupScheduleStore } from "@/projects/sis/stores/groupScheduleStore";
import { formatDate } from "@/utilities/functions";

const props = defineProps({
    visible: {
        type: Boolean,
        default: false,
    },
    periodId: {
        type: Number,
        default: null,
    },
    meetingDate: {
        type: String,
        default: null,
    },
    sectionId: {
        type: Number,
        default: null,
    },
    eventId: {
        type: Number,
        default: null,
    },
    eventData: {
        type: Object,
        default: () => ({}),
    },
});

const emit = defineEmits(["update:visible", "created", "updated"]);

// Computed for v-model on prop
const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit("update:visible", value),
});

const store = useGroupScheduleStore();
const { t } = useI18n();

// Mode check
const isEditMode = computed(() => !!props.eventId);

// Form state
const form = ref({
    eventType: 1, // 1 = Course, 2 = Exam
    courseId: null,
    courseInstructorId: null,
    hallId: null,
    periodId: null, // Used when period is selectable (month view)
});

const submitting = ref(false);
const errorMessage = ref(null);

// Event type options
const eventTypeOptions = computed(() => [
    { label: t("sis.groupSchedule.course"), value: 1 },
    { label: t("sis.groupSchedule.exam"), value: 2 },
]);

// Helper for Period Label
const getOptionLabel = (option) => {
    return option.name || option.title || "";
};

// The effective period ID (from prop or form)
const effectivePeriodId = computed(() => props.periodId || form.value.periodId);

// Period label
const periodLabel = computed(() => {
    let period = dialogAvailablePeriods.value.find(p => p.id === effectivePeriodId.value);
    if (!period) {
        period = store.sortedPeriods.find(p => p.id === effectivePeriodId.value);
    }
    return period?.name || period?.title || `${t("sis.groupSchedule.period")} ${effectivePeriodId.value}`;
});

// Available periods for the dialog dropdown
const dialogAvailablePeriods = computed(() => {
    // If we have specific available periods from getAvailablePeriods call
    if (store.availablePeriods && store.availablePeriods.length > 0) {
        // Flatten the periods from all days (should be only one day in this case)
        return store.availablePeriods.flatMap(d => d.periods || [])
            .filter(p => p.periodType === 1); // Filter for Lecture periods
    }
    // Fallback to all sorted periods
    return store.sortedPeriods;
});

// Formatted date
const formattedDate = computed(() => {
    if (!props.meetingDate) return "";
    return formatDate(props.meetingDate);
});

// Can submit validation
const canSubmit = computed(() => {
    const hasPeriod = props.periodId || form.value.periodId;
    if (form.value.eventType === 1) {
        return form.value.courseId && form.value.hallId && hasPeriod;
    }
    return form.value.hallId && hasPeriod;
});

// Watch visibility to load data
watch(() => props.visible, async (newValue) => {
    if (newValue) {
        errorMessage.value = null;
        if (isEditMode.value && props.eventData) {
            // Pre-fill form
            form.value = {
                eventType: props.eventData.eventType || 1,
                courseId: props.eventData.courseId || null,
                courseInstructorId: props.eventData.courseInstructorId || null,
                hallId: props.eventData.hallId || null,
                periodId: null, // Keep null, we use props.periodId for edit
            };
        } else {
             // Reset form
            form.value = {
                eventType: 1,
                courseId: null,
                courseInstructorId: null,
                hallId: null,
                periodId: null,
            };
        }

        // Load dependencies if period is known (week view or edit mode)
        if (effectivePeriodId.value && props.meetingDate) {
            await loadDependencies();
        }
    }
});

// Load halls and instructors based on selected period and date
const loadDependencies = async () => {
    if (!effectivePeriodId.value || !props.meetingDate) return;
    
    await Promise.all([
        store.getAvailableHalls(effectivePeriodId.value, props.meetingDate),
        store.getAvailableCourses(props.sectionId),
        // If editing and has course, load instructors
        (isEditMode.value && form.value.courseId) 
            ? store.getAvailableInstructors(form.value.courseId, effectivePeriodId.value, props.meetingDate)
            : Promise.resolve()
    ]);
};

// On period change (month view), load halls
const onPeriodChange = async () => {
    // Reset hall and instructor when period changes
    form.value.hallId = null;
    form.value.courseInstructorId = null;
    store.availableHalls = [];
    store.availableInstructors = [];
    
    if (form.value.periodId) {
        await loadDependencies();
    }
};

// On course change, load instructors
const onCourseChange = async () => {
    // Only reset instructor if changed manually, not initial load
    // But Select defaults to resetting model if value not in options?
    // Volt Select doesn't auto-reset.
    
    // We should reload instructors whenever course changes
    if (form.value.courseId) {
        // If user changed course manually, clear current instructor
        // But if initial load (isEditMode), we might want to keep it if valid?
        // Simplest: always reload.
        await store.getAvailableInstructors(form.value.courseId, effectivePeriodId.value, props.meetingDate);
    } else {
        store.availableInstructors = [];
        form.value.courseInstructorId = null;
    }
};

// Submit form
const onSubmit = async () => {
    if (!canSubmit.value) return;
    
    submitting.value = true;
    errorMessage.value = null;
    
    try {
        const payload = {
            id: props.eventId, // Only for update
            courseSemesterSectionId: props.sectionId,
            courseId: form.value.eventType === 1 ? form.value.courseId : 0,
            hallId: form.value.hallId,
            courseInstructorId: form.value.courseInstructorId,
            periodId: effectivePeriodId.value,
            meetingDate: props.meetingDate,
            //eventType: form.value.eventType,
        };
        
        let result;
        if (isEditMode.value) {
            result = await store.updateGroupSchedule(payload);
        } else {
            result = await store.createSchedule(payload);
        }
        
        if (result?.isDone) {
            emit(isEditMode.value ? "updated" : "created");
            closeDialog();
        } else {
            errorMessage.value = result?.returnMessage || t(isEditMode.value ? "sis.groupSchedule.updateError" : "sis.groupSchedule.createError");
        }
    } catch (error) {
        console.error("Error saving schedule:", error);
        errorMessage.value = error.response?.data?.returnMessage || t("sis.groupSchedule.createError");
    } finally {
        submitting.value = false;
    }
};

// Close dialog
const closeDialog = () => {
    emit("update:visible", false);
};
</script>
