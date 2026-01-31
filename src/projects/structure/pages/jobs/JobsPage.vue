<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" :placeholder="'structure.job.searchPlaceholder'" />
            <div class="flex gap-2 grow justify-end">
                <Button class="p-2! text-sm gap-2" @click="addJobDialogVisible = true">
                    <Plus class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ t("structure.job.addJob") }}
                    </span>
                </Button>
            </div>
        </div>
        <div v-if="jobStore.loading && jobStore.jobs.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col gap-4 items-center">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                <span class="ml-2 text-surface-600 dark:text-surface-400">{{
                    t("loading")
                    }}</span>
            </div>
        </div>
        <div v-else-if="jobsFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ t("structure.job.noJobs") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ t("structure.job.noJobsDescription") }}
                </p>
            </div>
        </div>
        <DataTable v-else class="w-full h-full" :value="jobsPaginated">
            <Column field="name" :header="t('structure.job.name')"></Column>
            <Column field="actions" headerClass="w-32" bodyClass="w-32 !p-0 !px-3">
                <template #body="{ data }">
                    <EditButton @click="editJob(data)" />
                    <DeleteButtonPrompt :itemType="t('structure.job.job')" :itemName="data.name"
                        :confirm="() => jobStore.deleteJob(data.id)" />
                </template>
            </Column>
        </DataTable>
        <Paginator class="justify-self-end" :currentPage="page" :itemsPerPage="pageSize"
            :totalItems="jobsFiltered.length" @page-change="onPageChange" />
        <JobDialog v-if="addJobDialogVisible" v-model:visible="addJobDialogVisible" v-model:editData="editedJob" />
    </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import JobDialog from "./JobDialog.vue";
import { useJobStore } from "../../stores/jobStore";

const jobStore = useJobStore();
const { t } = useI18n();
const addJobDialogVisible = ref(false);

const editedJob = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const jobsFiltered = computed(() => {
    return jobStore.jobs.filter((job) => {
        const searchLower = search.value.toLowerCase();
        return job.name?.toLowerCase().includes(searchLower);
    });
});

const jobsPaginated = computed(() => {
    return jobsFiltered.value.slice(
        (page.value - 1) * pageSize.value,
        page.value * pageSize.value
    );
});

const onPageChange = (event) => {
    page.value = event;
};

const editJob = (data) => {
    editedJob.value = data;
    addJobDialogVisible.value = true;
};

onMounted(() => {
    jobStore.getJobs();
});

onUnmounted(() => {
    jobStore.$dispose();
});
</script>
