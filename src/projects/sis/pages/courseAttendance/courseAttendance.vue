<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <LoadingSection class="min-w-80 h-full" v-if="loading" />

        <div v-else-if="courseDetails" class="flex flex-col gap-4 h-full">
            <!-- Details Section -->
            <div
                class="flex flex-col gap-1 rounded-2xl bg-surface-0 dark:bg-surface-900 py-4 px-4"
            >
                <div class="flex justify-between items-start gap-4">
                    <!-- Left Side: Course and Teacher -->
                    <div class="flex flex-col gap-2">
                        <!-- Course Name -->
                        <div class="flex gap-2 items-center">
                            <Book class="w-6 h-6 text-black dark:text-white" />
                            <span class="text-2xl font-bold dark:text-white">
                                {{ courseDetails.courseName || courseDetails.name || "-" }}
                            </span>
                        </div>
                        
                        <!-- Teacher Name -->
                        <div class="flex gap-2 items-center">
                            <User class="w-5 h-5 text-surface-500 dark:text-surface-400" />
                            <span class="text-lg text-surface-700 dark:text-surface-300">
                                {{ courseDetails.teacherName || courseDetails.teacher || "-" }}
                            </span>
                        </div>
                    </div>
                    
                    <!-- Separator Line -->
                    <div class="w-px h-full bg-surface-300 dark:bg-surface-700 mx-4"></div>
                    
                    <!-- Right Side: Date, Period, Sections -->
                    <div class="flex flex-col gap-2 flex-1">
                        <!-- Date -->
                        <div class="flex gap-2 items-center">
                            <Calendar class="w-5 h-5 text-surface-500 dark:text-surface-400" />
                            <span class="text-sm text-surface-600 dark:text-surface-400">
                                {{ courseDetails.date || "-" }}
                            </span>
                        </div>
                        <!-- Period -->
                        <div class="flex gap-2 items-center">
                            <Clock class="w-5 h-5 text-surface-500 dark:text-surface-400" />
                            <span class="text-sm text-surface-600 dark:text-surface-400">
                                {{ courseDetails.periodName || courseDetails.period || "-" }}
                            </span>
                        </div>
                        <!-- Sections -->
                        <div class="flex gap-2 items-center">
                            <Users class="w-5 h-5 text-surface-500 dark:text-surface-400" />
                            <span class="text-sm text-surface-600 dark:text-surface-400">
                                {{ courseDetails.sectionsAttendant || courseDetails.sections || "-" }}
                            </span>
                        </div>
                    </div>
                    
                    <!-- Button - Only show if not fitness course -->
                    <div v-if="!isFitness" class="flex items-start gap-2">
                        <Button 
                            @click="openVirtualClassroom" 
                            class="gap-2 bg-green-500! border-none! text-white! hover:bg-green-600! hover:text-white!"
                        >
                            <Eye class="w-4 h-4" />
                            <span>{{ $t("sis.courseAttendance.virtualClassroom") || "Virtual Classroom" }}</span>
                        </Button>
                        <Button 
                            v-if="attendance.length === 0"
                            @click="loadAttendance" 
                            :loading="attendanceLoading"
                            class="gap-2"
                        >
                            <Download class="w-4 h-4" />
                            <span>{{ $t("sis.courseAttendance.registerAttendance") || "تسجيل الحضور" }}</span>
                        </Button>
                        <Button 
                            v-else
                            @click="saveAllAttendance"
                            :disabled="!hasChanges"
                            :loading="savingAll"
                            class="gap-2"
                        >
                            <Save class="w-4 h-4" />
                            <span>{{ $t("sis.courseAttendance.saveAll") || "حفظ التمام" }}</span>
                        </Button>
                    </div>
                </div>
            </div>

            <!-- Tabs for Fitness Courses -->
            <Tabs v-if="isFitness" :value="activeTab" class="flex flex-col flex-1 overflow-hidden">
                <div class="bg-surface-0 dark:bg-surface-900 shrink-0">
                    <TabList>
                        <Tab value="attendance" @click="activeTab = 'attendance'">
                            <div class="flex items-center gap-2">
                                <Users class="w-4 h-4" />
                                <span>{{ $t("sis.courseAttendance.attendance") || "الحضور والغياب" }}</span>
                            </div>
                        </Tab>
                        <Tab value="fitness" @click="activeTab = 'fitness'">
                            <div class="flex items-center gap-2">
                                <Activity class="w-4 h-4" />
                                <span>{{ $t("sis.courseAttendance.fitnessExercises") || "تمارين اللياقة" }}</span>
                            </div>
                        </Tab>
                    </TabList>
                </div>

                <TabPanels class="flex-1 overflow-hidden">
                    <!-- Attendance Tab -->
                    <TabPanel value="attendance" class="h-full flex flex-col">
                        <div class="flex items-start gap-2 mb-4">
                            <Button 
                                v-if="!isFitness"
                                @click="openVirtualClassroom" 
                                class="gap-2 bg-green-500! border-none! text-white! hover:bg-green-600! hover:text-white!"
                            >
                                <Eye class="w-4 h-4" />
                                <span>{{ $t("sis.courseAttendance.virtualClassroom") || "Virtual Classroom" }}</span>
                            </Button>
                            <Button 
                                v-if="attendance.length === 0"
                                @click="loadAttendance" 
                                :loading="attendanceLoading"
                                class="gap-2"
                            >
                                <Download class="w-4 h-4" />
                                <span>{{ $t("sis.courseAttendance.registerAttendance") || "تسجيل الحضور" }}</span>
                            </Button>
                            <Button 
                                v-else
                                @click="saveAllAttendance"
                                :disabled="!hasChanges"
                                :loading="savingAll"
                                class="gap-2"
                            >
                                <Save class="w-4 h-4" />
                                <span>{{ $t("sis.courseAttendance.saveAll") || "حفظ التمام" }}</span>
                            </Button>
                        </div>
                        
                        <!-- Attendance Table -->
                        <div class="flex flex-col gap-4 h-full rounded-2xl bg-surface-0 dark:bg-surface-900 p-4">
                            <LoadingSection v-if="attendanceLoading" />
                            <div
                                v-else-if="attendance.length === 0"
                                class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
                            >
                                <div class="flex flex-col gap-4 items-center">
                                    <Users class="w-10 h-10 text-surface-500" />
                                    <h1 class="text-2xl font-bold dark:text-white">
                                        {{ $t("sis.courseAttendance.noAttendance") || "No Attendance Data" }}
                                    </h1>
                                    <p class="text-sm text-surface-500 dark:text-surface-400">
                                        {{ $t("sis.courseAttendance.noAttendanceDescription") || "Click the button above to load attendance data" }}
                                    </p>
                                </div>
                            </div>
                            <DataTable v-else class="w-full h-full" :value="attendance">
                                <Column field="studentName" :header="$t('sis.courseAttendance.studentName') || 'Student Name'"></Column>
                                <Column field="attendanceStatus" :header="$t('sis.courseAttendance.attendanceStatus') || 'Status'">
                                    <template #body="{ data }">
                                        <div class="flex gap-2 items-center flex-wrap">
                                            <SelectButton
                                                :modelValue="data.isPresent ? 'Present' : 'Absent'"
                                                :options="attendanceToggleOptions"
                                                optionLabel="label"
                                                optionValue="value"
                                                @update:modelValue="(value) => toggleAttendanceStatus(data, value === 'Present')"
                                                class="h-9"
                                            />
                                            <div v-if="!data.isPresent" class="flex gap-2 items-center flex-wrap">
                                                <Select
                                                    v-model="data.attendanceCodeId"
                                                    :options="absenceStatusOptions"
                                                    optionLabel="name"
                                                    optionValue="id"
                                                    class="w-40"
                                                    :placeholder="$t('sis.courseAttendance.selectAbsenceStatus') || 'Select Status'"
                                                    @change="markAsChanged(data)"
                                                />
                                            </div>
                                        </div>
                                    </template>
                                </Column>
                                <Column field="attendanceDate" :header="$t('sis.courseAttendance.attendanceDate') || 'Date'">
                                    <template #body>
                                        {{ courseDetails?.date || "-" }}
                                    </template>
                                </Column>
                                <Column field="notes" :header="$t('sis.courseAttendance.notes') || 'Notes'">
                                    <template #body="{ data }">
                                        {{ data.notes || "-" }}
                                    </template>
                                </Column>
                            </DataTable>
                        </div>
                    </TabPanel>

                    <!-- Fitness Exercises Tab -->
                    <TabPanel value="fitness" class="h-full flex flex-col">
                        <div class="flex items-start gap-2 mb-4">
                            <Button 
                                v-if="attendance.length === 0"
                                @click="loadAttendance" 
                                :loading="attendanceLoading"
                                class="gap-2"
                            >
                                <Download class="w-4 h-4" />
                                <span>{{ $t("sis.courseAttendance.loadStudents") || "جلب الطلاب" }}</span>
                            </Button>
                            <Button 
                                v-else-if="hasFitnessChanges"
                                @click="saveFitnessScores"
                                :loading="savingFitness"
                                class="gap-2"
                            >
                                <Save class="w-4 h-4" />
                                <span>{{ $t("sis.courseAttendance.saveFitnessScores") || "حفظ درجات التمارين" }}</span>
                            </Button>
                        </div>

                        <!-- Fitness Exercises Table -->
                        <div class="flex flex-col gap-4 h-full rounded-2xl bg-surface-0 dark:bg-surface-900 p-4">
                            <LoadingSection v-if="fitnessLoading" />
                            <div
                                v-else-if="allStudentsForFitness.length === 0"
                                class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
                            >
                                <div class="flex flex-col gap-4 items-center">
                                    <Activity class="w-10 h-10 text-surface-500" />
                                    <h1 class="text-2xl font-bold dark:text-white">
                                        {{ $t("sis.courseAttendance.noStudents") || "لا يوجد طلاب" }}
                                    </h1>
                                    <p class="text-sm text-surface-500 dark:text-surface-400">
                                        {{ $t("sis.courseAttendance.noStudentsDescription") || "يجب تسجيل الحضور أولاً في تبويب الحضور والغياب" }}
                                    </p>
                                </div>
                            </div>
                            <div v-else class="overflow-auto">
                                <DataTable class="w-full" :value="allStudentsForFitness" scrollable scrollHeight="flex">
                                    <Column field="studentName" :header="$t('sis.courseAttendance.studentName') || 'Student Name'" frozen></Column>
                                    <Column field="attendanceStatus" :header="$t('sis.courseAttendance.attendanceStatus') || 'تمام'">
                                        <template #body="{ data }">
                                            <div class="flex items-center gap-2">
                                                <span 
                                                    :class="[
                                                        'px-2 py-1 rounded text-sm font-medium',
                                                        data.isPresent 
                                                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                                                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                    ]"
                                                >
                                                    {{ data.isPresent 
                                                        ? ($t('sis.courseAttendance.present') || 'Present' || 'حاضر')
                                                        : ($t('sis.courseAttendance.absent') || 'Absent' || 'غائب')
                                                    }}
                                                </span>
                                            </div>
                                        </template>
                                    </Column>
                                    <Column 
                                        v-for="exercise in exercises" 
                                        :key="exercise.id"
                                        :field="`exercise_${exercise.id}`"
                                        :header="currentLocale === 'ar' ? exercise.titleAr : exercise.titleEn"
                                    >
                                        <template #body="{ data }">
                                            <InputNumber
                                                v-model="data.fitnessScores[exercise.id]"
                                                :min="0"
                                                :max="exercise.maxDegree"
                                                :useGrouping="false"
                                                :minFractionDigits="0"
                                                :maxFractionDigits="2"
                                                :disabled="!data.isPresent"
                                                inputClass="w-full"
                                                @update:modelValue="markFitnessAsChanged(data, exercise.id)"
                                            />
                                        </template>
                                    </Column>
                                </DataTable>
                            </div>
                        </div>
                    </TabPanel>
                </TabPanels>
            </Tabs>

            <!-- Regular Attendance Table (for non-fitness courses) -->
            <div v-else class="flex flex-col gap-4 h-full rounded-2xl bg-surface-0 dark:bg-surface-900 p-4">
                <LoadingSection v-if="attendanceLoading" />
                <div
                    v-else-if="attendance.length === 0"
                    class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
                >
                    <div class="flex flex-col gap-4 items-center">
                        <Users class="w-10 h-10 text-surface-500" />
                        <h1 class="text-2xl font-bold dark:text-white">
                            {{ $t("sis.courseAttendance.noAttendance") || "No Attendance Data" }}
                        </h1>
                        <p class="text-sm text-surface-500 dark:text-surface-400">
                            {{ $t("sis.courseAttendance.noAttendanceDescription") || "Click the button above to load attendance data" }}
                        </p>
                    </div>
                </div>
                <DataTable v-else class="w-full h-full" :value="attendance">
                    <Column field="studentName" :header="$t('sis.courseAttendance.studentName') || 'Student Name'"></Column>
                    <Column field="attendanceStatus" :header="$t('sis.courseAttendance.attendanceStatus') || 'Status'">
                        <template #body="{ data }">
                            <div class="flex gap-2 items-center flex-wrap">
                                <SelectButton
                                    :modelValue="data.isPresent ? 'Present' : 'Absent'"
                                    :options="attendanceToggleOptions"
                                    optionLabel="label"
                                    optionValue="value"
                                    @update:modelValue="(value) => toggleAttendanceStatus(data, value === 'Present')"
                                    class="h-9"
                                />
                                <div v-if="!data.isPresent" class="flex gap-2 items-center flex-wrap">
                                    <Select
                                        v-model="data.attendanceCodeId"
                                        :options="absenceStatusOptions"
                                        optionLabel="name"
                                        optionValue="id"
                                        class="w-40"
                                        :placeholder="$t('sis.courseAttendance.selectAbsenceStatus') || 'Select Status'"
                                        @change="markAsChanged(data)"
                                    />
                                </div>
                            </div>
                        </template>
                    </Column>
                    <Column field="attendanceDate" :header="$t('sis.courseAttendance.attendanceDate') || 'Date'">
                        <template #body>
                            {{ courseDetails?.date || "-" }}
                        </template>
                    </Column>
                    <Column field="notes" :header="$t('sis.courseAttendance.notes') || 'Notes'">
                        <template #body="{ data }">
                            {{ data.notes || "-" }}
                        </template>
                    </Column>
                </DataTable>
            </div>
        </div>

        <!-- No Course State -->
        <div
            v-else
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
        >
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.courseAttendance.courseNotFound") || "Course Not Found" }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.courseAttendance.courseNotFoundDescription") || "The requested course could not be found" }}
                </p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useCourseAttendanceStore } from "@/projects/sis/stores/courseAttendanceStore";
