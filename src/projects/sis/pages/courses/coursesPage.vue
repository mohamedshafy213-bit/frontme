<template>
    <div class="flex flex-col gap-4 py-6 px-4 w-full h-full bg-surface-50 dark:bg-surface-950">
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
        
        <!-- Empty State -->
        <div v-else-if="coursesFiltered.length === 0"
            class="grow flex flex-col items-center justify-center p-12 bg-white dark:bg-surface-900 rounded-2xl border border-dashed border-surface-300 dark:border-surface-700">
            <div class="bg-surface-50 dark:bg-surface-800 p-4 rounded-full mb-4">
                <OctagonX class="w-8 h-8 text-surface-400 dark:text-surface-500" />
            </div>
            <h3 class="text-xl font-bold text-surface-900 dark:text-surface-50 mb-2">
                {{ $t("sis.course.noCourses") }}
            </h3>
            <p class="text-surface-500 dark:text-surface-400 max-w-xs text-center leading-relaxed">
                {{ $t("sis.course.noCoursesDescription") }}
            </p>
        </div>

        <!-- Cards View -->
        <div v-else-if="currentView === 'cards'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <div
                v-for="course in coursesFiltered"
                :key="course.id"
                class="group flex flex-col bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ease-out overflow-hidden cursor-pointer h-full"
                @click="viewCourseDetails(course)"
            >
                <!-- Thumbnail Header -->
                <div class="relative w-full aspect-[16/9] overflow-hidden bg-surface-100 dark:bg-surface-800">
                    <img
                        :src="modernParams"
                        alt="Course Thumbnail"
                        class="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                    />
                    <!-- Overlay Gradient (optional, for text readability if text was over image, but we are clean design) -->
                    <!-- Status Badge - Floating on Image -->
                    <div class="absolute top-3 right-3">
                         <span
                            v-if="course.isActive"
                            class="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-white/90 dark:bg-black/80 text-green-600 backdrop-blur-sm shadow-sm"
                        >
                            <span class="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                            {{ $t("active") }}
                        </span>
                         <span
                            v-else
                            class="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-white/90 dark:bg-black/80 text-red-500 backdrop-blur-sm shadow-sm"
                        >
                            <span class="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                            {{ $t("inactive") }}
                        </span>
                    </div>
                </div>
                
                <!-- Card Body -->
                <div class="flex flex-col grow p-5 ">
                    <div class="space-y-1">
                        <div class="flex items-start justify-between gap-2">
                             <h3 v-tooltip.top="course.title || course.code" class="text-lg font-bold text-surface-900 dark:text-surface-50 leading-tight line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                                {{ course.title }}
                            </h3>
                        </div>
                        <p class="text-xs font-medium text-surface-500 uppercase tracking-wide">
                            {{ course.code }}
                        </p>
                    </div>

                    <!-- Tags -->
                    <div class="flex flex-wrap gap-2 mt-auto pt-2 justify-between">
                         <span
                            v-if="course.courseCategoryName"
                            class="inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-md bg-surface-50 dark:bg-surface-800 text-surface-600 dark:text-surface-300 border border-surface-100 dark:border-surface-700"
                        >
                            {{ course.courseCategoryName }}
                        </span>
                        <span
                            v-if="course.courseTypeName"
                            class="inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-md bg-surface-50 dark:bg-surface-800 text-surface-600 dark:text-surface-300 border border-surface-100 dark:border-surface-700"
                        >
                            {{ course.courseTypeName }}
                        </span>
                        <div class="flex items-center gap-1">
                        <!-- <Button
                            @click.stop="viewCourseDetails(course)"
                            v-tooltip.top="$t('sis.course.viewCourseDetails')"
                            class="!w-8 !h-8 !p-0 !rounded-full !bg-transparent text-surface-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors border-none"
                        >
                            <Eye class="w-4 h-4" />
                        </Button> -->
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

        <Paginator 
            class="mt-auto border-t border-surface-200 dark:border-surface-800 bg-transparent" 
            :currentPage="page" 
            :itemsPerPage="pageSize"
            :totalItems="courseStore.courses.length" 
            @page-change="onPageChange"
            :template="{
                 default: 'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown'
            }"
        />
        <AddCourseDialog v-model:visible="addCourseDialogVisible" v-model:editData="editedCourse" />
    </div>
</template>
<script setup>
import modernParams from "@/assets/images/modern_course_thumbnail.png";
import AddCourseDialog from "./addCourse.vue";
import { useCourseStore } from "@/projects/sis/stores/courseStore";
import { useRouter, useRoute } from "vue-router";
const courseStore = useCourseStore();
const addCourseDialogVisible = ref(false);
const router = useRouter();
const route = useRoute();
const editedCourse = ref(null);
const page = ref(1);
const pageSize = ref(8);
const search = ref("");
const currentView = ref("cards");

const currentCourses = computed(() => {
    return route.path.includes("current-courses")
});


const { t } = useI18n();
const viewOptions = computed(() => [
    { label: t("sis.course.cardsView"), value: "cards", icon: "LayoutGrid" },
    { label: t("sis.course.tableView"), value: "table", icon: "List" },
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
        nextTick(() => {
            if (currentCourses.value) {
                router.push(`/sis/current-courses/${data.id}`);
            } else {
                router.push(`/sis/courses/${data.id}`);
            }
        });
};

const fetchCourses = () => {
    const courseStatus = currentCourses.value ? 3 : 1;
    courseStore.getCourses(courseStatus);
};

onMounted(() => {
    courseStore.selectedCourseSemester = null;
    courseStore.selectedCourseSemesterSection = null;
    courseStore.courseSemesterSections = [];
    courseStore.courseSemesters = [];
    courseStore.selectedCourse = null;
    fetchCourses();
});

watch(() => route.path, () => {
    courseStore.selectedCourse = null;
    courseStore.selectedCourseSemester = null;
    courseStore.selectedCourseSemesterSection = null;
    courseStore.courseSemesterSections = [];
    courseStore.courseSemesters = [];
    fetchCourses();
});

</script>

