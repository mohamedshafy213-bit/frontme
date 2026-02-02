<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end">
                <Button class="p-2! text-sm gap-2" @click="addDialogVisible = true" aria-label="Add Course Category">
                    <Layers2 class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("sis.courseCategory.addCourseCategory") }}
                    </span>
                </Button>
            </div>
        </div>
        <LoadingSection v-if="courseCategoryStore.loading" />
        <div v-else-if="courseCategoriesFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.courseCategory.noCourseCategories") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.courseCategory.noCourseCategoriesDescription") }}
                </p>
            </div>
        </div>
        <DataTable v-else class="w-full h-full" :value="courseCategoriesFiltered">
            <Column field="code" :header="$t('code')"></Column>
            <Column field="title" :header="$t('title')"></Column>
            <Column field="isActive" :header="$t('isActive')">
                <template #body="{ data }">
                    <span v-if="data.isActive" class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md">
                        {{ $t("active") }}
                    </span>
                    <span v-else class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md">
                        {{ $t("inactive") }}
                    </span>
                </template>
            </Column>
            <Column field="actions" :header="$t('actions')" headerClass="w-24" bodyClass="w-24 !p-0 !px-3">
                <template #body="{ data }">
                    <EditButton @click="editCourseCategory(data)" />
                    <DeleteButtonPrompt :itemType="$t('sis.courseCategory.courseCategory')" 
                        :itemName="data.title"
                        :confirm="() => courseCategoryStore.deleteCourseCategory(data.id)" />
                </template>
            </Column>
        </DataTable>
        <Paginator class="justify-self-end" :currentPage="page" :itemsPerPage="pageSize"
            :totalItems="courseCategoryStore.courseCategories.length" @page-change="onPageChange" />
        <AddCourseCategoryDialog v-model:visible="addDialogVisible" v-model:editData="editedCourseCategory" />
    </div>
</template>
<script setup>
import AddCourseCategoryDialog from "./addCourseCategory.vue";
import { useCourseCategoryStore } from "@/projects/sis/stores/courseCategoryStore";

const courseCategoryStore = useCourseCategoryStore();
const addDialogVisible = ref(false);

const editedCourseCategory = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const courseCategoriesFiltered = computed(() => {
    return courseCategoryStore.courseCategories
        .filter((courseCategory) => {
            const searchLower = search.value.toLowerCase();
            return (
                courseCategory.code?.toLowerCase().includes(searchLower) ||
                courseCategory.title?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editCourseCategory = (data) => {
    editedCourseCategory.value = data;
    addDialogVisible.value = true;
};

onMounted(() => {
    courseCategoryStore.getCourseCategories();
});

onUnmounted(() => {
    courseCategoryStore.$dispose();
});
</script>