import { apiGet } from "@/utilities/fetchApi";
import apiClient from "@/utilities/apiClient";
import { 
    Book, 
    User, 
    Calendar, 
    Clock, 
    Users, 
    Eye, 
    Download, 
    Save, 
    OctagonX,
    Activity
} from 'lucide-vue-next';

const route = useRoute();
const courseAttendanceStore = useCourseAttendanceStore();
const { t, locale } = useI18n();

const courseDetails = ref(null);
const attendance = computed(() => courseAttendanceStore.attendance);
const loading = computed(() => courseAttendanceStore.loading);
const attendanceLoading = computed(() => courseAttendanceStore.attendanceLoading);

// Fitness course state
const isFitness = computed(() => courseDetails.value?.is_Fitness === true || courseDetails.value?.isFitness === true);
const activeTab = ref("attendance");
const exercises = ref([]);
const fitnessLoading = ref(false);
const savingFitness = ref(false);
const fitnessChanges = ref(new Map()); // Map of studentId -> Set of exerciseIds

// Current locale
const currentLocale = computed(() => locale.value || localStorage.getItem("selectedLocale") || "ar");

// Save all state
const savingAll = ref(false);
const hasChanges = ref(false);
const changedStudents = ref(new Set());

// All students for fitness table (with attendance status)
const allStudentsForFitness = computed(() => {
    return attendance.value.map(student => {
        // Initialize fitnessScores if not exists
        if (!student.fitnessScores) {
            student.fitnessScores = {};
        }
        return student;
    });
});

