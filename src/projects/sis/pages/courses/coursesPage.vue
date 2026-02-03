<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end items-center">
                <SelectButton
                    v-model="currentView"
                    :options="viewOptions"
                    optionLabel="label"
                    optionValue="value"
                    :allowEmpty="false"
                    class="h-10"
                >
                    <template #option="{ option }">
                        <div class="flex items-center gap-2 px-1">
                            <component :is="option.icon" class="w-4 h-4" />
                            <span>{{ option.label }}</span>
                        </div>
                    </template>
                </SelectButton>
                <Button v-if="!currentCourses" class="p-2! text-sm gap-2" @click="addCourseDialogVisible = true" aria-label="Add Course">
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
        <!-- Cards View -->
        <div v-else-if="currentView === 'cards'" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <div
                v-for="course in coursesFiltered"
                :key="course.id"
                class="relative bg-surface-0 dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 overflow-hidden hover:shadow-lg transition-shadow duration-200 group cursor-pointer"
                @click="viewCourseDetails(course)"
            >
                <!-- Course Image -->
                <div class="w-full h-48 bg-surface-100 dark:bg-surface-800 flex items-center justify-center overflow-hidden">
                    <img
                        :src="course.imageUrl || course.image || emptyCourse"
                        :alt="course.title || course.code || 'Course Image'"
                        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                </div>
                
                <!-- Course Info -->
                <div class="p-4 flex flex-col gap-2">
                    <div class="flex items-start justify-between gap-2">
                        <h3 v-tooltip.top="course.title || course.code" class="text-lg font-bold text-surface-900 dark:text-surface-50 line-clamp-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                            {{ course.title }}
                        </h3>
                        <span
                            v-if="course.isActive"
                            class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md text-xs font-medium shrink-0"
                        >
                            {{ $t("active") }}
                        </span>
                        <span
                            v-else
                            class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md text-xs font-medium shrink-0"
                        >
                            {{ $t("inactive") }}
                        </span>
                    </div>
                    
                    <div class="flex flex-wrap gap-2 mt-2">
                        <div class="flex items-center gap-1.5 text-sm font-medium text-surface-500 dark:text-surface-400 bg-surface-100 dark:bg-surface-800 px-2.5 py-0.5 rounded-full w-fit">
                        <span class="truncate">{{ course.code }}</span>
                    </div>
                        <span
                            v-if="course.courseCategoryName"
                            class="inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-md bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 border border-surface-200 dark:border-surface-700"
                        >
                            {{ course.courseCategoryName }}
                        </span>
                        <span
                            v-if="course.courseTypeName"
                            class="inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-md bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 border border-surface-200 dark:border-surface-700"
                        >
                            {{ course.courseTypeName }}
                        </span>
                    </div>
                    
                    <!-- Actions -->

                </div>
                <div class="absolute top-3 end-3 flex items-center justify-center gap-1  bg-surface-0 dark:bg-surface-900 rounded-full p-0.5 border border-surface-200 dark:border-surface-700">
                        <Button
                            @click.stop="viewCourseDetails(course)"
                            v-tooltip.top="$t('sis.course.viewCourseDetails')"
                            class="bg-transparent !rounded-full w-9 h-9 !p-1 border-none hover:!bg-purple-500/10 hover:dark:!bg-purple-500/20"
                        >
                            <Eye class="w-4 h-4 !text-purple-500" />
                        </Button>
                        <EditButton v-if="!currentCourses" @click.stop="editCourse(course)" />
                        <DeleteButtonPrompt
                            v-if="!currentCourses"
                            :itemType="$t('sis.course.course')"
                            :itemName="course.title || course.code"
                            :confirm="() => courseStore.deleteCourse(course.id)"
                        />
                    </div>
            </div>
        </div>
        <!-- Table View -->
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
        class="bg-transparent !rounded-full  h-9 !p-1 border-none hover:!bg-purple-500/10 hover:dark:!bg-purple-500/20"
    >
        <Eye class="w-4 h-4 !text-purple-500" />
        <span v-if="currentCourses" class="text-sm font-medium text-surface-500 dark:text-surface-400">{{ $t('view') }}</span>

                    </Button>
                    <EditButton v-if="!currentCourses" @click="editCourse(data)" />
                    <DeleteButtonPrompt v-if="!currentCourses" :itemType="$t('sis.course.course')" :itemName="data.title || data.code"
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
import emptyCourse from "@/assets/images/emptyCourse.jpg";
import AddCourseDialog from "./addCourse.vue";
import { useCourseStore } from "@/projects/sis/stores/courseStore";
import { useRouter, useRoute } from "vue-router";
const courseStore = useCourseStore();
const addCourseDialogVisible = ref(false);
const router = useRouter();
const route = useRoute();
const editedCourse = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");
const currentView = ref("table");

const currentCourses = computed(() => {
    return route.path.includes("current-courses")
});


const { t } = useI18n();
const viewOptions = computed(() => [
    { label: t("sis.course.tableView"), value: "table", icon: "List" },
    { label: t("sis.course.cardsView"), value: "cards", icon: "LayoutGrid" },
]);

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
    if (currentCourses.value) {
        router.push(`/sis/current-courses/${data.id}`);
    } else {
        router.push(`/sis/courses/${data.id}`);
    }
};

onMounted(() => {
    courseStore.getCourses();
});

onUnmounted(() => {
    courseStore.$dispose();
});
</script>

