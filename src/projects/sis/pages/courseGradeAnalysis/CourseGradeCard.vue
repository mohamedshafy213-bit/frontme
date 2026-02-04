<template>
    <div 
        class="bg-white dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700 shadow-sm overflow-hidden"
        dir="rtl"
    >
        <!-- Course Header -->
        <div class="bg-gradient-to-l from-primary-600 to-primary-500 dark:from-primary-700 dark:to-primary-600 p-3">
            <div class="flex items-center justify-between">
                <div class="flex-1">
                    <h3 class="text-lg font-bold text-white">{{ course.courseName }}</h3>
                    <div class="flex gap-4 text-sm text-white/80 mt-1">
                        <span v-if="course.instructorPrimary">
                            {{ $t("sis.courseGradeAnalysis.card.primaryInstructor") }}: {{ course.instructorPrimary }}
                        </span>
                        <span v-if="course.instructorSecondary">
                            {{ $t("sis.courseGradeAnalysis.card.secondaryInstructor") }}: {{ course.instructorSecondary }}
                        </span>
                    </div>
                </div>
                <div class="bg-white/20 rounded-lg px-4 py-2 text-center">
                    <div class="text-xs text-white/80">{{ $t("sis.courseGradeAnalysis.card.passRate") }}</div>
                    <div class="text-xl font-bold text-white">%{{ course.passRate }}</div>
                </div>
            </div>
        </div>

        <!-- Grade Distribution -->
        <div class="p-4">
            <!-- Table -->
            <table class="w-full border-collapse mb-4">
                <thead>
                    <tr>
                        <th 
                            v-for="grade in gradeOrder" 
                            :key="grade"
                            class="border border-surface-200 dark:border-surface-600 px-2 py-1.5 text-center text-sm font-bold bg-surface-100 dark:bg-surface-700 text-surface-700 dark:text-surface-200"
                        >
                            {{ grade }}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <!-- Counts Row -->
                    <tr>
                        <td 
                            v-for="grade in gradeOrder" 
                            :key="'count-' + grade"
                            class="border border-surface-200 dark:border-surface-600 px-2 py-1.5 text-center text-base font-semibold text-surface-700 dark:text-surface-200"
                        >
                            {{ getGradeCount(grade) }}
                        </td>
                    </tr>
                    <!-- Percentages Row -->
                    <tr>
                        <td 
                            v-for="grade in gradeOrder" 
                            :key="'pct-' + grade"
                            class="border border-surface-200 dark:border-surface-600 px-2 py-1 text-center text-sm font-medium text-surface-500 dark:text-surface-400"
                        >
                            %{{ getGradePercentage(grade) }}
                        </td>
                    </tr>
                </tbody>
            </table>

            <!-- Bar Chart -->
            <div class="flex justify-between h-32 gap-1 border-b border-surface-300 dark:border-surface-600 pb-1">
                <div 
                    v-for="grade in gradeOrder" 
                    :key="'bar-' + grade"
                    class="flex-1 flex flex-col items-center h-full justify-end"
                >
                    <span class="text-xs font-medium text-surface-600 dark:text-surface-300 mb-1">
                        {{ getGradePercentage(grade) > 0 ? `%${getGradePercentage(grade)}` : '' }}
                    </span>
                    <div 
                        class="w-full rounded-t transition-all duration-300"
                        :class="getBarClass(grade)"
                        :style="{ height: getBarHeight(grade) }"
                    ></div>
                </div>
            </div>
            <div class="flex justify-between text-xs font-bold text-surface-600 dark:text-surface-300 mt-1">
                <span v-for="grade in gradeOrder" :key="'label-' + grade" class="flex-1 text-center">
                    {{ grade }}
                </span>
            </div>
        </div>
    </div>
</template>

<script setup>
const props = defineProps({
    course: {
        type: Object,
        required: true,
    },
});

const gradeOrder = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "F"];

const gradeDistributionMap = computed(() => {
    const map = {};
    if (props.course?.gradeDistribution || props.course?.GradeDistribution) {
        const distribution = props.course.gradeDistribution || props.course.GradeDistribution;
        distribution.forEach((item) => {
            const gradeKey = item.grade || item.Grade;
            map[gradeKey] = {
                grade: gradeKey,
                count: Number(item.count ?? item.Count ?? 0),
                percentage: Number(item.percentage ?? item.Percentage ?? 0),
            };
        });
    }
    return map;
});

const getGradeCount = (grade) => {
    return gradeDistributionMap.value[grade]?.count ?? 0;
};

const getGradePercentage = (grade) => {
    return gradeDistributionMap.value[grade]?.percentage ?? 0;
};

const getBarHeight = (grade) => {
    const pct = getGradePercentage(grade);
    const count = getGradeCount(grade);
    const height = Math.max(pct * 0.9, count > 0 ? 5 : 0);
    return `${height}%`;
};

const getBarClass = (grade) => {
    if (grade.startsWith("A")) return "bg-emerald-500 dark:bg-emerald-400";
    if (grade.startsWith("B")) return "bg-blue-500 dark:bg-blue-400";
    if (grade.startsWith("C")) return "bg-amber-500 dark:bg-amber-400";
    if (grade.startsWith("D")) return "bg-orange-500 dark:bg-orange-400";
    if (grade === "F") return "bg-red-500 dark:bg-red-400";
    return "bg-surface-400";
};
</script>

<style scoped>
/* Striped bar pattern matching uploaded image */
.bar-striped {
    background-image: repeating-linear-gradient(
        45deg,
        transparent,
        transparent 2px,
        rgba(255, 255, 255, 0.3) 2px,
        rgba(255, 255, 255, 0.3) 4px
    );
}
</style>