// Check if there are fitness changes
const hasFitnessChanges = computed(() => fitnessChanges.value.size > 0);

// Attendance toggle options for SelectButton
const attendanceToggleOptions = computed(() => [
    {
        label: t("sis.courseAttendance.present") || "Present",
        value: "Present",
    },
    {
        label: t("sis.courseAttendance.absent") || "Absent",
        value: "Absent",
    },
]);

// Absence status options (only with isPresence = false or is_presence = false)
const absenceStatusOptions = computed(() => {
    return courseAttendanceStore.absenceStatuses.filter(status => 
        (status.isPresence === false || status.is_presence === false) && 
        status.isPresence !== true && 
        status.is_presence !== true
    );
});

// Get courseSectionMeetingId from route params (route uses courseId but it's actually courseSectionMeetingId)
const courseSectionMeetingId = computed(() => route.params.id || route.params.courseId || route.params.courseSectionMeetingId);

// Fetch course details
const fetchCourseDetails = async () => {
    if (!courseSectionMeetingId.value) return;
    try {
        const details = await courseAttendanceStore.getCourseAttendanceDetails(courseSectionMeetingId.value);
        courseDetails.value = details;
        
        // If fitness course, load exercises
        if (isFitness.value) {
            await fetchExercises();
        }
    } catch (error) {
        console.error("Error fetching course details:", error);
        courseDetails.value = null;
    }
};

