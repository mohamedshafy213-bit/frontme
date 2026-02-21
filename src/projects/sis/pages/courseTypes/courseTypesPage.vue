<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end">
                <Button class="p-2! text-sm gap-2" @click="addDialogVisible = true" aria-label="Add Course Type">
                    <BookOpen class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("sis.courseType.addCourseType") }}
                    </span>
                </Button>
            </div>
        </div>
        <LoadingSection v-if="courseTypeStore.loading" />
        <div v-else-if="courseTypesFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.courseType.noCourseTypes") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.courseType.noCourseTypesDescription") }}
                </p>
            </div>
        </div>
        <DataTable v-else class="w-full h-full" :value="courseTypesFiltered">
            <Column field="name" :header="$t('name')"></Column>
            <Column field="showInCalendar" :header="$t('sis.courseType.showInCalendar')">
                <template #body="{ data }">
                    <span v-if="data.showInCalendar" class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md">
                        {{ $t("yes") }}
                    </span>
                    <span v-else class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md">
                        {{ $t("no") }}
                    </span>
                </template>
            </Column>
            <Column field="flags" :header="$t('sis.courseType.flags')">
                <template #body="{ data }">
                    <div class="flex flex-wrap gap-1">
                        <span v-if="data.isDiscipline" class="text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded text-xs">
                            {{ $t("sis.courseType.isDiscipline") }}
                        </span>
                        <span v-if="data.isBonus" class="text-blue-600 bg-blue-500/10 px-2 py-0.5 rounded text-xs">
                            {{ $t("sis.courseType.isBonus") }}
                        </span>
                        <span v-if="data.isAttendance" class="text-purple-600 bg-purple-500/10 px-2 py-0.5 rounded text-xs">
                            {{ $t("sis.courseType.isAttendance") }}
                        </span>
                        <span v-if="data.isScientific" class="text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded text-xs">
                            {{ $t("sis.courseType.isScientific") }}
                        </span>
                        <span v-if="!data.isDiscipline && !data.isBonus && !data.isAttendance && !data.isScientific"
                            class="text-surface-500 text-xs">
                            —
                        </span>
                    </div>
                </template>
            </Column>
            <Column field="actions" :header="$t('actions')" headerClass="w-24" bodyClass="w-24 !p-0 !px-3">
                <template #body="{ data }">
                    <EditButton @click="editCourseType(data)" />
                    <DeleteButtonPrompt :itemType="$t('sis.courseType.courseType')" 
                        :itemName="data.name"
                        :confirm="() => courseTypeStore.deleteCourseType(data.id)" />
                </template>
            </Column>
        </DataTable>
        <Paginator class="justify-self-end" :currentPage="page" :itemsPerPage="pageSize"
            :totalItems="courseTypeStore.courseTypes.length" @page-change="onPageChange" />
        <AddCourseTypeDialog v-model:visible="addDialogVisible" v-model:editData="editedCourseType" />
    </div>
</template>
<script setup>
import AddCourseTypeDialog from "./addCourseType.vue";
import { useCourseTypeStore } from "@/projects/sis/stores/courseTypeStore";

const courseTypeStore = useCourseTypeStore();
const addDialogVisible = ref(false);

const editedCourseType = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const courseTypesFiltered = computed(() => {
    return courseTypeStore.courseTypes
        .filter((courseType) => {
            const searchLower = search.value.toLowerCase();
            return (
                courseType.name?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editCourseType = (data) => {
    editedCourseType.value = data;
    addDialogVisible.value = true;
};

onMounted(() => {
    courseTypeStore.getCourseTypes();
});

onUnmounted(() => {
    courseTypeStore.$dispose();
});
</script>

