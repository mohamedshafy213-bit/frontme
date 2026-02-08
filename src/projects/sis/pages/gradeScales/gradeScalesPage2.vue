<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end">
                <Button class="p-2! text-sm gap-2" @click="addGradeScaleDialogVisible = true"
                    aria-label="Add Grade Scale">
                    <Scale class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("sis.gradeScale.addGradeScale") }}
                    </span>
                </Button>
            </div>
        </div>
        <LoadingSection v-if="gradeScaleStore.loading" />
        <div v-else-if="gradeScalesFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.gradeScale.noGradeScales") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.gradeScale.noGradeScalesDescription") }}
                </p>
            </div>
        </div>
        <div v-else class="flex  gap-4 h-full">
            <Listbox v-model="selectedRows" :options="gradeScalesFiltered" option-label="title" class="w-1/5 h-full " />
            <div class="w-4/5 h-full flex flex-col">
                <!-- Master Header -->
                <div v-if="selectedRows"
                    class="bg-surface-50 dark:bg-surface-900 rounded-2xl p-4 border border-surface-200 dark:border-surface-700">
                    <div class="flex w-full items-start justify-between gap-6">
                        <div class="flex flex-col w-full gap-2 ">

                            <div class=" flex  items-center gap-20 ">
                                <h2 class="text-xl font-bold dark:text-white">
                                    {{ selectedRows.title }}
                                </h2>
                                
                                <p class="rounded-md bg-surface-100 dark:bg-surface-800 px-2 py-1 min-w-max ">
                                    {{ getGradingTypeLabel(selectedRows.type) }}
                                </p>
                                <p class=" rounded-md bg-surface-100 dark:bg-surface-800 px-2 py-1 min-w-max">
                                    
                                    {{ $t("sis.gradeScale.maxValue") }}: {{ selectedRows.maxValue }}
                                </p>
                                <p v-if="selectedRows.isDefault" class="text-blue-500 rounded-md bg-surface-100 dark:bg-surface-800 px-2 py-1">
                                    {{ $t("sis.gradeScale.default") }}
                                </p>
                                <p v-else class="text-surface-500 bg-surface-100 dark:bg-surface-800 rounded-md bg-surface-100 dark:bg-surface-800 px-2 py-1">
                                    {{ $t("sis.gradeScale.notDefault") }}
                                </p>
                            </div>
                            <p class="text-base text-surface-500 dark:text-surface-400 mb-5 ml-5">
                                {{ selectedRows.description || "-" }}
                            </p>

                        </div>

                        <div class="flex items-center gap-3 w-full justify-end">
                            <Button class="p-2! text-sm gap-2 space-x-2" @click="openAddItemDialog(selectedRows)"
                                aria-label="Add Grade Scale Item">
                                <Plus class="w-4 h-4" />
                                <span class="font-semibold">
                                    {{ $t("sis.gradeScaleItem.addItem") }}
                                </span>
                            </Button>
                            <EditButton @click="editGradeScale(selectedRows)" />
                            <DeleteButtonPrompt :itemType="$t('sis.gradeScale.gradeScale')"
                                :itemName="selectedRows.title"
                                :confirm="() => gradeScaleStore.deleteGradeScale(selectedRows.id)" />
                        </div>
                    </div>
                    <div class="p-4 bg-white dark:bg-surface-900 rounded-b-2xl">
                        <div v-if="gradeScaleStore.loading" class="flex items-center justify-center py-8">
                            <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
                        </div>
                        <div v-else-if="!selectedRows.gradeScaleItems || selectedRows.gradeScaleItems.length === 0"
                            class="flex flex-col gap-2 items-center py-8 text-surface-500">
                            <OctagonX class="w-8 h-8" />
                            <span>{{ $t('sis.gradeScaleItem.noItems') }}</span>
                        </div>
                        <DataTable paginator :rows="5" v-else :value="selectedRows.gradeScaleItems" class="p-datatable-sm">
                            <Column field="title" :header="$t('sis.gradeScaleItem.title')" sortable></Column>
                            <Column field="minPercent" :header="$t('sis.gradeScaleItem.minPercent')" sortable>
                                <template #body="{ data }">
                                    {{ data.minPercent }}%
                                </template>
                            </Column>
                            <Column field="maxPercent" :header="$t('sis.gradeScaleItem.maxPercent')" sortable>
                                <template #body="{ data }">
                                    {{ data.maxPercent }}%
                                </template>
                            </Column>
                            <Column field="actions" :header="$t('actions')" headerClass="w-24"
                                bodyClass="w-24 !p-0 !px-3">
                                <template #body="{ data }">
                                    <EditButton @click="editGradeScaleItem(data, slotProps.data)" />
                                    <DeleteButtonPrompt :itemType="$t('sis.gradeScaleItem.gradeScaleItem')"
                                        :itemName="data.title"
                                        :confirm="() => deleteGradeScaleItem(data.id, slotProps.data.id)" />
                                </template>
                            </Column>
                        </DataTable>
                    </div>

                </div>
                <div v-else-if="!selectedRows"
                    class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
                    <div class="flex flex-col gap-4 items-center">
                        <OctagonX class="w-10 h-10 text-surface-500" />
                        <h1 class="text-2xl font-bold dark:text-white">
                            {{ $t("sis.gradeScale.SelectFromList") }}
                        </h1>

                    </div>
                </div>



            </div>
        </div>
        <Paginator class="justify-self-end" :currentPage="page" :itemsPerPage="pageSize"
            :totalItems="gradeScaleStore.gradeScales.length" @page-change="onPageChange" />
        <AddGradeScaleDialog v-model:visible="addGradeScaleDialogVisible" v-model:editData="editedGradeScale" />
        <AddGradeScaleItemDialog v-model:visible="addGradeScaleItemDialogVisible"
            v-model:editData="editedGradeScaleItem" :gradeScaleId="selectedGradeScaleId"
            @saved="onGradeScaleItemSaved" />
    </div>
