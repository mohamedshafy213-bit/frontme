<template>
    <div class="flex flex-col gap-6 pt-6">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div class="flex flex-col gap-2">
                <h2 class="text-xl font-bold text-surface-900 dark:text-surface-0">
                    {{ $t("sis.academicRegulations.penaltyCourseConfiguration") }}
                </h2>
                <p class="text-sm text-surface-600 dark:text-surface-400">
                    {{ $t("sis.academicRegulations.penaltyCourseDescription") }}
                </p>
            </div>

            <div class="flex flex-col md:flex-row items-start md:items-center gap-4">
                <!-- Number of Penalty Courses Selection -->
                <div class="flex gap-3 md:gap-4">
                <div
                    @click="numberOfCourses = 1"
                    :class="[
                        'flex flex-col gap-1 p-4 md:p-5 rounded-xl border-2 cursor-pointer transition-all min-w-[140px]',
                        numberOfCourses === 1
                            ? 'border-primary bg-primary-50 dark:bg-primary-900/20'
                            : 'border-surface-200 dark:border-surface-700 bg-surface-0 dark:bg-surface-900 hover:border-surface-300 dark:hover:border-surface-600'
                    ]"
                >
                    <span class="text-lg md:text-xl font-bold text-surface-900 dark:text-surface-0">
                        مادة واحدة
                    </span>
                    <span class="text-xs text-surface-600 dark:text-surface-400">
                        مادة واحدة تجمع السلوك والمواظبة
                    </span>
                </div>
                <div
                    @click="numberOfCourses = 2"
                    :class="[
                        'flex flex-col gap-1 p-4 md:p-5 rounded-xl border-2 cursor-pointer transition-all min-w-[140px]',
                        numberOfCourses === 2
                            ? 'border-primary bg-primary-50 dark:bg-primary-900/20'
                            : 'border-surface-200 dark:border-surface-700 bg-surface-0 dark:bg-surface-900 hover:border-surface-300 dark:hover:border-surface-600'
                    ]"
                >
                    <span class="text-lg md:text-xl font-bold text-surface-900 dark:text-surface-0">
                        مادتين
                    </span>
                    <span class="text-xs text-surface-600 dark:text-surface-400">
                        مادتين منفصلتين للسلوك والمواظبة
                    </span>
                </div>
                </div>

                <!-- Action Button -->
                <div class="flex justify-end">
                    <Button
                        @click="handleSave"
                        class="px-6"
                    >
                        <Save class="w-4 h-4" />
                        <span>{{ $t("sis.academicRegulations.saveChanges") }}</span>
                    </Button>
                </div>
            </div>
        </div>

        <!-- Course Details -->
        <div
            v-for="(course, index) in courses"
            :key="index"
            class="flex flex-col gap-4 p-6 bg-surface-0 dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700"
        >
            <!-- <div class="flex items-center gap-2">
                <Pencil class="w-4 h-4 text-primary" />
                <h3 class="text-lg font-semibold text-surface-900 dark:text-surface-0">
                    {{ $t("sis.academicRegulations.courseDetails", { number: index + 1 }) }}
                </h3>
            </div> -->

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <!-- Course Name -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t("sis.academicRegulations.courseName") }}
                    </label>
                    <div class="relative">
                        <FileText class="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                        <InputText
                            v-model="course.name"
                            :placeholder="$t('sis.academicRegulations.courseNamePlaceholder')"
                            class="w-full ps-10"
                        />
                    </div>
                </div>

                <!-- Max Points -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t("sis.academicRegulations.maxPoints") }}
                    </label>
                    <div class="flex items-center gap-2">
                        <InputText
                            v-model.number="course.maxPoints"
                            type="number"
                            min="0"
                            class="flex-1"
                        />
                        <span class="text-sm font-medium text-surface-600 dark:text-surface-400 px-3">
                            {{ $t("sis.academicRegulations.points") }}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
const numberOfCourses = ref(1);
const courses = ref([
    { name: "", maxPoints: 0 }
]);

watch(numberOfCourses, (newValue) => {
    const currentLength = courses.value.length;
    if (newValue > currentLength) {
        // Add new courses
        for (let i = currentLength; i < newValue; i++) {
            courses.value.push({ name: "", maxPoints: 0 });
        }
    } else if (newValue < currentLength) {
        // Remove extra courses
        courses.value = courses.value.slice(0, newValue);
    }
    
    // Set course names based on selection
    if (newValue === 1) {
        courses.value[0].name = "سلوك و مواظبة";
    } else if (newValue === 2) {
        courses.value[0].name = "سلوك";
        courses.value[1].name = "مواظبة";
    }
}, { immediate: true });

const emit = defineEmits(['cancel', 'save']);

const handleCancel = () => {
    emit('cancel');
};

const handleSave = () => {
    emit('save', courses.value);
};
</script>

