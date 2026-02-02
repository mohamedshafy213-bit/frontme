<template>
    <Dialog
        v-model:visible="visible"
        :title="isEdit ? t('sis.period.editPeriod') : t('sis.period.addPeriod')"
        :subtitle="isEdit ? t('sis.period.editPeriodSubtitle') : t('sis.period.addPeriodSubtitle')"
        icon="Clock"
        class="min-w-lg! w-lg!"
    >
        <div class="flex flex-col gap-5">
            <!-- Title -->
            <div class="flex flex-col gap-1 w-full">
                <label for="title" class="required">{{ t("sis.period.title") }}</label>
                <InputTextValid name="title" :placeholder="t('sis.period.titlePlaceholder')" />
            </div>

            <!-- Period Type -->
            <div class="flex flex-col gap-1 w-full">
                <label for="periodType" class="required">{{ t("sis.period.periodType") }}</label>
                <SelectButtonValid name="periodType" :allowEmpty="false" :options="periodTypeOptions" />
            </div>

            <!-- Time Configuration Section -->
            <div class="bg-surface-50 dark:bg-surface-800 rounded-xl p-4 border border-surface-200 dark:border-surface-700">
                <div class="flex items-center gap-2 mb-4">
                    <Clock class="w-5 h-5 text-primary" />
                    <span class="font-semibold text-surface-700 dark:text-surface-200">
                        {{ t("sis.period.timeConfiguration") }}
                    </span>
                </div>

                <div class="flex flex-col gap-4">
                    <!-- Start Time and Length -->
                    <div class="flex flex-row gap-4">
                        <div class="flex flex-col gap-1 w-full">
                            <label for="startTime" class="required">{{ t("sis.period.startTime") }}</label>
                            <DatePicker
                                id="startTime"
                                v-model="startTimeDate"
                                timeOnly
                                fluid
                                @update:modelValue="onStartTimeChange"
                            />
                            <span v-if="errors.startTime" class="text-red-500 text-sm">{{ errors.startTime }}</span>
                        </div>
                        <div class="flex flex-col gap-1 w-full">
                            <label for="lengthMinutes" class="required">{{ t("sis.period.lengthMinutes") }}</label>
                            <InputNumber
                                v-model="lengthMinutes"
                                :min="5"
                                :max="480"
                                :suffix="durationSuffix"
                                class="w-full"
                                @update:modelValue="onLengthChange"
                            />
                            <span v-if="errors.lengthMinutes" class="text-red-500 text-sm">{{ errors.lengthMinutes }}</span>
                        </div>
                    </div>

                    <!-- End Time (calculated but editable) -->
                    <div class="flex flex-col gap-1">
                        <div class="flex items-center justify-between">
                            <label for="endTime" class="required">{{ t("sis.period.endTime") }}</label>
                            <span class="text-xs text-surface-500">{{ t("sis.period.autoCalculated") }}</span>
                        </div>
                        <DatePicker
                            id="endTime"
                            v-model="endTimeDate"
                            timeOnly
                            fluid
                            @update:modelValue="onEndTimeChange"
                        />
                        <span v-if="errors.endTime" class="text-red-500 text-sm">{{ errors.endTime }}</span>
                    </div>

                    <!-- Time Preview -->
                    <div v-if="startTimeDate && endTimeDate" class="flex items-center justify-center gap-3 py-3 bg-primary/5 dark:bg-primary/10 rounded-lg border border-primary/20">
                        <div class="text-center">
                            <div class="text-2xl font-bold text-primary">{{ startTime }}</div>
                            <div class="text-xs text-surface-500">{{ t("sis.period.start") }}</div>
                        </div>
                        <ArrowRight class="w-6 h-6 text-surface-400 rtl:rotate-180" />
                        <div class="text-center">
                            <div class="text-2xl font-bold text-primary">{{ endTime }}</div>
                            <div class="text-xs text-surface-500">{{ t("sis.period.end") }}</div>
                        </div>
                        <div class="px-3 py-1 bg-primary/10 rounded-full">
                            <span class="text-sm font-semibold text-primary">{{ lengthMinutes }} {{ t("sis.period.minutes") }}</span>
                        </div>
                    </div>

                    <!-- Overlap Warning -->
                    <div v-if="overlapWarning" class="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg">
                        <AlertTriangle class="w-5 h-5 text-amber-500 shrink-0" />
                        <span class="text-sm text-amber-700 dark:text-amber-300">
                            {{ t("sis.period.overlapWarning", { title: overlapWarning.title }) }}
                        </span>
                    </div>
                </div>
            </div>

            <!-- Attendance Required -->
            <div class="flex flex-row gap-3 w-full items-center p-3 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700">
                <CheckboxValid name="isAttendanceRequired" />
                <div class="flex flex-col">
                    <label for="isAttendanceRequired" class="font-medium">{{ t("sis.period.isAttendanceRequired") }}</label>
                    <span class="text-xs text-surface-500">{{ t("sis.period.attendanceHint") }}</span>
                </div>
            </div>

            <!-- Is Active (Edit mode only) -->
            <div v-if="isEdit" class="flex flex-row gap-2 w-full items-center">
                <CheckboxValid name="isActive" />
                <label for="isActive">{{ t("isActive") }}</label>
            </div>

            <!-- Action Buttons -->
            <div class="flex flex-row items-center justify-center gap-3 w-full pt-2">
                <Button @click="onSubmit()" class="w-full max-w-40" :disabled="!!overlapWarning">
                    {{ isEdit ? t("edit") : t("add") }}
                </Button>
                <SecondaryButton @click="visible = false" class="w-full max-w-40">
                    {{ t("cancel") }}
                </SecondaryButton>
            </div>
        </div>
    </Dialog>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { usePeriodStore } from "../../stores/periodStore";