// Fetch fitness exercises
const fetchExercises = async () => {
    fitnessLoading.value = true;
    try {
        const response = await apiClient.get("/sis_api/api/fitness/exercises");
        const exercisesList = response.data.objects || [];
        // Sort by sortOrder
        exercises.value = exercisesList.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    } catch (error) {
        console.error("Error fetching exercises:", error);
        exercises.value = [];
    } finally {
        fitnessLoading.value = false;
    }
};

// Load attendance data
const loadAttendance = async () => {
    if (!courseSectionMeetingId.value || !courseDetails.value?.courseId) return;
    
    try {
        await courseAttendanceStore.getAbsenceStatuses();
        await courseAttendanceStore.createAttendancePeriodsForAllStudentEnrollments(
            courseSectionMeetingId.value,
            courseDetails.value.courseId
        );
        // Reset changes tracking
        hasChanges.value = false;
        changedStudents.value.clear();
        
        // Initialize fitness scores for present students
        if (isFitness.value) {
            attendance.value.forEach(student => {
                if (student.isPresent && !student.fitnessScores) {
                    student.fitnessScores = {};
                }
            });
        }
    } catch (error) {
        console.error("Error loading attendance:", error);
    }
};

// Get default presence attendance code
const defaultPresenceCode = computed(() => {
    return courseAttendanceStore.absenceStatuses.find(status => status.isPresence === true || status.is_presence === true);
});

