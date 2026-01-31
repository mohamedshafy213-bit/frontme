<template>
    <div class="h-full flex flex-col gap-3">
        <!-- Header with search -->
        <div class="flex flex-row gap-2">
            <div class="grow relative">
                <Search class="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                <InputText v-model="searchQuery" :placeholder="$t('hierarchy.search')" class="w-full ps-10" />
            </div>
        </div>

        <!-- Tree Container -->
        <div
            class="grow overflow-y-auto bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700 p-2">
            <Tree v-model:selectionKeys="selectedKey" :value="filteredTree" selectionMode="single"
                @nodeSelect="onNodeSelect" @nodeUnselect="onNodeUnselect" class="w-full bg-transparent!">
                <template #togglericon="{ expanded }">
                    <ChevronDown v-if="expanded" class="w-4 h-4 text-surface-500" />
                    <ChevronLeft v-else class="w-4 h-4 text-surface-500 rtl:rotate-180" />
                </template>
                <template #nodeicon>
                    <Building2 class="w-5 h-5 text-primary-500 me-2" />
                </template>
                <template #default="{ node }">
                    <div class="flex flex-row items-center gap-2">
                        <span class="text-base font-medium">
                            {{ getNodeLabel(node) }}
                        </span>
                        <span v-if="node.code"
                            class="text-xs text-surface-400 bg-surface-200 dark:bg-surface-700 px-2 py-0.5 rounded">
                            {{ node.code }}
                        </span>
                    </div>
                </template>
                <template #empty>
                    <div class="flex flex-col items-center justify-center h-full">
                        <ExclamationCircle class="w-12 h-12 text-surface-500" />
                        <p class="mt-2 text-surface-500">{{ $t("hierarchy.noUnits") }}</p>
                    </div>
                </template>
            </Tree>
        </div>

        <!-- Add Root Unit Button -->
        <Button @click="addVisible = true" class="w-full justify-center gap-2">
            <Plus class="w-5 h-5" />
            <span class="font-semibold">{{ $t("hierarchy.addRootUnit") }}</span>
        </Button>
    </div>

    <!-- Add Dialog -->
    <UnitDialog v-model="addVisible" :parentId="null" :editData="null" />
</template>

<script setup>
import UnitDialog from "./UnitDialog.vue";
import { useHierarchyStore } from "../../../stores/hierarchyStore.js";

const emit = defineEmits(["nodeSelect"]);

const hierarchyStore = useHierarchyStore();
const addVisible = ref(false);
const selectedKey = ref(null);
const searchQuery = ref("");

const { t, locale } = useI18n();

// Get label based on current locale
const getNodeLabel = (node) => {
    return locale.value === "ar" ? node.label : node.labelEn || node.label;
};

// Find parent node in tree
const findParentNode = (tree, targetKey) => {
    for (const node of tree) {
        if (node.children) {
            const found = node.children.find((child) => child.key === targetKey);
            if (found) {
                return node.key;
            }
            const parentKey = findParentNode(node.children, targetKey);
            if (parentKey) {
                return parentKey;
            }
        }
    }
    return null;
};

// Filter tree based on search query
const filterTree = (nodes, query) => {
    if (!query || query.trim() === "") {
        return nodes;
    }

    const lowerQuery = query.toLowerCase().trim();

    return nodes
        .map((node) => {
            const matchesSearch =
                node.label?.toLowerCase().includes(lowerQuery) ||
                node.labelEn?.toLowerCase().includes(lowerQuery) ||
                node.code?.toLowerCase().includes(lowerQuery) ||
                false;

            // Recursively filter children
            const filteredChildren = node.children
                ? filterTree(node.children, query)
                : [];

            // Include node if it matches or has matching children
            if (matchesSearch || filteredChildren.length > 0) {
                return {
                    ...node,
                    children:
                        filteredChildren.length > 0
                            ? filteredChildren
                            : node.children,
                };
            }
            return null;
        })
        .filter((node) => node !== null);
};

const filteredTree = computed(() => {
    return filterTree(hierarchyStore.hierarchyTree, searchQuery.value);
});

const onNodeSelect = (node) => {
    const parentKey = findParentNode(hierarchyStore.hierarchyTree, node.key);
    node.parentId = parentKey;
    hierarchyStore.selectedNode = node;
    emit("nodeSelect", node);
};

const onNodeUnselect = () => {
    // Optional: handle unselect
};
</script>
