<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <!-- Top Section: Search & Actions -->
        <StudentsTopSection v-model:search="search" v-model:viewType="viewType" @add="navigateToAddStudent" />

        <!-- Loading State -->
        <div v-if="studentsStore.loading"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col gap-4 items-center">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                <span class="ml-2 text-surface-600 dark:text-surface-400">{{
                    $t("loading")
                    }}</span>
            </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="studentsFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col gap-4 items-center">
                <UserX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.students.noStudents") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.students.noStudentsDescription") }}
                </p>
                <Button class="mt-2" @click="navigateToAddStudent">
                    <UserPlus class="w-4 h-4 me-2" />
                    {{ $t("sis.students.addStudent") }}
                </Button>
            </div>
        </div>

        <!-- Card View -->
        <div v-else-if="viewType === 'card'"
            class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            <StudentCard v-for="student in studentsFiltered" :key="student.id" :student="student" @view="viewStudent"
                @edit="editStudent" @delete="confirmDeleteStudent" />
        </div>

        <!-- Grid/Table View -->
        <DataTable v-else class="w-full h-full" :value="studentsFiltered">
            <Column field="studentCode" :header="$t('sis.students.studentCode')">
            </Column>
            <Column field="nameAr" :header="$t('sis.students.name')"></Column>
            <Column field="departmentName" :header="$t('sis.students.department')">
            </Column>
            <Column field="academicLevelName" :header="$t('sis.students.academicLevel')"></Column>
            <Column field="phone" :header="$t('sis.students.phone')"></Column>
            <Column field="genderName" :header="$t('sis.students.gender')"></Column>
            <Column field="academicStatusName" :header="$t('sis.students.status')">
                <template #body="{ data }">
                    <span :class="[
                        'px-2 py-1 rounded-md text-xs',
                        data.academicStatusId === 1
                            ? 'text-green-500 bg-green-500/10'
                            : data.academicStatusId === 3
                                ? 'text-blue-500 bg-blue-500/10'
                                : 'text-surface-500 bg-surface-500/10',
                    ]">
                        {{ data.academicStatusName }}
                    </span>
                </template>
            </Column>
            <Column field="actions" :header="$t('actions')" headerClass="w-32" bodyClass="w-32 !p-0 !px-3">
                <template #body="{ data }">
                    <EditButton @click="editStudent(data)" />
                    <DeleteButtonPrompt :itemType="$t('sis.students.student')" :itemName="data.nameAr"
                        :confirm="() => deleteStudent(data.id)" />
                </template>
            </Column>
        </DataTable>

        <!-- Paginator -->
        <Paginator class="justify-self-end" :currentPage="page" :itemsPerPage="pageSize"
            :totalItems="studentsStore.totalCount" @page-change="onPageChange" />

        <!-- Delete Confirmation Dialog -->
        <Dialog v-model:visible="deleteDialogVisible" :header="$t('sis.students.deleteConfirmTitle')" :modal="true"
            class="w-96">
            <p class="text-surface-600 dark:text-surface-400">
                {{ $t("sis.students.deleteConfirmMessage", { name: studentToDelete?.nameAr }) }}
            </p>
            <template #footer>
                <Button variant="text" @click="deleteDialogVisible = false">
                    {{ $t("cancel") }}
                </Button>
                <Button severity="danger" @click="deleteStudent(studentToDelete?.id)">
                    {{ $t("delete") }}
                </Button>
            </template>
        </Dialog>
    </div>
</template>

<script setup>
import StudentsTopSection from "./components/StudentsTopSection.vue";
import StudentCard from "./components/StudentCard.vue";
import { useStudentsStore } from "@/projects/sis/stores/studentsStore";

const router = useRouter();
const studentsStore = useStudentsStore();

const search = ref("");
const viewType = ref("grid");
const page = ref(1);
const pageSize = ref(10);
const deleteDialogVisible = ref(false);
const studentToDelete = ref(null);

const studentsFiltered = computed(() => {
    return studentsStore.students
        .filter((student) => {
            const searchLower = search.value.toLowerCase();
            return (
                student.nameAr?.toLowerCase().includes(searchLower) ||
                student.nameEn?.toLowerCase().includes(searchLower) ||
                student.studentCode?.toLowerCase().includes(searchLower) ||
                student.phone?.includes(searchLower) ||
                student.nationalId?.includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (newPage) => {
    page.value = newPage;
};

const navigateToAddStudent = () => {
    router.push("/sis/students/add");
};

const viewStudent = (student) => {
    router.push(`/sis/students/edit/${student.id}`);
};

const editStudent = (student) => {
    router.push(`/sis/students/edit/${student.id}`);
};

const confirmDeleteStudent = (student) => {
    studentToDelete.value = student;
    deleteDialogVisible.value = true;
};

const deleteStudent = async (id) => {
    await studentsStore.deleteStudent(id);
    deleteDialogVisible.value = false;
    studentToDelete.value = null;
};

onMounted(() => {
    studentsStore.getStudents();
});

onUnmounted(() => {
    studentsStore.$dispose();
});
</script>
