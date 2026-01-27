<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end">
                <Button class="p-2! text-sm gap-2" @click="addDialogVisible = true" aria-label="Add Enrollment Type">
                    <ClipboardList class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("sis.enrollmentType.addEnrollmentType") }}
                    </span>
                </Button>
            </div>
        </div>
        <LoadingSection v-if="enrollmentTypeStore.loading" />
        <div v-else-if="enrollmentTypesFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.enrollmentType.noEnrollmentTypes") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.enrollmentType.noEnrollmentTypesDescription") }}
                </p>
            </div>
        </div>
        <DataTable v-else class="w-full h-full" :value="enrollmentTypesFiltered">
            <Column field="nameAr" :header="$t('nameAr')"></Column>
            <Column field="nameEn" :header="$t('nameEn')"></Column>
            <Column field="isActive" :header="$t('isActive')">
                <template #body="{ data }">
                    <span v-if="data.isActive" class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md">
                        {{ $t("yes") }}
                    </span>
                    <span v-else class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md">
                        {{ $t("no") }}
                    </span>
                </template>
            </Column>
            <Column field="actions" :header="$t('actions')" headerClass="w-24" bodyClass="w-24 !p-0 !px-3">
                <template #body="{ data }">
                    <EditButton @click="editEnrollmentType(data)" />
                    <DeleteButtonPrompt :itemType="$t('sis.enrollmentType.enrollmentType')" 
                        :itemName="locale === 'ar' ? data.nameAr : data.nameEn"
                        :confirm="() => enrollmentTypeStore.deleteEnrollmentType(data.id)" />
                </template>
            </Column>
        </DataTable>
        <Paginator class="justify-self-end" :currentPage="page" :itemsPerPage="pageSize"
            :totalItems="enrollmentTypeStore.enrollmentTypes.length" @page-change="onPageChange" />
        <AddEnrollmentTypeDialog v-model:visible="addDialogVisible" v-model:editData="editedEnrollmentType" />
    </div>
</template>
<script setup>
import { useI18n } from "vue-i18n";
import AddEnrollmentTypeDialog from "./addEnrollmentType.vue";
import { useEnrollmentTypeStore } from "@/projects/sis/stores/enrollmentTypeStore";

const { locale } = useI18n();
const enrollmentTypeStore = useEnrollmentTypeStore();
const addDialogVisible = ref(false);

const editedEnrollmentType = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const enrollmentTypesFiltered = computed(() => {
    return enrollmentTypeStore.enrollmentTypes
        .filter((enrollmentType) => {
            const searchLower = search.value.toLowerCase();
            return (
                enrollmentType.nameAr?.toLowerCase().includes(searchLower) ||
                enrollmentType.nameEn?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editEnrollmentType = (data) => {
    editedEnrollmentType.value = data;
    addDialogVisible.value = true;
};

onMounted(() => {
    enrollmentTypeStore.getEnrollmentTypes();
});

onUnmounted(() => {
    enrollmentTypeStore.$dispose();
});
</script>