// Toggle attendance status
const toggleAttendanceStatus = (student, isPresent) => {
    student.isPresent = isPresent;
    student.isAbsent = !isPresent;
    student.attendanceStatus = isPresent ? "Present" : "Absent";
    
    // If toggled to present, set to default presence code
    if (isPresent) {
        student.attendanceCodeId = defaultPresenceCode.value?.id || null;
    } else {
        // Initialize absenceStatusId if not set
        if (!student.attendanceCodeId && absenceStatusOptions.value.length > 0) {
            student.attendanceCodeId = absenceStatusOptions.value[0].id;
        }
    }
    
    markAsChanged(student);
};

// Mark student as changed
const markAsChanged = (student) => {
    changedStudents.value.add(student.id);
    hasChanges.value = changedStudents.value.size > 0;
};

// Save all attendance
const saveAllAttendance = async () => {
    if (!courseSectionMeetingId.value || !hasChanges.value) return;
    
    savingAll.value = true;
    try {
        const studentsToSave = attendance.value.filter(s => changedStudents.value.has(s.id));
        
        for (const student of studentsToSave) {
            // Ensure attendanceCodeId is set
            if (!student.attendanceCodeId) {
                if (student.isPresent && defaultPresenceCode.value) {
                    student.attendanceCodeId = defaultPresenceCode.value.id;
                } else if (!student.isPresent && absenceStatusOptions.value.length > 0) {
                    student.attendanceCodeId = absenceStatusOptions.value[0].id;
                }
            }
            
            if (student.attendanceCodeId) {
                await courseAttendanceStore.updateAttendanceStatus(student.id, student.attendanceCodeId);
            }
        }
        
        // Reset changes tracking
        hasChanges.value = false;
        changedStudents.value.clear();
    } catch (error) {
        console.error("Error saving all attendance:", error);
    } finally {
        savingAll.value = false;
    }
};
// Mark fitness score as changed
const markFitnessAsChanged = (student, exerciseId) => {
    if (!fitnessChanges.value.has(student.id)) {
        fitnessChanges.value.set(student.id, new Set());
    }
    fitnessChanges.value.get(student.id).add(exerciseId);
};

