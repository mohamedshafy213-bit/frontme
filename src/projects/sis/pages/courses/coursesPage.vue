<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end">
                <Button class="p-2! text-sm gap-2" @click="addCourseDialogVisible = true" aria-label="Add Course">
                    <GraduationCap class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("sis.course.addCourse") }}
                    </span>
                </Button>
            </div>
        </div>
        <LoadingSection v-if="courseStore.loading" />
        <div v-else-if="coursesFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.course.noCourses") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.course.noCoursesDescription") }}
                </p>
            </div>
        </div>
        <DataTable v-else class="w-full h-full" :value="coursesFiltered">
            <Column field="code" :header="$t('sis.course.code')"></Column>
            <Column field="title" :header="$t('sis.course.title')"></Column>
            <Column field="description" :header="$t('sis.course.description')"></Column>
            <Column field="courseCategory" :header="$t('sis.course.courseCategory')">
                <template #body="{ data }">
                    <span v-if="data.courseCategoryName">
                        {{ data.courseCategoryName }}
                    </span>
                    <span v-else class="text-surface-500">-</span>
                </template>
            </Column>
            <Column field="courseType" :header="$t('sis.course.courseType')">
                <template #body="{ data }">
                    <span v-if="data.courseTypeName">
                        {{ data.courseTypeName }}
                    </span>
                    <span v-else class="text-surface-500">-</span>
                </template>
            </Column>
            <Column field="isActive" :header="$t('sis.course.isActive')">
                <template #body="{ data }">
                    <span v-if="data.isActive" class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md">
                        {{ $t("active") }}
                    </span>
                    <span v-else class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md">
                        {{ $t("inactive") }}
                    </span>
                </template>
            </Column>
            <Column field="actions" :header="$t('actions')" headerClass="w-34" bodyClass="w-34 !p-0 !px-3">
                <template #body="{ data }">
                    <Button
        @click="viewCourseDetails(data)"
        v-tooltip.top="$t('sis.course.viewCourseDetails')"
        class="bg-transparent !rounded-full w-9 h-9 !p-1 border-none hover:!bg-purple-500/10 hover:dark:!bg-purple-500/20"
    >
        <Eye class="w-4 h-4 !text-purple-500" />
    </Button>
                    <EditButton @click="editCourse(data)" />
                    <DeleteButtonPrompt :itemType="$t('sis.course.course')" :itemName="data.title || data.code"
                        :confirm="() => courseStore.deleteCourse(data.id)" />
                </template>
            </Column>
        </DataTable>
        <Paginator class="justify-self-end" :currentPage="page" :itemsPerPage="pageSize"
            :totalItems="courseStore.courses.length" @page-change="onPageChange" />
        <AddCourseDialog v-model:visible="addCourseDialogVisible" v-model:editData="editedCourse" />
    </div>
</template>
<script setup>
import AddCourseDialog from "./addCourse.vue";
import { useCourseStore } from "@/projects/sis/stores/courseStore";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";
const courseStore = useCourseStore();
const addCourseDialogVisible = ref(false);
const router = useRouter();
const editedCourse = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const coursesFiltered = computed(() => {
    return courseStore.courses
        .filter((course) => {
            const searchLower = search.value.toLowerCase();
            return (
                course.title?.toLowerCase().includes(searchLower) ||
                course.code?.toLowerCase().includes(searchLower) ||
                course.description?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editCourse = (data) => {
    editedCourse.value = data;
    addCourseDialogVisible.value = true;
};

const viewCourseDetails = (data) => {
    courseStore.selectedCourse = data;
    router.push(`/sis/courses/${data.id}`);
};

onMounted(() => {
    courseStore.getCourses();
});

onUnmounted(() => {
    courseStore.$dispose();
});
</script>

