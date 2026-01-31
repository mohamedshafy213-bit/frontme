<template>
    <div
        class="h-full flex flex-col gap-4 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700 p-4">
        <!-- Header -->
        <div
            class="flex items-center gap-3 p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg border border-primary-200 dark:border-primary-800">
            <Building2 class="w-8 h-8 text-primary-600 dark:text-primary-400" />
            <div class="grow">
                <h2 class="text-xl font-bold text-surface-800 dark:text-surface-100">
                    {{ getNodeLabel(selectedNode) }}
                </h2>
                <span v-if="selectedNode.code" class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("hierarchy.shortName") }}: {{ selectedNode.code }}
                </span>
            </div>
        </div>

        <!-- Unit Info -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Arabic Name -->
            <div class="flex flex-col gap-1">
                <label class="text-sm font-medium text-surface-500 dark:text-surface-400">
                    {{ $t("hierarchy.nameAr") }}
                </label>
                <div class="p-3 bg-surface-100 dark:bg-surface-700 rounded-lg text-surface-800 dark:text-surface-100">
                    {{ selectedNode.label }}
                </div>
            </div>

            <!-- English Name -->
            <div class="flex flex-col gap-1">
                <label class="text-sm font-medium text-surface-500 dark:text-surface-400">
                    {{ $t("hierarchy.nameEn") }}
                </label>
                <div class="p-3 bg-surface-100 dark:bg-surface-700 rounded-lg text-surface-800 dark:text-surface-100">
                    {{ selectedNode.labelEn }}
                </div>
            </div>

            <!-- Hierarchy Path -->
            <div class="flex flex-col gap-1 md:col-span-2">
                <label class="text-sm font-medium text-surface-500 dark:text-surface-400">
                    {{ $t("hierarchy.path") }}
                </label>
                <div
                    class="p-3 bg-surface-100 dark:bg-surface-700 rounded-lg text-surface-800 dark:text-surface-100 text-sm">
                    {{ hierarchyPath }}
                </div>
            </div>

            <!-- Level -->
            <div class="flex flex-col gap-1">
                <label class="text-sm font-medium text-surface-500 dark:text-surface-400">
                    {{ $t("hierarchy.level") }}
                </label>
                <div class="p-3 bg-surface-100 dark:bg-surface-700 rounded-lg text-surface-800 dark:text-surface-100">
                    {{ unitLevel }}
                </div>
            </div>

            <!-- Children Count -->
            <div class="flex flex-col gap-1">
                <label class="text-sm font-medium text-surface-500 dark:text-surface-400">
                    {{ $t("hierarchy.childrenCount") }}
                </label>
                <div class="p-3 bg-surface-100 dark:bg-surface-700 rounded-lg text-surface-800 dark:text-surface-100">
                    {{ selectedNode.children?.length || 0 }}
                </div>
            </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex flex-row gap-3 pt-4 border-t border-surface-200 dark:border-surface-700">
            <Button @click="addChild" class="gap-2">
                <Plus class="w-4 h-4" />
                {{ $t("hierarchy.addChild") }}
            </Button>
            <SecondaryButton @click="editUnit" class="gap-2">
                <Pencil class="w-4 h-4" />
                {{ $t("common.edit") }}
            </SecondaryButton>
            <ContrastButton v-if="canDelete" @click="deleteVisible = true" class="gap-2" severity="danger">
                <Trash class="w-4 h-4" />
                {{ $t("common.delete") }}
            </ContrastButton>
        </div>
    </div>

    <!-- Add/Edit Dialog -->
    <UnitDialog v-model="addVisible" :parentId="parentIdForDialog" :editData="editedUnit" />

    <!-- Delete Confirmation -->
    <DeleteDialog v-model="deleteVisible" :itemName="getNodeLabel(selectedNode)" :itemType="$t('hierarchy.unit')"
        :confirm="confirmDelete" />
</template>

<script setup>
import UnitDialog from "./UnitDialog.vue";
import { useHierarchyStore } from "../../../stores/hierarchyStore.js";

const hierarchyStore = useHierarchyStore();
const { locale } = useI18n();

const selectedNode = computed(() => hierarchyStore.selectedNode);

const addVisible = ref(false);
const deleteVisible = ref(false);
const editedUnit = ref(null);
const parentIdForDialog = ref(null);

// Get label based on locale
const getNodeLabel = (node) => {
    if (!node) return "";
    return locale.value === "ar" ? node.label : node.labelEn || node.label;
};

// Get hierarchy path
const hierarchyPath = computed(() => {
    if (!selectedNode.value) return "";
    return hierarchyStore.getHierarchyPathString(selectedNode.value.key);
});

// Get unit level
const unitLevel = computed(() => {
    if (!selectedNode.value) return 0;
    return hierarchyStore.getUnitLevel(selectedNode.value.key);
});

// Check if unit can be deleted (no children)
const canDelete = computed(() => {
    if (!selectedNode.value) return false;
    return !selectedNode.value.children || selectedNode.value.children.length === 0;
});

// Add child unit
const addChild = () => {
    editedUnit.value = null;
    parentIdForDialog.value = selectedNode.value.key;
    addVisible.value = true;
};

// Edit unit
const editUnit = () => {
    editedUnit.value = selectedNode.value;
    parentIdForDialog.value = selectedNode.value.parentId;
    addVisible.value = true;
};

// Confirm delete
const confirmDelete = async () => {
    await hierarchyStore.deleteUnit(selectedNode.value.key);
    deleteVisible.value = false;
};
</script>
