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
                    
                    <!-- Button -->
                    <div class="flex items-start gap-2">
                        <Button 
                            @click="openVirtualClassroom" 
                            class="gap-2 bg-green-500! border-none! text-white! hover:bg-green-600! hover:text-white!"
                        >
                            <Eye class="w-4 h-4" />
                            <span>{{  "virtual Classroom" }}</span>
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

const route = useRoute();
const courseAttendanceStore = useCourseAttendanceStore();
const { t } = useI18n();

const courseDetails = ref(null);
const attendance = computed(() => courseAttendanceStore.attendance);
const loading = computed(() => courseAttendanceStore.loading);
const attendanceLoading = computed(() => courseAttendanceStore.attendanceLoading);

// Save all state
const savingAll = ref(false);
const hasChanges = ref(false);
const changedStudents = ref(new Set());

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
    } catch (error) {
        console.error("Error fetching course details:", error);
        courseDetails.value = null;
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

