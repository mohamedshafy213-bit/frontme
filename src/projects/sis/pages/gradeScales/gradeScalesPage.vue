<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end">
                <Button
                    class="p-2! text-sm gap-2"
                    @click="addGradeScaleDialogVisible = true"
                    aria-label="Add Grade Scale"
                >
                    <Scale class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("sis.gradeScale.addGradeScale") }}
                    </span>
                </Button>
            </div>
        </div>
        <div
            v-if="gradeScaleStore.loading"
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
            v-else-if="gradeScalesFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
        >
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
        <DataTable 
            v-else 
            class="w-full h-full" 
            :value="gradeScalesFiltered"
            v-model:expandedRows="expandedRows"
            dataKey="id"
            @rowExpand="onRowExpand"
        >
            <template #header>
                <div class="flex flex-wrap justify-end gap-2">
                    <Button variant="text" icon="pi pi-plus" :label="$t('sis.gradeScale.expandAll')" @click="expandAll" />
                    <Button variant="text" icon="pi pi-minus" :label="$t('sis.gradeScale.collapseAll')" @click="collapseAll" />
                </div>
            </template>
            <Column expander style="width: 5rem" />
            <Column field="title" :header="$t('sis.gradeScale.title')"></Column>
            <Column field="universityName" :header="$t('sis.gradeScale.university')"></Column>
            <Column field="academicYearName" :header="$t('sis.gradeScale.academicYear')"></Column>
            <Column field="gpScale" :header="$t('sis.gradeScale.gpScale')"></Column>
            <Column field="isDefault" :header="$t('sis.gradeScale.isDefault')">
                <template #body="{ data }">
                    <span
                        v-if="data.isDefault"
                        class="text-blue-500 bg-blue-500/10 px-2 py-1 rounded-md"
                    >
                        {{ $t("sis.gradeScale.default") }}
                    </span>
                    <span
                        v-else
                        class="text-surface-500 bg-surface-500/10 px-2 py-1 rounded-md"
                    >
                        {{ $t("sis.gradeScale.notDefault") }}
                    </span>
                </template>
            </Column>
            <Column field="isActive" :header="$t('sis.gradeScale.isActive')">
                <template #body="{ data }">
                    <span
                        v-if="data.isActive"
                        class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md"
                    >
                        {{ $t("sis.gradeScale.active") }}
                    </span>
                    <span
                        v-else
                        class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md"
                    >
                        {{ $t("sis.gradeScale.inactive") }}
                    </span>
                </template>
            </Column>
            <Column
                field="actions"
                :header="$t('actions')"
                headerClass="w-24"
                bodyClass="w-24 !p-0 !px-3"
            >
                <template #body="{ data }">
                    <EditButton @click="editGradeScale(data)" />
                    <DeleteButtonPrompt
                        :itemType="$t('sis.gradeScale.gradeScale')"
                        :itemName="data.title"
                        :confirm="() => gradeScaleStore.deleteGradeScale(data.id)"
                    />
                </template>
            </Column>
            <template #expansion="slotProps">
                <div class="p-4">
                    <div class="flex justify-between items-center mb-4">
                        <h5 class="text-lg font-semibold dark:text-white">
                            {{ $t('sis.gradeScaleItem.itemsFor') }} {{ slotProps.data.title }}
                        </h5>
                        <Button
                            class="p-2! text-sm gap-2"
                            @click="openAddItemDialog(slotProps.data)"
                            aria-label="Add Grade Scale Item"
                        >
                            <Plus class="w-4 h-4" />
                            <span class="font-semibold">
                                {{ $t("sis.gradeScaleItem.addItem") }}
                            </span>
                        </Button>
                    </div>
                    <div 
                        v-if="loadingItems[slotProps.data.id]" 
                        class="flex items-center justify-center py-8"
                    >
                        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
                    </div>
                    <div 
                        v-else-if="!gradeScaleItems[slotProps.data.id] || gradeScaleItems[slotProps.data.id].length === 0"
                        class="flex flex-col gap-2 items-center py-8 text-surface-500"
                    >
                        <OctagonX class="w-8 h-8" />
                        <span>{{ $t('sis.gradeScaleItem.noItems') }}</span>
                    </div>
                    <DataTable 
                        v-else 
                        :value="gradeScaleItems[slotProps.data.id]"
                        class="p-datatable-sm"
                    >
                        <Column field="title" :header="$t('sis.gradeScaleItem.title')" sortable></Column>
                        <Column field="gpaValue" :header="$t('sis.gradeScaleItem.gpaValue')" sortable>
                            <template #body="{ data }">
                                {{ data.gpaValue?.toFixed(2) }}
                            </template>
                        </Column>
                        <Column field="minPercent" :header="$t('sis.gradeScaleItem.minPercent')" sortable>
                            <template #body="{ data }">
                                {{ data.minPercent?.toFixed(1) }}%
                            </template>
                        </Column>
                        <Column field="maxPercent" :header="$t('sis.gradeScaleItem.maxPercent')" sortable>
                            <template #body="{ data }">
                                {{ data.maxPercent?.toFixed(1) }}%
                            </template>
                        </Column>
                        <Column field="description" :header="$t('description')"></Column>
                        <Column field="sortOrder" :header="$t('sis.gradeScaleItem.sortOrder')" sortable></Column>
                        <Column field="isPassing" :header="$t('sis.gradeScaleItem.isPassing')">
                            <template #body="{ data }">
                                <span
                                    v-if="data.isPassing"
                                    class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md"
                                >
                                    {{ $t("sis.gradeScaleItem.passing") }}
                                </span>
                                <span
                                    v-else
                                    class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md"
                                >
                                    {{ $t("sis.gradeScaleItem.failing") }}
                                </span>
                            </template>
                        </Column>
                        <Column
                            field="actions"
                            :header="$t('actions')"
                            headerClass="w-24"
                            bodyClass="w-24 !p-0 !px-3"
                        >
                            <template #body="{ data }">
                                <EditButton @click="editGradeScaleItem(data, slotProps.data)" />
                                <DeleteButtonPrompt
                                    :itemType="$t('sis.gradeScaleItem.gradeScaleItem')"
                                    :itemName="data.title"
                                    :confirm="() => deleteGradeScaleItem(data.id, slotProps.data.id)"
                                />
                            </template>
                        </Column>
                    </DataTable>
                </div>
            </template>
        </DataTable>
        <Paginator
            class="justify-self-end"
            :currentPage="page"
            :itemsPerPage="pageSize"
            :totalItems="gradeScaleStore.gradeScales.length"
            @page-change="onPageChange"
        />
        <AddGradeScaleDialog
            v-model:visible="addGradeScaleDialogVisible"
            v-model:editData="editedGradeScale"
        />
        <AddGradeScaleItemDialog
            v-model:visible="addGradeScaleItemDialogVisible"
            v-model:editData="editedGradeScaleItem"
            :gradeScaleId="selectedGradeScaleId"
            @saved="onGradeScaleItemSaved"
        />
    </div>
