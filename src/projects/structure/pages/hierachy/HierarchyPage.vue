<template>
    <div class="w-full h-full flex flex-col gap-4 p-4">
        <!-- Header with View Toggle -->
        <div class="flex items-center justify-between">
            <h1 class="text-2xl font-bold text-surface-800 dark:text-surface-100">
                {{ $t("hierarchy.title") }}
            </h1>
            <SelectButton v-model="currentView" :options="viewOptions" optionLabel="label" optionValue="value"
                :allowEmpty="false" class="shrink-0">
                <template #option="{ option }">
                    <div class="flex items-center gap-2 px-1">
                        <component :is="option.icon" class="w-4 h-4" />
                        <span>{{ option.label }}</span>
                    </div>
                </template>
            </SelectButton>
        </div>

        <!-- Content Area -->
        <div class="grow flex flex-col md:flex-row gap-4 min-h-0">
            <!-- Tree View -->
            <template v-if="currentView === 'tree'">
                <!-- Tree Panel -->
                <div class="w-full md:w-96 shrink-0">
                    <HierarchyTree @nodeSelect="onNodeSelect" />
                </div>

                <!-- Details Panel -->
                <div class="grow">
                    <UnitDetails v-if="hierarchyStore.selectedNode" :key="hierarchyStore.selectedNode.key"
                        @addChild="openAddChild" @editUnit="openEdit" @deleteUnit="openDelete" />
                    <div v-else
                        class="h-full flex items-center justify-center bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700">
                        <div class="text-center text-surface-500 dark:text-surface-400">
                            <Building2 class="w-16 h-16 mx-auto mb-4 opacity-50" />
                            <p class="text-lg">{{ $t("hierarchy.selectUnit") }}</p>
                        </div>
                    </div>
                </div>
            </template>

            <!-- Chart View -->
            <template v-else>
                <div class="grow relative">
                    <OrganizationChartView @nodeSelect="onNodeSelect" @addChild="openAddChild" @editUnit="openEdit"
                        @deleteUnit="openDelete" @addRoot="openAddRoot" />
                </div>
            </template>
        </div>
    </div>

    <!-- Add/Edit Dialog -->
    <UnitDialog v-model="dialogVisible" :parentId="dialogParentId" :editData="dialogEditData" />

    <!-- Delete Confirmation -->
    <DeleteDialog v-model="deleteVisible" :itemName="getNodeLabel(hierarchyStore.selectedNode)"
        :itemType="$t('hierarchy.unit')" :confirm="confirmDelete" />
</template>

<script setup>
import HierarchyTree from "./components/HierarchyTree.vue";
import UnitDetails from "./components/UnitDetails.vue";
import OrganizationChartView from "./components/OrganizationChartView.vue";
import UnitDialog from "./components/UnitDialog.vue";
import { useHierarchyStore } from "../../stores/hierarchyStore.js";

const hierarchyStore = useHierarchyStore();
const { t, locale } = useI18n();

// View toggle
const currentView = ref("tree");
const viewOptions = computed(() => [
    { label: t("hierarchy.treeView"), value: "tree", icon: "List" },
    { label: t("hierarchy.chartView"), value: "chart", icon: "LayoutGrid" },
]);

// Dialog state
const dialogVisible = ref(false);
const dialogParentId = ref(null);
const dialogEditData = ref(null);
const deleteVisible = ref(false);

// Get node label based on locale
const getNodeLabel = (node) => {
    if (!node) return "";
    return locale.value === "ar" ? node.label : node.labelEn || node.label;
};

// Node selection handler
const onNodeSelect = (node) => {
    hierarchyStore.selectedNode = node;
};

// Open add root dialog
const openAddRoot = () => {
    dialogEditData.value = null;
    dialogParentId.value = null;
    dialogVisible.value = true;
};

// Open add child dialog
const openAddChild = () => {
    if (!hierarchyStore.selectedNode) return;
    dialogEditData.value = null;
    dialogParentId.value = hierarchyStore.selectedNode.key;
    dialogVisible.value = true;
};

// Open edit dialog
const openEdit = () => {
    if (!hierarchyStore.selectedNode) return;
    dialogEditData.value = hierarchyStore.selectedNode;
    dialogParentId.value = hierarchyStore.selectedNode.parentId;
    dialogVisible.value = true;
};

// Open delete dialog
const openDelete = () => {
    if (!hierarchyStore.selectedNode) return;
    deleteVisible.value = true;
};

// Confirm delete
const confirmDelete = async () => {
    await hierarchyStore.deleteUnit(hierarchyStore.selectedNode.key);
    deleteVisible.value = false;
};

onMounted(() => {
    // Load hierarchy data
    hierarchyStore.getHierarchy();
});

onUnmounted(() => {
    // Clear selection when leaving page
    hierarchyStore.clearSelection();
});
</script>

