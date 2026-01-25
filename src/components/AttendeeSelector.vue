<template>
    <div class="flex flex-col">
        <!-- Attendee Selection Area -->
        <div
            class="flex flex-row items-center gap-2 border-dashed border-surface-300 dark:border-surface-600 rounded-lg p-3 text-center"
            :class="{
                'border-surface-200 dark:border-surface-700 border-solid border bg-surface-50 dark:bg-surface-800':
                    selectedAttendees.length > 0,
                'border-2 bg-transparent': selectedAttendees.length === 0,
            }"
        >
            <Button
                @click="openDialog"
                :disabled="disabled"
                class="p-2! text-sm gap-2"
            >
                <Users class="w-4 h-4" />
                {{ $t("cm.conferences.attendees.selectAttendees") }}
            </Button>

            <div v-if="selectedAttendees.length === 0" class="flex gap-1">
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("cm.conferences.attendees.selectMultiple") }}
                </p>
            </div>
            <div v-else class="flex gap-4 items-center">
                <div class="flex items-center gap-2">
                    <p
                        class="font-semibold text-surface-700 dark:text-surface-300"
                    >
                        {{
                            $t("cm.conferences.attendees.selectedCount", {
                                count: selectedAttendees.length,
                            })
                        }}
                    </p>
                </div>
                <div class="flex gap-3 text-sm">
                    <div class="flex items-center gap-1">
                        <div class="w-2 h-2 rounded-full bg-blue-500"></div>
                        <span class="text-surface-600 dark:text-surface-400">
                            {{ attendeeCounts.internalCount }}
                            {{ $t("cm.conferences.attendees.internal") }}
                        </span>
                    </div>
                    <div class="flex items-center gap-1">
                        <div class="w-2 h-2 rounded-full bg-purple-500"></div>
                        <span class="text-surface-600 dark:text-surface-400">
                            {{ attendeeCounts.externalCount }}
                            {{ $t("cm.conferences.attendees.external") }}
                        </span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Error Message -->
        <span v-if="errorMessage" class="text-red-500 text-sm mt-1">{{
            errorMessage
        }}</span>

        <!-- Attendee Selection Dialog -->
        <AttendeeSelectionDialog
            v-model:visible="dialogVisible"
            v-model:selected-attendees="selectedAttendees"
        />
    </div>
</template>

<script setup>
import AttendeeSelectionDialog from "./AttendeeSelectionDialog.vue";
const { t } = useI18n();
const props = defineProps({
    disabled: {
        type: Boolean,
        default: false,
    },
    required: {
        type: Boolean,
        default: false,
    },
});

const dialogVisible = ref(false);
const selectedAttendees = defineModel("selectedAttendees", {
    type: Array,
    default: () => [],
});
const errorMessage = ref("");

// Watch for changes in selected attendees
watch(
    () => selectedAttendees.value,
    (newValue) => {
        if (Array.isArray(newValue) && newValue.length > 0) {
            errorMessage.value = "";
        } else {
            errorMessage.value = props.required
                ? t("cm.conferences.attendees.pleaseSelectAtLeastOneAttendee")
                : "";
        }
    },
    { immediate: true }
);

const openDialog = () => {
    if (!props.disabled) {
        dialogVisible.value = true;
    }
};

// Computed properties for counting attendees
const attendeeCounts = computed(() => {
    const internalCount = selectedAttendees.value.filter(
        (attendee) => attendee.isInternal
    ).length;
    const externalCount = selectedAttendees.value.length - internalCount;
    return { internalCount, externalCount };
});
</script>
