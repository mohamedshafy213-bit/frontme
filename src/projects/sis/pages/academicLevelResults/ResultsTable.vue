<template>
    <div class="h-full flex flex-col overflow-x-auto bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 shadow-lg relative">
        <!-- Export Button - Fixed top right -->
        <div class="absolute top-4 left-4 z-30 print:hidden">
            <button 
                @click="printTable"
                class="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg shadow-lg transition-all duration-200"
            >
                <Printer class="w-5 h-5" />
                <span>طباعة / PDF</span>
            </button>
        </div>
        
        <!-- Printable Results Table -->
        <div ref="tableContainer" class="min-w-[1400px] p-6 flex flex-col h-full" dir="rtl">
            <!-- Header Section - Fixed at top -->
            <div class="border border-surface-200 dark:border-surface-700 rounded-2xl overflow-hidden shadow-xl bg-white dark:bg-surface-900 flex flex-col flex-1 min-h-0">
                <!-- Single Combined Header Row -->
                <div class="flex border-b border-surface-200 dark:border-surface-700 bg-gradient-to-l from-primary-500 to-primary-600 dark:from-primary-600 dark:to-primary-700 h-16">
                    <!-- Left: Logo -->
                    <div class="w-20 border-s-0 border-e border-white/20 flex items-center justify-center">
                        <div class="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
                            <GraduationCap class="w-6 h-6 text-white" />
                        </div>
                    </div>
                    
                    <!-- Center: Title + Level + Year (Single Row) -->
                    <div class="flex-1 flex items-center justify-center gap-3 px-2 text-center text-white">
                        <h1 class="text-lg font-bold tracking-wide whitespace-nowrap">
                            {{ tableData.meta?.title }}
                        </h1>
                        <span class="text-white/40 text-lg font-light pb-1">|</span>
                        <span class="text-lg font-bold whitespace-nowrap">{{ tableData.meta?.level }}</span>
                        <span class="text-white/40 text-lg font-light pb-1">|</span>
                        <span class="text-sm font-medium bg-white/20 px-2 py-0.5 rounded text-white/90">{{ tableData.meta?.round }}</span>
                        <span class="text-sm font-medium text-white/90 whitespace-nowrap">{{ $t("sis.academicLevelResults.table.academicYearLabel") }} {{ tableData.meta?.academicYear }}</span>
                    </div>
                    
                    <!-- Right: College Info -->
                    <div class="w-48 px-3 border-s border-e-0 border-white/20 text-center flex flex-col justify-center text-white">
                        <div class="font-bold text-base leading-tight">{{ tableData.meta?.collegeName }}</div>
                        <div v-if="tableData.meta?.department" class="text-[10px] opacity-80 mt-0.5">{{ tableData.meta.department }}</div>
                        <div v-if="tableData.meta?.specialRanking" class="text-[10px] font-semibold text-yellow-300 mt-0.5">{{ tableData.meta.specialRanking }}</div>
                    </div>
                </div>

                <!-- Table Section with Sticky Header -->
                <div class="flex-1 overflow-auto min-h-0">
                    <table class="w-full border-collapse">
                        <!-- Subject Groups Header - Sticky -->
                        <thead class="sticky top-0 z-20 bg-white dark:bg-surface-900">
                            <tr>
                                <!-- Student Info Columns (Right side) -->
                                <th 
                                    class="border border-slate-200 dark:border-surface-600 p-3 w-14 text-center font-bold text-slate-700 dark:text-surface-200 bg-slate-100 dark:bg-surface-800 text-base"
                                    rowspan="2"
                                >
                                    {{ $t("sis.academicLevelResults.table.sequence") }}
                                </th>
                                <th 
                                    class="border border-slate-200 dark:border-surface-600 p-3 w-24 text-center font-bold text-slate-700 dark:text-surface-200 bg-slate-100 dark:bg-surface-800 text-base"
                                    rowspan="2"
                                >
                                    {{ $t("sis.academicLevelResults.table.rank") }}
                                </th>
                                <th 
                                    class="border border-slate-200 dark:border-surface-600 p-3 min-w-[180px] text-center font-bold text-slate-700 dark:text-surface-200 bg-slate-100 dark:bg-surface-800 text-base"
                                    rowspan="2"
                                >
                                    {{ $t("sis.academicLevelResults.table.studentName") }}
                                </th>
                                
                                <!-- Subject Group Headers - Unified teal/cyan color scheme -->
                                <th 
                                    v-for="(group, groupIndex) in tableData.subjectGroups" 
                                    :key="group.id"
                                    :colspan="group.subjects.length"
                                    class="border border-slate-300 dark:border-surface-500 p-3 text-center font-bold text-white text-base bg-gradient-to-l from-teal-600 to-teal-500 dark:from-teal-700 dark:to-teal-600"
                                >
                                    {{ group.name }}
                                </th>
                            </tr>
                            
                            <!-- Subject Headers Row -->
                            <tr>
                                <template v-for="(group, groupIndex) in tableData.subjectGroups" :key="'subj-' + group.id">
                                    <th 
                                        v-for="(subject, subjectIndex) in group.subjects" 
                                        :key="subject.code"
                                        class="border border-slate-200 dark:border-surface-600 p-0 w-16 h-44 relative bg-teal-50 dark:bg-teal-950/20"
                                        :class="{ 'border-s-2 border-s-teal-400 dark:border-s-teal-600': subjectIndex === 0 }"
                                    >
                                        <div class="absolute inset-0 flex items-center justify-center">
                                            <span 
                                                class="subject-header-text font-bold text-teal-800 dark:text-teal-200"
                                                :title="subject.name"
                                            >
                                                {{ subject.name }}
                                            </span>
                                        </div>
                                    </th>
                                </template>
                            </tr>
                            
                            <!-- Credit Hours Row -->
                            <tr class="bg-slate-50 dark:bg-surface-800">
                                <td class="border border-slate-200 dark:border-surface-600 p-2.5 text-center font-semibold text-sm text-slate-700 dark:text-surface-200" colspan="3">
                                    {{ $t("sis.academicLevelResults.table.creditHours") }}
                                </td>
                                <template v-for="(group, groupIndex) in tableData.subjectGroups" :key="'credit-' + group.id">
                                    <td 
                                        v-for="(subject, subjectIndex) in group.subjects" 
                                        :key="'credit-' + subject.code"
                                        class="border border-slate-200 dark:border-surface-600 p-2.5 text-center text-sm font-semibold text-slate-600 dark:text-surface-300"
                                        :class="{ 'border-s-2 border-s-teal-400 dark:border-s-teal-600': subjectIndex === 0 }"
                                    >
                                        {{ subject.creditHours ?? '-' }}
                                    </td>
                                </template>
                            </tr>
                            
                            <!-- Max Score Row -->
                            <tr class="bg-slate-100 dark:bg-surface-750">
                                <td class="border border-slate-200 dark:border-surface-600 p-2.5 text-center font-semibold text-sm text-slate-700 dark:text-surface-200" colspan="3">
                                    {{ $t("sis.academicLevelResults.table.maxScore") }}
                                </td>
                                <template v-for="(group, groupIndex) in tableData.subjectGroups" :key="'max-' + group.id">
                                    <td 
                                        v-for="(subject, subjectIndex) in group.subjects" 
                                        :key="'max-' + subject.code"
                                        class="border border-slate-200 dark:border-surface-600 p-2.5 text-center text-sm font-semibold text-slate-600 dark:text-surface-300"
                                        :class="{ 'border-s-2 border-s-teal-400 dark:border-s-teal-600': subjectIndex === 0 }"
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
                                class="transition-all duration-200 ease-out group"
                                :class="[
                                    index % 2 === 0 
                                        ? 'bg-white dark:bg-surface-900' 
                                        : 'bg-slate-50/80 dark:bg-surface-800/60',
                                    'hover:bg-teal-50 dark:hover:bg-teal-950/20 hover:shadow-sm'
                                ]"
                            >
                                <!-- Student Info -->
                                <td class="border border-slate-200 dark:border-surface-600 p-3 text-center font-bold text-base text-slate-700 dark:text-surface-200">
                                    {{ student.sequence }}
                                </td>
                                <td class="border border-slate-200 dark:border-surface-600 p-3 text-center text-base text-slate-600 dark:text-surface-300">
                                    {{ student.rank }}
                                </td>
                                <td class="border border-slate-200 dark:border-surface-600 p-3 text-right font-semibold text-base text-slate-800 dark:text-white min-w-[180px] whitespace-normal leading-relaxed">
                                    {{ student.nameAr }}
                                </td>
                                
                                <!-- Scores -->
                                <template v-for="(group, groupIndex) in tableData.subjectGroups" :key="'score-' + group.id + '-' + student.id">
                                    <td 
                                        v-for="(subject, subjectIndex) in group.subjects" 
                                        :key="'score-' + subject.code + '-' + student.id"
                                        class="border border-slate-200 dark:border-surface-600 p-2.5 text-center"
                                        :class="[
                                            { 'border-s-2 border-s-teal-400 dark:border-s-teal-600': subjectIndex === 0 },
                                            getCellClass(student.scores[subject.code])
                                        ]"
                                    >
                                        <template v-if="student.scores[subject.code]?.na">
                                            <span class="text-xs text-slate-400 dark:text-surface-500 italic">
                                                {{ $t("sis.academicLevelResults.table.accordingToSpecialization") }}
                                            </span>
                                        </template>
                                        <template v-else-if="student.scores[subject.code]">
                                            <div class="flex flex-col gap-0.5">
                                                <span v-if="student.scores[subject.code].numeric !== null" class="text-base font-medium text-slate-700 dark:text-surface-200">
                                                    {{ formatScore(student.scores[subject.code].numeric) }}
                                                </span>
                                                <span v-if="student.scores[subject.code].letter" class="text-sm" :class="getLetterClass(student.scores[subject.code].letter)">
                                                    {{ student.scores[subject.code].letter }}
                                                </span>
                                            </div>
                                        </template>
                                        <template v-else>
                                            <span class="text-slate-400 dark:text-surface-500">-</span>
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

