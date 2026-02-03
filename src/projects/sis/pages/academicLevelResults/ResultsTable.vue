<template>
    <div class="h-full overflow-auto bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700">
        <!-- Printable Results Table -->
        <div class="min-w-[1400px] p-4" dir="rtl">
            <!-- Header Section -->
            <div class="border-2 border-surface-800 dark:border-surface-300 mb-4">
                <!-- Top Header Row -->
                <div class="flex border-b-2 border-surface-800 dark:border-surface-300">
                    <!-- Left: Logo placeholder -->
                    <div class="w-24 p-2 border-s-0 border-e-2 border-surface-800 dark:border-surface-300 flex items-center justify-center">
                        <div class="w-16 h-16 bg-surface-200 dark:bg-surface-700 rounded-full flex items-center justify-center">
                            <GraduationCap class="w-8 h-8 text-surface-600 dark:text-surface-400" />
                        </div>
                    </div>
                    
                    <!-- Center: Title -->
                    <div class="flex-1 flex flex-col items-center justify-center p-2 text-center">
                        <h1 class="text-lg font-bold text-surface-900 dark:text-white">
                            {{ tableData.meta?.title }}
                        </h1>
                        <div class="flex gap-4 text-sm text-surface-700 dark:text-surface-300 mt-1">
                            <span>{{ tableData.meta?.round }}</span>
                            <span>{{ $t("sis.academicLevelResults.table.academicYearLabel") }} {{ tableData.meta?.academicYear }}</span>
                        </div>
                    </div>
                    
                    <!-- Right: College Info -->
                    <div class="w-48 p-2 border-s-2 border-e-0 border-surface-800 dark:border-surface-300 text-center">
                        <div class="font-bold text-surface-900 dark:text-white">{{ tableData.meta?.collegeName }}</div>
                        <div v-if="tableData.meta?.department" class="text-sm text-surface-600 dark:text-surface-400">{{ tableData.meta.department }}</div>
                        <div v-if="tableData.meta?.specialRanking" class="text-xs text-surface-500 dark:text-surface-500 mt-1">{{ tableData.meta.specialRanking }}</div>
                    </div>
                </div>
                
                <!-- Secondary Header: Level info -->
                <div class="flex border-b-2 border-surface-800 dark:border-surface-300 bg-surface-100 dark:bg-surface-800">
                    <div class="flex-1 p-2 text-center font-semibold text-surface-800 dark:text-surface-200">
                        {{ tableData.meta?.level }}
                    </div>
                </div>

                <!-- Table Section -->
                <div class="overflow-x-auto">
                    <table class="w-full border-collapse text-xs">
                        <!-- Subject Groups Header -->
                        <thead>
                            <tr class="bg-white dark:bg-surface-900">
                                <!-- Student Info Columns (Right side) -->
                                <th 
                                    class="border border-surface-400 dark:border-surface-600 p-1 w-10 text-center font-bold"
                                    rowspan="2"
                                >
                                    {{ $t("sis.academicLevelResults.table.sequence") }}
                                </th>
                                <th 
                                    class="border border-surface-400 dark:border-surface-600 p-1 w-16 text-center font-bold"
                                    rowspan="2"
                                >
                                    {{ $t("sis.academicLevelResults.table.rank") }}
                                </th>
                                <th 
                                    class="border border-surface-400 dark:border-surface-600 p-1 w-48 text-center font-bold"
                                    rowspan="2"
                                >
                                    {{ $t("sis.academicLevelResults.table.studentName") }}
                                </th>
                                
                                <!-- Subject Group Headers -->
                                <th 
                                    v-for="group in tableData.subjectGroups" 
                                    :key="group.id"
                                    :colspan="group.subjects.length"
                                    class="border-2 border-surface-600 dark:border-surface-400 p-1 text-center font-bold bg-surface-300 dark:bg-surface-600"
                                >
                                    {{ group.name }}
                                </th>
                            </tr>
                            
                            <!-- Subject Headers Row -->
                            <tr class="bg-surface-100 dark:bg-surface-800">
                                <template v-for="group in tableData.subjectGroups" :key="'subj-' + group.id">
                                    <th 
                                        v-for="subject in group.subjects" 
                                        :key="subject.code"
                                        class="border border-surface-400 dark:border-surface-600 p-0 w-16 h-48 relative"
                                        :class="{ 'border-s-2 border-surface-600 dark:border-surface-400': subject === group.subjects[0] }"
                                    >
                                        <div class="absolute inset-0 flex items-center justify-center">
                                            <span 
                                                class="transform -rotate-90 whitespace-nowrap text-[9px] font-medium origin-center block"
                                                :title="subject.name"
                                            >
                                                {{ subject.name }}
                                            </span>
                                        </div>
                                    </th>
                                </template>
                            </tr>
                            
                            <!-- Credit Hours Row -->
                            <tr class="bg-white dark:bg-surface-900">
                                <td class="border border-surface-400 dark:border-surface-600 p-1 text-center font-medium text-[10px] dark:text-white" colspan="3">
                                    {{ $t("sis.academicLevelResults.table.creditHours") }}
                                </td>
                                <template v-for="group in tableData.subjectGroups" :key="'credit-' + group.id">
                                    <td 
                                        v-for="subject in group.subjects" 
                                        :key="'credit-' + subject.code"
                                        class="border border-surface-400 dark:border-surface-600 p-1 text-center text-[10px] dark:text-white"
                                        :class="{ 'border-s-2 border-surface-600 dark:border-surface-400': subject === group.subjects[0] }"
                                    >
                                        {{ subject.creditHours ?? '-' }}
                                    </td>
                                </template>
                            </tr>
                            
                            <!-- Max Score Row -->
                            <tr class="bg-surface-100 dark:bg-surface-800">
                                <td class="border border-surface-400 dark:border-surface-600 p-1 text-center font-medium text-[10px] dark:text-white" colspan="3">
                                    {{ $t("sis.academicLevelResults.table.maxScore") }}
                                </td>
                                <template v-for="group in tableData.subjectGroups" :key="'max-' + group.id">
                                    <td 
                                        v-for="subject in group.subjects" 
                                        :key="'max-' + subject.code"
                                        class="border border-surface-400 dark:border-surface-600 p-1 text-center text-[10px] dark:text-white"
                                        :class="{ 'border-s-2 border-surface-600 dark:border-surface-400': subject === group.subjects[0] }"
                                    >
                                        {{ subject.maxScore ?? '-' }}
                                    </td>
                                </template>
                            </tr>
                        </thead>
                        
                        <!-- Student Data Rows -->
                        <tbody>
                            <tr 
                                v-for="(student, index) in tableData.students" 
                                :key="student.id"
                                :class="[
                                    index % 2 === 0 ? 'bg-white dark:bg-surface-900' : 'bg-surface-100 dark:bg-surface-800',
                                    'hover:bg-surface-100 dark:hover:bg-surface-700'
                                ]"
                            >
                                <!-- Student Info -->
                                <td class="border border-surface-400 dark:border-surface-600 p-1 text-center dark:text-white">
                                    {{ student.sequence }}
                                </td>
                                <td class="border border-surface-400 dark:border-surface-600 p-1 text-center text-[10px] dark:text-white">
                                    {{ student.rank }}
                                </td>
                                <td class="border border-surface-400 dark:border-surface-600 p-1 text-right font-medium dark:text-white">
                                    {{ student.nameAr }}
                                </td>
                                
                                <!-- Scores -->
                                <template v-for="group in tableData.subjectGroups" :key="'score-' + group.id + '-' + student.id">
                                    <td 
                                        v-for="subject in group.subjects" 
                                        :key="'score-' + subject.code + '-' + student.id"
                                        class="border border-surface-400 dark:border-surface-600 p-1 text-center dark:text-white"
                                        :class="[
                                            { 'border-s-2 border-surface-600 dark:border-surface-400': subject === group.subjects[0] },
                                            getCellClass(student.scores[subject.code])
                                        ]"
                                    >
                                        <template v-if="student.scores[subject.code]?.na">
                                            <span class="text-[8px] text-surface-400 dark:text-surface-300">
                                                {{ $t("sis.academicLevelResults.table.accordingToSpecialization") }}
                                            </span>
                                        </template>
                                        <template v-else-if="student.scores[subject.code]">
                                            <div class="flex flex-col">
                                                <span v-if="student.scores[subject.code].numeric !== null" class="text-[10px] dark:text-white">
                                                    {{ formatScore(student.scores[subject.code].numeric) }}
                                                </span>
                                                <span v-if="student.scores[subject.code].letter" class="text-[10px] font-semibold" :class="getLetterClass(student.scores[subject.code].letter)">
                                                    {{ student.scores[subject.code].letter }}
                                                </span>
                                            </div>
                                        </template>
                                        <template v-else>
                                            <span class="dark:text-white">-</span>
                                        </template>
                                    </td>
                                </template>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