</template>
<script setup>
import AddGradeScaleDialog from "./addGradeScale.vue";
import AddGradeScaleItemDialog from "./addGradeScaleItem.vue";
import { useGradeScaleStore } from "@/projects/sis/stores/gradeScaleStore";

const gradeScaleStore = useGradeScaleStore();
const addGradeScaleDialogVisible = ref(false);
const addGradeScaleItemDialogVisible = ref(false);

const editedGradeScale = ref(null);
const editedGradeScaleItem = ref(null);
const selectedGradeScaleId = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const expandedRows = ref({});
const gradeScaleItems = ref({});
const loadingItems = ref({});

const gradeScalesFiltered = computed(() => {
    return gradeScaleStore.gradeScales
        .filter((gradeScale) => {
            const searchLower = search.value.toLowerCase();
            return (
                gradeScale.title?.toLowerCase().includes(searchLower) ||
                gradeScale.universityName?.toLowerCase().includes(searchLower) ||
                gradeScale.academicYearName?.toLowerCase().includes(searchLower)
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

// Row expansion handlers
const onRowExpand = async (event) => {
    const gradeScaleId = event.data.id;
    if (!gradeScaleItems.value[gradeScaleId]) {
        await loadGradeScaleItems(gradeScaleId);
    }
};

const loadGradeScaleItems = async (gradeScaleId) => {
    loadingItems.value[gradeScaleId] = true;
    try {
        const items = await gradeScaleStore.getGradeScaleItems(gradeScaleId);
        gradeScaleItems.value[gradeScaleId] = items;
    } catch (error) {
        console.error("Error loading grade scale items:", error);
        gradeScaleItems.value[gradeScaleId] = [];
    } finally {
        loadingItems.value[gradeScaleId] = false;
    }
};

const expandAll = () => {
    expandedRows.value = gradeScalesFiltered.value.reduce((acc, gs) => {
        acc[gs.id] = true;
        return acc;
    }, {});
    // Load items for all expanded rows
    gradeScalesFiltered.value.forEach(gs => {
        if (!gradeScaleItems.value[gs.id]) {
            loadGradeScaleItems(gs.id);
        }
    });
};

const collapseAll = () => {
    expandedRows.value = {};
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
    await loadGradeScaleItems(gradeScaleId);
};

const onGradeScaleItemSaved = async (gradeScaleId) => {
    await loadGradeScaleItems(gradeScaleId);
};

onMounted(() => {
    gradeScaleStore.getGradeScales();
    gradeScaleStore.fetchDropdownData();
});

onUnmounted(() => {
    gradeScaleStore.$dispose();
});
</script>