// Refs
const tableContainer = ref(null);

// Print table function - opens browser print dialog
// User can save as PDF from the print dialog
const printTable = () => {
    if (!tableContainer.value) return;
    
    // Create a new window with just the table content
    const printContent = tableContainer.value.innerHTML;
    const printWindow = window.open('', '_blank', 'width=1200,height=800');
    
    if (!printWindow) {
        alert('يرجى السماح بالنوافذ المنبثقة للطباعة');
        return;
    }
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
            <meta charset="UTF-8">
            <title>${tableData.value.meta?.title || 'نتائج المستوى الأكاديمي'}</title>
            <style>
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }
                body {
                    font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
                    direction: rtl;
                    padding: 20px;
                    background: white;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 11px;
                }
                th, td {
                    border: 1px solid #d1d5db;
                    padding: 6px 4px;
                    text-align: center;
                    vertical-align: middle;
                }
                thead th {
                    background: #0d9488;
                    color: white;
                    font-weight: bold;
                }
                thead tr:nth-child(2) th {
                    background: #f0fdfa;
                    color: #115e59;
                }
                tbody tr:nth-child(even) {
                    background: #f8fafc;
                }
                .subject-header-text {
                    writing-mode: vertical-lr;
                    transform: rotate(-180deg);
                    font-size: 10px;
                    font-weight: bold;
                }
                .header-row {
                    background: linear-gradient(to left, #0ea5e9, #0d9488);
                    color: white;
                    padding: 15px;
                    border-radius: 8px 8px 0 0;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .header-title {
                    font-size: 18px;
                    font-weight: bold;
                }
                .header-badges {
                    display: flex;
                    gap: 10px;
                }
                .badge {
                    background: rgba(255,255,255,0.2);
                    padding: 4px 12px;
                    border-radius: 20px;
                    font-size: 12px;
                }
                @media print {
                    body { padding: 0; }
                    @page { 
                        size: A3 landscape; 
                        margin: 10mm;
                    }
                }
            </style>
        </head>
        <body>
            ${printContent}
        </body>
        </html>
    `);
    
    printWindow.document.close();
    
    // Wait for content to load then print
    printWindow.onload = () => {
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 250);
    };
};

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
    if (scoreData.na) return 'bg-slate-100 dark:bg-surface-800';
    return '';
};

// Get letter grade class for coloring - clean, professional colors
const getLetterClass = (letter) => {
    if (!letter) return '';
    if (letter.startsWith('A')) return 'text-emerald-600 dark:text-emerald-400 font-bold';
    if (letter.startsWith('B')) return 'text-blue-600 dark:text-blue-400 font-semibold';
    if (letter.startsWith('C')) return 'text-amber-600 dark:text-amber-400 font-medium';
    if (letter.startsWith('D')) return 'text-orange-600 dark:text-orange-400 font-medium';
    if (letter === 'F' || letter === 'راسب') return 'text-red-600 dark:text-red-400 font-bold';
    if (letter === 'ناجح') return 'text-emerald-600 dark:text-emerald-400 font-bold';
    return 'text-slate-600 dark:text-surface-300';
};
</script>

<style scoped>
/* Subject header vertical text */
.subject-header-text {
    font-size: 13px;
    writing-mode: vertical-lr;
    transform: rotate(-180deg);
    max-height: 160px;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.4;
    white-space: nowrap;
    letter-spacing: 0.3px;
}

/* Table base styles */
table {
    font-size: 14px;
}

th, td {
    vertical-align: middle;
}

/* Sticky header styles */
thead th {
    position: sticky;
    top: 0;
    z-index: 10;
}

/* Ensure sticky header rows stack properly */
thead tr:first-child th {
    top: 0;
}

thead tr:nth-child(2) th {
    top: 48px; /* Adjust based on first row height */
}

thead tr:nth-child(3) td,
thead tr:nth-child(4) td {
    position: sticky;
    z-index: 10;
    top: 224px; /* Below subject header rows */
}

/* Smooth row hover effect */
tbody tr {
    transform: translateZ(0);
}

tbody tr:hover {
    transform: scale(1.001);
}

/* Print styles */
@media print {
    .min-w-\[1400px\] {
        min-width: auto;
    }
    
    .shadow-lg, .shadow-xl {
        box-shadow: none;
    }
    
    .rounded-2xl {
        border-radius: 0;
    }
}
</style>