const props = defineProps({
    data: {
        type: Object,
        required: true,
    },
});

// Extract data from API response structure (handles both singleObject wrapper and direct data)
const tableData = computed(() => {
    if (props.data?.singleObject) {
        return props.data.singleObject;
    }
    return props.data;
});

// Format numeric score
const formatScore = (score) => {
    if (score === null || score === undefined) return '-';
    // Format GPA with 2 decimal places
    if (typeof score === 'number' && score < 10) {
        return score.toFixed(2);
    }
    return score;
};

// Get cell class based on score
const getCellClass = (scoreData) => {
    if (!scoreData) return '';
    if (scoreData.na) return 'bg-surface-200 dark:bg-surface-700';
    return '';
};

// Get letter grade class for coloring
const getLetterClass = (letter) => {
    if (!letter) return '';
    if (letter.startsWith('A')) return 'text-green-600 dark:text-green-400';
    if (letter.startsWith('B')) return 'text-blue-600 dark:text-blue-400';
    if (letter.startsWith('C')) return 'text-yellow-600 dark:text-yellow-400';
    if (letter.startsWith('D')) return 'text-orange-600 dark:text-orange-400';
    if (letter === 'F' || letter === 'راسب') return 'text-red-600 dark:text-red-400';
    if (letter === 'ناجح') return 'text-green-600 dark:text-green-400';
    return '';
};
</script>

<style scoped>
/* Custom styles for the results table */
table {
    font-size: 11px;
}

th, td {
    vertical-align: middle;
}

/* Rotate text for subject headers */
.transform.-rotate-90 {
    font-weight: bold;
    font-size: 13px;
    writing-mode: vertical-lr;
    transform: rotate(-90deg);
    max-height: 192px;
    max-width: 160px;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.2;
    white-space: nowrap;      /* يمنع النزول لسطر جديد */
}

/* Print styles */
@media print {
    .min-w-\[1400px\] {
        min-width: auto;
    }
}
</style>
