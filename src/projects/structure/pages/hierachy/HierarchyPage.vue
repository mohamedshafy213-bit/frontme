<template>
    <div class="w-full h-full flex flex-col md:flex-row gap-4 p-4">
        <!-- Tree Panel -->
        <div class="w-full md:w-96 shrink-0">
            <HierarchyTree @nodeSelect="onNodeSelect" />
        </div>

        <!-- Details Panel -->
        <div class="grow">
            <UnitDetails v-if="hierarchyStore.selectedNode" :key="hierarchyStore.selectedNode.key" />
            <div v-else
                class="h-full flex items-center justify-center bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700">
                <div class="text-center text-surface-500 dark:text-surface-400">
                    <Building2 class="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p class="text-lg">{{ $t("hierarchy.selectUnit") }}</p>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import HierarchyTree from "./components/HierarchyTree.vue";
import UnitDetails from "./components/UnitDetails.vue";
import { useHierarchyStore } from "../../stores/hierarchyStore.js";

const hierarchyStore = useHierarchyStore();

const onNodeSelect = (node) => {
    hierarchyStore.selectedNode = node;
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
