<template>
    <div class="flex flex-col gap-4 py-4 px-4 w-full h-full overflow-hidden">
        <div class="flex flex-col gap-4 w-full h-full">
            <!-- Header with Add Button -->
            <div class="flex justify-between items-center">
                <h2 class="text-xl font-bold text-surface-900 dark:text-surface-50">
                    {{ $t("sis.course.students") }}
                </h2>
                <Button
                    v-if="selectedCourseSemesterSection"
                    @click="addStudentDialogVisible = true"
                    class="gap-2"
                >
                    <UserPlus class="w-4 h-4" />
                    <span>{{ $t("sis.course.addStudent") }}</span>
                </Button>
            </div>

            <!-- Loading State -->
            <LoadingSection v-if="courseStore.studentEnrollmentsLoading" class="h-full" />

            <!-- Empty State -->
            <div
                v-else-if="!selectedCourseSemesterSection"
                class="grow flex flex-col items-center justify-center p-12 bg-surface-50 dark:bg-surface-900 rounded-2xl border border-dashed border-surface-300 dark:border-surface-700"
            >
                <div class="bg-surface-50 dark:bg-surface-800 p-4 rounded-full mb-4">
                    <Users class="w-8 h-8 text-surface-400 dark:text-surface-500" />
                </div>
                <h3 class="text-xl font-bold text-surface-900 dark:text-surface-50 mb-2">
                    {{ $t("sis.course.noSectionSelected") }}
                </h3>
                <p class="text-surface-500 dark:text-surface-400 max-w-xs text-center leading-relaxed">
                    {{ $t("sis.course.selectSectionToViewStudents") }}
                </p>
            </div>

            <!-- Empty Students State -->
            <div
                v-else-if="courseStore.studentEnrollments.length === 0"
                class="grow flex flex-col items-center justify-center p-12 bg-surface-50 dark:bg-surface-900 rounded-2xl border border-dashed border-surface-300 dark:border-surface-700"
            >
                <div class="bg-surface-50 dark:bg-surface-800 p-4 rounded-full mb-4">
                    <Users class="w-8 h-8 text-surface-400 dark:text-surface-500" />
                </div>
                <h3 class="text-xl font-bold text-surface-900 dark:text-surface-50 mb-2">
                    {{ $t("sis.course.noStudentsEnrolled") }}
                </h3>
                <p class="text-surface-500 dark:text-surface-400 max-w-xs text-center leading-relaxed">
                    {{ $t("sis.course.noStudentsEnrolledDescription") }}
                </p>
            </div>

            <!-- Students Table -->
            <DataTable
                v-else
                class="w-full"
                :value="courseStore.studentEnrollments"
                :loading="courseStore.studentEnrollmentsLoading"
            >
                <Column field="nationalId" :header="$t('sis.person.nationalId')">
                    <template #body="{ data }">
                        {{ data.nationalId || "-" }}
                    </template>
                </Column>
                <Column field="fullName" :header="$t('sis.person.name')">
                    <template #body="{ data }">
                        {{ data.fullName || "-" }}
                    </template>
                </Column>
                <Column field="mobile" :header="$t('sis.person.mobile')">
                    <template #body="{ data }">
                        {{ data.mobile || "-" }}
                    </template>
                </Column>
                <Column field="militaryRankNameAr" :header="$t('sis.person.militaryRank')">
                    <template #body="{ data }">
                        {{ getMilitaryRankName(data) || "-" }}
                    </template>
                </Column>
                <Column field="batchNameAr" :header="$t('sis.person.batch')">
                    <template #body="{ data }">
                        {{ getBatchName(data) || "-" }}
                    </template>
                </Column>
                <Column field="startDate" :header="$t('sis.course.startDate')">
                    <template #body="{ data }">
                        {{ formatDate(data.startDate) || "-" }}
                    </template>
                </Column>
                <Column field="endDate" :header="$t('sis.course.endDate')">
                    <template #body="{ data }">
                        {{ formatDate(data.endDate) || "-" }}
                    </template>
                </Column>
                <Column
                    field="actions"
                    :header="$t('actions')"
                    headerClass="w-24"
                    bodyClass="w-24 !p-0 !px-3"
                >
                    <template #body="{ data }">
                        <DeleteButtonPrompt
                            :itemType="$t('sis.course.student')"
                            :itemName="getStudentName(data)"
                            :confirm="() => handleDeleteStudent(data.id)"
                        />
                    </template>
                </Column>
            </DataTable>
        </div>

        <!-- Add Student Dialog -->
        <AddStudentDialog
            v-model:visible="addStudentDialogVisible"
            :courseSemesterSectionId="selectedCourseSemesterSection?.id"
            @student-added="handleStudentAdded"
        />
    </div>
</template>

<script setup>
import { useCourseStore } from "../../../stores/courseStore";
import { formatDate } from "@/utilities/functions";
import AddStudentDialog from "./AddStudentDialog.vue";

const courseStore = useCourseStore();
const { t, locale } = useI18n();

const addStudentDialogVisible = ref(false);
const selectedCourseSemesterSection = computed(() => courseStore.selectedCourseSemesterSection);

// Watch for section changes and fetch students
watch(
    () => selectedCourseSemesterSection.value?.id,
    async (sectionId) => {
        if (sectionId) {
            await courseStore.getStudentEnrollmentsBySection(sectionId);
        } else {
            courseStore.studentEnrollments = [];
        }
    },
    { immediate: true }
);

// Helper functions
const getStudentName = (student) => {
    if (locale.value === "ar") {
        return student.personNameAr || student.personFullName || "-";
    }
    return student.personNameEn || student.personFullName || "-";
};

const getMilitaryRankName = (student) => {
    if (locale.value === "ar") {
        return student.militaryRankNameAr;
    }
    return student.militaryRankNameEn;
};

const getBatchName = (student) => {
    if (locale.value === "ar") {
        return student.batchNameAr;
    }
    return student.batchNameEn;
};

const handleDeleteStudent = async (enrollmentId) => {
    if (selectedCourseSemesterSection.value?.id) {
        await courseStore.deleteStudentEnrollment(
            enrollmentId,
            selectedCourseSemesterSection.value.id
        );
    }
};

const handleStudentAdded = () => {
    addStudentDialogVisible.value = false;
    if (selectedCourseSemesterSection.value?.id) {
        courseStore.getStudentEnrollmentsBySection(selectedCourseSemesterSection.value.id);
    }
};
</script>

<style scoped></style>