import { getPeriodTypeOptions, PeriodType } from "../../enums";
import * as yup from "yup";

const periodStore = usePeriodStore();
const { t, locale } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

// Period type options
const periodTypeOptions = getPeriodTypeOptions();

// Locale-aware suffix for duration
const durationSuffix = computed(() => locale.value === "ar" ? " د" : " min");

// Calculate next sortOrder (max + 1)
const nextSortOrder = computed(() => {
    if (periodStore.periods.length === 0) return 1;
    const maxSort = Math.max(...periodStore.periods.map(p => p.sortOrder || 0));
    return maxSort + 1;
});

// Time state
const startTimeDate = ref(null);
const endTimeDate = ref(null);
const lengthMinutes = ref(50);
const errors = ref({});
const overlapWarning = ref(null);

// Convert Date to HH:MM string
const dateToTimeString = (date) => {
    if (!date) return "";
    const h = String(date.getHours()).padStart(2, "0");
    const m = String(date.getMinutes()).padStart(2, "0");
    return `${h}:${m}`;
};

// Convert HH:MM string to Date
const timeStringToDate = (timeStr) => {
    if (!timeStr) return null;
    const [h, m] = timeStr.split(":").map(Number);
    const date = new Date();
    date.setHours(h, m, 0, 0);
    return date;
};

// Computed time strings for API
const startTime = computed(() => dateToTimeString(startTimeDate.value));
const endTime = computed(() => dateToTimeString(endTimeDate.value));

// Form schema
const schema = yup.object().shape({
    title: yup.string().required().max(100),
    periodType: yup.number().required(),
    isAttendanceRequired: yup.boolean().nullable(),
    isActive: yup.boolean().nullable(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        title: "",
        periodType: PeriodType.Lecture,
        isAttendanceRequired: true,
        isActive: true,
    },
});

// Validate time fields
const validateTimes = () => {
    errors.value = {};
    
    if (!startTimeDate.value) {
        errors.value.startTime = t("sis.period.startTimeRequired");
        return false;
    }
    
    if (!endTimeDate.value) {
        errors.value.endTime = t("sis.period.endTimeRequired");
        return false;
    }
    
    if (!lengthMinutes.value || lengthMinutes.value < 5) {
        errors.value.lengthMinutes = t("sis.period.lengthRequired");
        return false;
    }

    if (endTimeDate.value <= startTimeDate.value) {
        errors.value.endTime = t("sis.period.endTimeAfterStart");
        return false;
    }

    return true;
};

// Check for overlaps
const checkOverlap = () => {
    if (!startTimeDate.value || !endTimeDate.value) {
        overlapWarning.value = null;
        return;
    }
    const excludeId = editData.value?.id || null;
    overlapWarning.value = periodStore.checkOverlap(startTime.value, endTime.value, excludeId);
};

// Recalculate end time from start + length
const onStartTimeChange = () => {
    if (startTimeDate.value && lengthMinutes.value) {
        const endTimeStr = periodStore.calculateEndTime(startTime.value, lengthMinutes.value);
        endTimeDate.value = timeStringToDate(endTimeStr);
    }
    checkOverlap();
};

// Recalculate end time from start + length
const onLengthChange = () => {
    if (startTimeDate.value && lengthMinutes.value) {
        const endTimeStr = periodStore.calculateEndTime(startTime.value, lengthMinutes.value);
        endTimeDate.value = timeStringToDate(endTimeStr);
    }
    checkOverlap();
};

// Recalculate length from end - start
const onEndTimeChange = () => {
    if (startTimeDate.value && endTimeDate.value) {
        const newLength = periodStore.calculateLength(startTime.value, endTime.value);
        if (newLength > 0) {
            lengthMinutes.value = newLength;
        }
    }
    checkOverlap();
};

const onSubmit = handleSubmit(
    (formValues) => {
        if (!validateTimes() || overlapWarning.value) return;

        const payload = {
            title: formValues.title,
            periodType: formValues.periodType,
            startTime: startTime.value,
            endTime: endTime.value,
            lengthMinutes: lengthMinutes.value,
            sortOrder: isEdit.value ? editData.value.sortOrder : nextSortOrder.value,
            isAttendanceRequired: formValues.isAttendanceRequired ?? true,
            universityId: 2,
        };

        if (isEdit.value) {
            payload.id = editData.value.id;
            payload.isActive = formValues.isActive;
            periodStore.updatePeriod(payload);
        } else {
            periodStore.createPeriod(payload);
        }
        visible.value = false;
    },
    (validationErrors) => {
        console.log(validationErrors);
    }
);

// Initialize form on dialog open
watch(visible, (newValue) => {
    if (newValue && isEdit.value) {
        // Edit mode
        setValues({
            title: editData.value.title,
            periodType: editData.value.periodType,
            isAttendanceRequired: editData.value.isAttendanceRequired,
            isActive: editData.value.isActive,
        });
        startTimeDate.value = timeStringToDate(editData.value.startTime);
        endTimeDate.value = timeStringToDate(editData.value.endTime);
        lengthMinutes.value = editData.value.lengthMinutes || 50;
    } else if (newValue) {
        // Create mode - use next available slot
        const nextSlot = periodStore.findNextAvailableSlot(50);
        resetForm();
        startTimeDate.value = timeStringToDate(nextSlot.startTime);
        endTimeDate.value = timeStringToDate(nextSlot.endTime);
        lengthMinutes.value = 50;
    } else {
        // Dialog closed
        editData.value = null;
        errors.value = {};
        overlapWarning.value = null;
    }
    checkOverlap();
});
</script>