// Save fitness scores
const saveFitnessScores = async () => {
    if (!hasFitnessChanges.value) return;
    
    savingFitness.value = true;
    try {
        // TODO: Implement API call to save fitness scores
        // For now, just log the changes
        const changesToSave = [];
        fitnessChanges.value.forEach((exerciseIds, studentId) => {
            const student = allStudentsForFitness.value.find(s => s.id === studentId);
            if (student) {
                exerciseIds.forEach(exerciseId => {
                    changesToSave.push({
                        studentId: studentId,
                        exerciseId: exerciseId,
                        score: student.fitnessScores[exerciseId] || 0
                    });
                });
            }
        });
        
        console.log("Fitness scores to save:", changesToSave);
        
        // Reset changes tracking
        fitnessChanges.value.clear();
    } catch (error) {
        console.error("Error saving fitness scores:", error);
    } finally {
        savingFitness.value = false;
    }
};

const openVirtualClassroom = () => {
    window.open("https://www.isd-sis.mil/classroom/?Participant=Alice&Room=TeamMeeting&isCreator=true", "_blank");
}

// Watch for route changes
watch(() => route.params.id || route.params.courseId || route.params.courseSectionMeetingId, (newId) => {
    if (newId) {
        fetchCourseDetails();
        courseAttendanceStore.attendance = [];
        hasChanges.value = false;
        changedStudents.value.clear();
        fitnessChanges.value.clear();
        activeTab.value = "attendance";
    }
}, { immediate: true });

onMounted(() => {
    if (courseSectionMeetingId.value) {
        fetchCourseDetails();
    }
});

onUnmounted(() => {
    courseAttendanceStore.$dispose();
});
</script>

