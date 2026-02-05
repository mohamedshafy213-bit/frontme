<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end">
                <Button class="p-2! text-sm gap-2" @click="addDialogVisible = true" aria-label="Add Degree Division">
                    <CirclePercent class="w-5 h-5" />
                    <span class="font-semibold">
                        {{ $t("sis.degreeDivision.addDegreeDivision") }}
                    </span>
                </Button>
            </div>
        </div>
        <LoadingSection v-if="degreeDivisionStore.loading" />
        <div v-else-if="degreeDivisionsFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.degreeDivision.noDegreeDivisions") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.degreeDivision.noDegreeDivisionsDescription") }}
                </p>
            </div>
        </div>
        <DataTable v-else class="w-full h-full" :value="degreeDivisionsFiltered">
            <Column field="code" :header="$t('code')"></Column>
            <Column field="name" :header="$t('name')">
                <template #body="{ data }">
                    {{ locale === 'ar' ? data.nameAr : data.nameEn }}
                </template>
            </Column>
            <Column field="sortOrder" :header="$t('sis.degreeDivision.sortOrder')"></Column>
            <Column field="isActive" :header="$t('sis.degreeDivision.isActive')">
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
                    <EditButton @click="editDegreeDivision(data)" />
                    <DeleteButtonPrompt :itemType="$t('sis.degreeDivision.degreeDivision')" 
                        :itemName="locale === 'ar' ? data.nameAr : data.nameEn"
                        :confirm="() => degreeDivisionStore.deleteDegreeDivision(data.id)" />
                </template>
            </Column>
        </DataTable>
        <Paginator class="justify-self-end" :currentPage="page" :itemsPerPage="pageSize"
            :totalItems="degreeDivisionStore.degreeDivisions.length" @page-change="onPageChange" />
        <AddDegreeDivisionDialog v-model:visible="addDialogVisible" v-model:editData="editedDegreeDivision" />
    </div>
</template>
<script setup>
import AddDegreeDivisionDialog from "./addDegreeDivision.vue";
import { useDegreeDivisionStore } from "@/projects/sis/stores/degreeDivisionStore";

const degreeDivisionStore = useDegreeDivisionStore();
const { locale } = useI18n();
const addDialogVisible = ref(false);

const editedDegreeDivision = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const degreeDivisionsFiltered = computed(() => {
    return degreeDivisionStore.degreeDivisions
        .filter((degreeDivision) => {
            const searchLower = search.value.toLowerCase();
            return (
                degreeDivision.code?.toLowerCase().includes(searchLower) ||
                degreeDivision.nameAr?.toLowerCase().includes(searchLower) ||
                degreeDivision.nameEn?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editDegreeDivision = (data) => {
    editedDegreeDivision.value = data;
    addDialogVisible.value = true;
};

onMounted(() => {
    degreeDivisionStore.getDegreeDivisions();
});

onUnmounted(() => {
    degreeDivisionStore.$dispose();
});
</script>

