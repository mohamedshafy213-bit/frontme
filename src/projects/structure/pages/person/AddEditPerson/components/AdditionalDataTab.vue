<template>
    <div class="bg-surface-0 dark:bg-surface-900 rounded-xl p-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Previous Education -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.previousEducation") }}
                </label>
                <InputText
                    v-model="previousEducation"
                    :placeholder="$t('sis.students.previousEducation')"
                />
            </div>

            <!-- Special Needs -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.specialNeeds") }}
                </label>
                <div class="flex items-center gap-3 mt-2">
                    <Checkbox v-model="specialNeeds" :binary="true" inputId="specialNeeds" />
                    <label for="specialNeeds" class="text-surface-600 dark:text-surface-400 cursor-pointer">
                        {{ $t("sis.students.specialNeeds") }}
                    </label>
                </div>
            </div>

            <!-- Notes -->
            <div class="col-span-1 md:col-span-2 flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.notes") }}
                </label>
                <Textarea
                    v-model="notes"
                    :placeholder="$t('sis.students.notes')"
                    rows="4"
                />
            </div>
        </div>
    </div>
</template>

<script setup>
const props = defineProps({
    student: {
        type: Object,
        default: () => ({}),
    },
});

const emit = defineEmits(["errors"]);

// Non-validated fields
const previousEducation = ref("");
const specialNeeds = ref(false);
const notes = ref("");

// Watch for student prop changes
watch(() => props.student, (newStudent) => {
    if (newStudent && Object.keys(newStudent).length > 0) {
        previousEducation.value = newStudent.previousEducation || "";
        specialNeeds.value = newStudent.specialNeeds || false;
        notes.value = newStudent.notes || "";
    }
}, { immediate: true, deep: true });

// Validate (no required fields here)
const validate = async () => {
    emit("errors", 0);
    return 0;
};

// Get data
const getData = () => {
    return {
        previousEducation: previousEducation.value,
        specialNeeds: specialNeeds.value,
        notes: notes.value,
    };
};

// Reset
const reset = () => {
    previousEducation.value = "";
    specialNeeds.value = false;
    notes.value = "";
};

defineExpose({
    validate,
    getData,
    reset,
});
</script>
