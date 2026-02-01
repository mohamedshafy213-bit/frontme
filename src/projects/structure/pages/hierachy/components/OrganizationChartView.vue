<template>
    <div class="h-full flex flex-col gap-4">
        <!-- Header with search -->
        <div class="flex flex-row gap-2">
            <div class="grow relative">
                <Search class="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                <InputText v-model="searchQuery" :placeholder="$t('hierarchy.search')" class="w-full ps-10" />
            </div>
        </div>

        <!-- OrganizationChart Container -->
        <div
            class="grow overflow-auto bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700 p-4">
            <OrganizationChart v-if="chartData" :value="chartData" selectionMode="single"
                v-model:selectionKeys="selectionKeys" @nodeSelect="onNodeSelect" collapsible>
                <template #default="slotProps">
                    <div class="flex flex-col items-center p-3 cursor-pointer transition-all duration-200"
                        :class="[
                            isNodeSelected(slotProps.node)
                                ? 'bg-primary-100 dark:bg-primary-900/40 border-primary-500'
                                : 'bg-surface-100 dark:bg-surface-700 border-surface-300 dark:border-surface-600 hover:bg-surface-200 dark:hover:bg-surface-600',
                            'rounded-lg border-2 min-w-40'
                        ]">
                        <div class="flex items-center gap-2 mb-1">
                            <Building2 class="w-5 h-5 text-primary-600 dark:text-primary-400" />
                            <span class="font-semibold text-surface-800 dark:text-surface-100">
                                {{ getNodeLabel(slotProps.node) }}
                            </span>
                        </div>
                        <span v-if="slotProps.node.data?.code"
                            class="text-xs text-surface-500 bg-surface-200 dark:bg-surface-600 px-2 py-0.5 rounded">
                            {{ slotProps.node.data.code }}
                        </span>
                        <div v-if="slotProps.node.children?.length" class="text-xs text-surface-400 mt-1">
                            {{ slotProps.node.children.length }} {{ $t('hierarchy.childrenCount') }}
                        </div>
                    </div>
                </template>
            </OrganizationChart>

            <!-- Empty state -->
            <div v-if="!chartData || !chartData.key" class="flex flex-col items-center justify-center h-full py-12">
                <Building2 class="w-16 h-16 text-surface-400 mb-4" />
                <p class="text-surface-500 dark:text-surface-400">{{ $t("hierarchy.noUnits") }}</p>
            </div>
        </div>

        <!-- Floating Action Buttons -->
        <div class="fixed bottom-6 end-6 flex flex-col gap-2 z-50">
            <!-- Add Child (when node selected) -->
            <Button v-if="hierarchyStore.selectedNode" @click="$emit('addChild')"
                class="rounded-full! w-12 h-12 shadow-lg justify-center" v-tooltip.left="$t('hierarchy.addChild')">
                <UserPlus class="w-5 h-5" />
            </Button>

            <!-- Edit (when node selected) -->
            <Button v-if="hierarchyStore.selectedNode" @click="$emit('editUnit')" severity="secondary"
                class="rounded-full! w-12 h-12 shadow-lg justify-center" v-tooltip.left="$t('common.edit')">
                <Pencil class="w-5 h-5" />
            </Button>

            <!-- Delete (when node selected and no children) -->
            <ContrastButton v-if="hierarchyStore.selectedNode && canDelete" @click="$emit('deleteUnit')"
                severity="danger" class="rounded-full! w-12 h-12 shadow-lg justify-center"
                v-tooltip.left="$t('common.delete')">
                <Trash class="w-5 h-5" />
            </ContrastButton>

            <!-- Add Root Unit -->
            <Button @click="$emit('addRoot')" class="rounded-full! w-12 h-12 shadow-lg justify-center"
                v-tooltip.left="$t('hierarchy.addRootUnit')">
                <Plus class="w-5 h-5" />
            </Button>
        </div>
    </div>
</template>

<script setup>
import OrganizationChart from "@/volt/OrganizationChart.vue";
import { useHierarchyStore } from "../../../stores/hierarchyStore.js";

const emit = defineEmits(["nodeSelect", "addChild", "editUnit", "deleteUnit", "addRoot"]);

const hierarchyStore = useHierarchyStore();
const selectionKeys = ref({});
const searchQuery = ref("");

const { locale } = useI18n();

// Get label based on current locale
const getNodeLabel = (node) => {
    if (!node?.data) return node?.label || "";
    return locale.value === "ar" ? node.data.label : (node.data.labelEn || node.data.label);
};

// Transform tree data to OrganizationChart format
const transformToOrgChart = (nodes) => {
    if (!nodes || !Array.isArray(nodes) || nodes.length === 0) return null;

    const transform = (node) => ({
        key: node.key,
        label: getNodeLabel({ data: node }),
        data: {
            key: node.key,
            label: node.label,
            labelEn: node.labelEn,
            code: node.code,
            parentId: node.parentId,
            level: node.level,
        },
        children: node.children?.map(transform) || [],
    });

    // If multiple root nodes, create a virtual root (or just use first)
    if (nodes.length === 1) {
        return transform(nodes[0]);
    }

    // Multiple roots - just use first one for org chart display
    return transform(nodes[0]);
};

// Filter tree based on search query
const filterNodes = (node, query) => {
    if (!query || query.trim() === "") return node;

    const lowerQuery = query.toLowerCase().trim();
    const matchesSearch =
        node.label?.toLowerCase().includes(lowerQuery) ||
        node.labelEn?.toLowerCase().includes(lowerQuery) ||
        node.code?.toLowerCase().includes(lowerQuery);

    const filteredChildren = node.children
        ?.map(child => filterNodes(child, query))
        .filter(child => child !== null) || [];

    if (matchesSearch || filteredChildren.length > 0) {
        return {
            ...node,
            children: filteredChildren.length > 0 ? filteredChildren : node.children,
        };
    }
    return null;
};

const chartData = computed(() => {
    const tree = hierarchyStore.hierarchyTree;
    if (!tree || tree.length === 0) return null;

    // Apply search filter first
    let filteredTree = tree;
    if (searchQuery.value.trim()) {
        filteredTree = tree
            .map(node => filterNodes(node, searchQuery.value))
            .filter(node => node !== null);
    }

    return transformToOrgChart(filteredTree);
});

// Check if node is selected
const isNodeSelected = (node) => {
    return hierarchyStore.selectedNode?.key === node?.key;
};

// Check if selected node can be deleted
const canDelete = computed(() => {
    const selected = hierarchyStore.selectedNode;
    if (!selected) return false;
    return !selected.children || selected.children.length === 0;
});

// Handle node selection
const onNodeSelect = (node) => {
    if (!node) return;

    // Find the original node in the tree to get parent info
    const originalNode = hierarchyStore.findNodeInTree(hierarchyStore.hierarchyTree, node.key);
    if (originalNode) {
        const parentKey = hierarchyStore.findParentNode(hierarchyStore.hierarchyTree, node.key);
        hierarchyStore.selectedNode = {
            ...originalNode,
            parentId: parentKey,
        };
        emit("nodeSelect", hierarchyStore.selectedNode);
    }
};

// Watch for external selection changes
watch(() => hierarchyStore.selectedNode, (newNode) => {
    if (newNode) {
        selectionKeys.value = { [newNode.key]: true };
    } else {
        selectionKeys.value = {};
    }
}, { immediate: true });
</script>