</template>


<script setup>
import AddGradeScaleDialog from "./addGradeScale.vue";
import AddGradeScaleItemDialog from "./addGradeScaleItem.vue";
import { useGradeScaleStore } from "@/projects/sis/stores/gradeScaleStore";
import { getGradingTypeOptions } from "@/projects/sis/enums.js";

const { t } = useI18n();
const gradingTypeOptions = getGradingTypeOptions();

const getGradingTypeLabel = (type) => {
    const option = gradingTypeOptions.find(opt => opt.value === type);
    return option ? option.label : '-';
};

const gradeScaleStore = useGradeScaleStore();
const addGradeScaleDialogVisible = ref(false);
const addGradeScaleItemDialogVisible = ref(false);

const editedGradeScale = ref(null);
const editedGradeScaleItem = ref(null);
const selectedGradeScaleId = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");
const selectedRows = ref();
const expandedRows = ref({});
const gradeScaleItems = ref({});
const loadingItems = ref({});

const gradeScalesFiltered = computed(() => {
    return gradeScaleStore.gradeScales
        .filter((gradeScale) => {
            const searchLower = search.value.toLowerCase();
            return (
                gradeScale.title?.toLowerCase().includes(searchLower) ||
                gradeScale.description?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editGradeScale = (data) => {
    editedGradeScale.value = data;
    addGradeScaleDialogVisible.value = true;
};

// Grade Scale Item handlers
const openAddItemDialog = (gradeScale) => {
    selectedGradeScaleId.value = gradeScale.id;
    editedGradeScaleItem.value = null;
    addGradeScaleItemDialogVisible.value = true;
};

const editGradeScaleItem = (item, gradeScale) => {
    selectedGradeScaleId.value = gradeScale.id;
    editedGradeScaleItem.value = item;
    addGradeScaleItemDialogVisible.value = true;
};

const deleteGradeScaleItem = async (itemId, gradeScaleId) => {
    await gradeScaleStore.deleteGradeScaleItem(itemId);
    await gradeScaleStore.getGradeScales(gradeScaleId);
};

const onGradeScaleItemSaved = async (gradeScaleId) => {
    await gradeScaleStore.getGradeScales(gradeScaleId);
};

onMounted(() => {
    gradeScaleStore.getGradeScales();
    gradeScaleStore.fetchDropdownData();
});

onUnmounted(() => {
    gradeScaleStore.$dispose();
});
</script>
