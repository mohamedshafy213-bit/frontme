<template>
    <div class="flex flex-col gap-4">
        <!-- Header with Add Button -->
        <div class="flex items-center justify-between">
            <h3 class="text-lg font-semibold text-surface-700 dark:text-surface-200">
                {{ $t("structure.employee.jobHistory") }}
            </h3>
            <Button v-if="personId" @click="openAddDialog">
                <Plus class="w-4 h-4 me-1" />
                {{ $t("structure.employee.addJob") }}
            </Button>
        </div>

        <!-- Job History Table -->
        <DataTable :value="sortedJobs" :loading="personUniversityJobStore.loading" stripedRows class="p-datatable-sm">
            <template #empty>
                <div class="flex flex-col items-center justify-center py-8 text-surface-500">
                    <Briefcase class="w-12 h-12 mb-2 opacity-50" />
                    <p>{{ $t("structure.employee.noJobHistory") }}</p>
                </div>
            </template>

            <Column field="jobName" :header="$t('structure.job.name')">
                <template #body="{ data }">
                    {{ data.jobName || getJobName(data.jobId) }}
                </template>
            </Column>
            <Column field="startDate" :header="$t('structure.employee.startDate')">
                <template #body="{ data }">
                    {{ formatDate(data.startDate) }}
                </template>
            </Column>
            <Column field="endDate" :header="$t('structure.employee.endDate')">
                <template #body="{ data }">
                    {{ data.endDate ? formatDate(data.endDate) : "-" }}
                </template>
            </Column>
            <Column field="isCurrent" :header="$t('structure.employee.isCurrent')">
                <template #body="{ data }">
                    <span v-if="data.isCurrent"
                        class="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        {{ $t("structure.employee.isCurrent") }}
                    </span>
                    <span v-else class="text-surface-400">-</span>
                </template>
            </Column>
            <Column :header="$t('common.edit')" style="width: 80px">
                <template #body="{ data, index }">
                    <Button v-if="isLastJob(index)" variant="text" severity="secondary" class="p-1!"
                        @click="openEditDialog(data)" v-tooltip.top="$t('structure.employee.editJob')">
                        <Pencil class="w-4 h-4" />
                    </Button>
                </template>
            </Column>
        </DataTable>

        <!-- Add/Edit Job Dialog -->
        <Dialog v-model:visible="dialogVisible"
            :header="isEditMode ? $t('structure.employee.editJob') : $t('structure.employee.addJob')" modal
            :style="{ width: '500px' }">
            <div class="flex flex-col gap-4 p-2">
                <!-- Job Select -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t("structure.job.name") }}
                    </label>
                    <Select v-model="formData.jobId" :options="jobStore.jobs" optionLabel="name" optionValue="id"
                        :placeholder="$t('structure.job.name')" class="w-full" :loading="jobStore.loading" />
                </div>

                <!-- Start Date -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t("structure.employee.startDate") }}
                    </label>
                    <DatePicker v-model="formData.startDate" dateFormat="yy-mm-dd" showIcon class="w-full" />
                </div>

                <!-- End Date -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("structure.employee.endDate") }}
                    </label>
                    <DatePicker v-model="formData.endDate" dateFormat="yy-mm-dd" showIcon class="w-full" />
                </div>

                <!-- Is Current -->
                <div class="flex items-center gap-3">
                    <Checkbox v-model="formData.isCurrent" :binary="true" inputId="isCurrent" />
                    <label for="isCurrent" class="text-surface-600 dark:text-surface-400 cursor-pointer">
                        {{ $t("structure.employee.isCurrent") }}
                    </label>
                </div>
            </div>

            <template #footer>
                <div class="flex justify-end gap-2">
                    <SecondaryButton @click="dialogVisible = false">
                        {{ $t("common.cancel") }}
                    </SecondaryButton>
                    <Button @click="saveJob" :loading="personUniversityJobStore.loading">
                        <Save class="w-4 h-4 me-1" />
                        {{ $t("common.save") }}
                    </Button>
                </div>
            </template>
        </Dialog>
    </div>
</template>

<script setup>
import { usePersonUniversityJobStore } from "@/projects/structure/stores/personUniversityJobStore";
import { useJobStore } from "@/projects/structure/stores/jobStore";
import { PersonType } from "@/projects/structure/enums";

const props = defineProps({
    personId: {
        type: Number,
        default: null,
    },
    personType: {
        type: Number,
        default: PersonType.Employee,
    },
});

const { t } = useI18n();
const toast = useToast();

const personUniversityJobStore = usePersonUniversityJobStore();
const jobStore = useJobStore();

const dialogVisible = ref(false);
const isEditMode = ref(false);
const formData = ref({
    id: null,
    jobId: null,
    startDate: null,
    endDate: null,
    isCurrent: false,
});

// Sorted jobs (newest first based on startDate)
const sortedJobs = computed(() => {
    return [...personUniversityJobStore.jobs].sort((a, b) => {
        const dateA = new Date(a.startDate);
        const dateB = new Date(b.startDate);
        return dateB - dateA;
    });
});

// Check if this is the last job (first in sorted order = most recent)
const isLastJob = (index) => index === 0;

// Get job name from jobStore by id
const getJobName = (jobId) => {
    const job = jobStore.jobs.find((j) => j.id === jobId);
    return job ? job.name : "-";
};

// Open add dialog
const openAddDialog = () => {
    isEditMode.value = false;
    formData.value = {
        id: null,
        jobId: null,
        startDate: null,
        endDate: null,
        isCurrent: false,
    };
    dialogVisible.value = true;
};

// Open edit dialog
const openEditDialog = (job) => {
    isEditMode.value = true;
    formData.value = {
        id: job.id,
        jobId: job.jobId,
        startDate: job.startDate ? new Date(job.startDate) : null,
        endDate: job.endDate ? new Date(job.endDate) : null,
        isCurrent: job.isCurrent || false,
    };
    dialogVisible.value = true;
};

// Save job (add or update)
const saveJob = async () => {
    if (!formData.value.jobId || !formData.value.startDate) {
        toast.add({
            severity: "error",
            summary: t("common.error"),
            detail: t("common.requiredFields"),
            life: 3000,
        });
        return;
    }

    try {
        const payload = {
            personId: props.personId,
            personType: props.personType,
            jobId: formData.value.jobId,
            startDate: formatDateForApi(formData.value.startDate),
            endDate: formData.value.endDate ? formatDateForApi(formData.value.endDate) : null,
            isCurrent: formData.value.isCurrent,
        };

        if (isEditMode.value) {
            payload.id = formData.value.id;
            await personUniversityJobStore.updateJob(payload);
        } else {
            await personUniversityJobStore.addJob(payload);
        }

        dialogVisible.value = false;
    } catch (error) {
        console.error("Error saving job:", error);
    }
};

// Format date for display
const formatDate = (date) => {
    if (!date) return "-";
    const d = new Date(date);
    return d.toLocaleDateString("en-CA"); // YYYY-MM-DD format
};

// Format date for API
const formatDateForApi = (date) => {
    if (!date) return null;
    const d = new Date(date);
    return d.toISOString().split("T")[0];
};

// Load jobs when personId changes
watch(
    () => props.personId,
    async (newId) => {
        if (newId) {
            await personUniversityJobStore.getJobsByPerson(newId, props.personType);
        } else {
            personUniversityJobStore.clearJobs();
        }
    },
    { immediate: true }
);

// Load jobs list on mount
onMounted(async () => {
    await jobStore.getJobs();
});
</script>
