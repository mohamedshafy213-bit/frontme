<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end">
                <Button
                    class="p-2! text-sm gap-2"
                    @click="addAcademicYearDialogVisible = true"
                >
                    <CalendarCog class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("sis.academicYear.addAcademicYear") }}
                    </span>
                </Button>
            </div>
        </div>
        <div
            v-if="academicYearStore.loading"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
        >
            <div class="flex flex-col gap-4 items-center">
                <div
                    class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"
                ></div>
                <span class="ml-2 text-surface-600 dark:text-surface-400">{{
                    $t("loading")
                }}</span>
            </div>
        </div>
        <div
            v-else-if="academicYearsFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
        >
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.academicYear.noAcademicYears") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.academicYear.noAcademicYearsDescription") }}
                </p>
            </div>
        </div>
        <DataTable v-else class="w-full h-full" :value="academicYearsFiltered">
            <Column field="title" :header="$t('sis.academicYear.title')"></Column>
            <Column field="shortName" :header="$t('sis.academicYear.shortName')"></Column>
            <Column field="startDate" :header="$t('sis.academicYear.startDate')">
                <template #body="{ data }">
                    {{ data.startDate }}
                </template>
            </Column>
            <Column field="endDate" :header="$t('sis.academicYear.endDate')">
                <template #body="{ data }">
                    {{ data.endDate }}
                </template>
            </Column>
            <Column field="isCurrent" :header="$t('sis.academicYear.isCurrent')" bodyClass="min-w-max">
                <template #body="{ data }">
                    <span
                        v-if="data.isCurrent"
                        class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md whitespace-nowrap"
                    >
                        {{ $t("sis.academicYear.current") }}
                    </span>
                    <span
                        v-else
                        class="text-surface-500 bg-surface-500/10 px-2 py-1 rounded-md whitespace-nowrap"
                    >
                        {{ $t("sis.academicYear.notCurrent") }}
                    </span>
                </template>
            </Column>
            <Column
                field="actions"
                :header="$t('actions')"
                headerClass="w-36"
                bodyClass="w-36 !p-0 !px-3"
            >
                <template #body="{ data }">
                    <Button
                    @click="openCalendarDialog(data)"
        class="bg-transparent rounded-full! w-9 h-9 p-1! border-none hover:bg-orange-500/10! hover:dark:bg-orange-500/20!"
    >
        <Calendar class="w-4 h-4 text-orange-500!" />
    </Button>
                    <EditButton @click="editAcademicYear(data)" />
                    <DeleteButtonPrompt
                        :itemType="$t('sis.academicYear.academicYear')"
                        :itemName="data.title"
                        :confirm="() => academicYearStore.deleteAcademicYear(data.id)"
                    />
                </template>
            </Column>
        </DataTable>
        <Paginator
            class="justify-self-end"
            :currentPage="page"
            :itemsPerPage="pageSize"
            :totalItems="academicYearStore.academicYears.length"
            @page-change="onPageChange"
        />
        <AddAcademicYearDialog
        v-if="addAcademicYearDialogVisible"
            v-model:addAcademicYearDialogVisible="addAcademicYearDialogVisible"
            v-model:editData="editedAcademicYear"
        />
        <AcademicCalendarDialog
            v-model:visible="calendarDialogVisible"
            :academicYear="selectedAcademicYear"
        />
    </div>
</template>
<script setup>
import AddAcademicYearDialog from "./addAcademicYear.vue";
import AcademicCalendarDialog from "./academicCalendarDialog.vue";
import { useAcademicYearStore } from "@/projects/sis/stores/academicYearStore";

const academicYearStore = useAcademicYearStore();
const addAcademicYearDialogVisible = ref(false);
const calendarDialogVisible = ref(false);

const editedAcademicYear = ref(null);
const selectedAcademicYear = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const academicYearsFiltered = computed(() => {
    return academicYearStore.academicYears
        .filter((academicYear) => {
            const searchLower = search.value.toLowerCase();
            return (
                academicYear.title?.toLowerCase().includes(searchLower) ||
                academicYear.shortName?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editAcademicYear = (data) => {
    editedAcademicYear.value = data;
    addAcademicYearDialogVisible.value = true;
};

const openCalendarDialog = (data) => {
    selectedAcademicYear.value = data;
    calendarDialogVisible.value = true;
};

onMounted(() => {
    academicYearStore.getAcademicYears();
});

onUnmounted(() => {
    academicYearStore.$dispose();
});
</script>
