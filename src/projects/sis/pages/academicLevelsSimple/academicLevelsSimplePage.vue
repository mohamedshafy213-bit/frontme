<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end">
                <Button
                    class="p-2! text-sm gap-2"
                    @click="addMainLevel"
                    aria-label="Add Academic Level"
                >
                    <GraduationCap class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("sis.academicLevel.addMainLevel") }}
                    </span>
                </Button>
            </div>
        </div>
        <LoadingSection v-if="academicLevelStore.loading" />
        <div
            v-else-if="filteredLevels.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
        >
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.academicLevel.noAcademicLevels") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.academicLevel.noAcademicLevelsDescription") }}
                </p>
            </div>
        </div>
        <TreeTable
            v-else
            v-model:expandedKeys="expandedKeys"
            v-model:selectionKeys="selectionKeys"
            :value="filteredLevels"
            @node-select="onNodeSelect"
            selectionMode="single"
            class="w-full h-full"
            tableStyle="min-width: 50rem"
        >
            <Column field="label" :header="$t('sis.academicLevel.title')" expander>
                <template #body="slotProps">
                            <span class="font-semibold">
                                {{ slotProps.node.label }}
                            </span>
                </template>
            </Column>
            <Column field="shortName" :header="$t('sis.academicLevel.shortName')" >
                <template #body="slotProps">
                    <span
                        v-if="slotProps.node.code"
                        class="text-surface-600 dark:text-surface-400"
                    >
                        {{ slotProps.node.code }}
                    </span>
                    <span v-else class="text-surface-400 dark:text-surface-500">
                        -
                    </span>
                </template>
            </Column>
            <Column :header="$t('actions')" headerClass="w-34" bodyClass="w-34 !p-0 !px-3">
                <template #body="slotProps">
                    <div class="flex items-center gap-2">
                        <Button
                            @click.stop="addSubLevel(slotProps.node)"
                            v-tooltip.top="$t('sis.academicLevel.addSubLevel')"
                            class="bg-transparent rounded-full! w-9 h-9 p-1! border-none hover:bg-green-500/10! hover:dark:bg-green-500/20!"
                        >
                            <ListFilterPlus class="w-4 h-4 text-green-500!" />
                        </Button>
                        <Button
                            @click.stop="configureLevel(slotProps.node)"
                            v-tooltip.top="$t('sis.academicLevel.configureLevel')"
                            class="bg-transparent rounded-full! w-9 h-9 p-1! border-none hover:bg-gray-500/10! hover:dark:bg-gray-500/20!"
                        >
                            <Settings class="w-4 h-4 text-gray-500!" />
                        </Button>
                        <!-- <Button
                            @click.stop="toggleLevelStatus(slotProps.node)"
                            v-tooltip.top="slotProps.node.data?.isActive ? $t('sis.academicLevel.deactivateLevel') : $t('sis.academicLevel.activateLevel')"
                            :class="slotProps.node.data?.isActive 
                                ? 'bg-transparent rounded-full! w-9 h-9 p-1! border-none hover:bg-orange-500/10! hover:dark:bg-orange-500/20!'
                                : 'bg-transparent rounded-full! w-9 h-9 p-1! border-none hover:bg-green-500/10! hover:dark:bg-green-500/20!'"
                        >
                            <component
                                :is="slotProps.node.data?.isActive ? 'CircleOff' : 'CheckCircle'"
                                :class="slotProps.node.data?.isActive ? 'w-4 h-4 text-orange-500!' : 'w-4 h-4 text-green-500!'"
                            />
                        </Button> -->
                        <EditButton @click.stop="editAcademicLevel(slotProps.node)" />
                        <DeleteButtonPrompt
                            :itemType="$t('sis.academicLevel.academicLevel')"
                            :itemName="slotProps.node.label"
                            :confirm="() => deleteAcademicLevel(slotProps.node.key)"
                        />
                    </div>
                </template>
            </Column>
        </TreeTable>
        <AddAcademicLevelSimple
            v-model:visible="addAcademicLevelDialogVisible"
            v-model:editData="editedAcademicLevel"
            v-model:selectedTreeNode="selectedTreeNodeForDialog"
        />
        <ConfigureLevelDialog
            v-model:visible="configureLevelDialogVisible"
            :selectedNode="selectedNodeForConfigure"
        />
        <DeleteDialog
            v-model="deleteDialogVisible"
            :itemType="$t('sis.academicLevel.academicLevel')"
            :itemName="selectedNodeForAction?.label"
            :isDeactivate="isDeactivateMode"
            :isActivate="isActivateMode"
            :confirm="confirmAction"
        />
    </div>
</template>
<script setup>
import AddAcademicLevelSimple from "./addAcademicLevelSimple.vue";
import ConfigureLevelDialog from "../academicLevel/ConfigureLevelDialog.vue";
import DeleteDialog from "@/components/DeleteDialog.vue";
import { useAcademicLevelStore } from "@/projects/sis/stores/academicLevelStore";

const { t } = useI18n();

const academicLevelStore = useAcademicLevelStore();
const addAcademicLevelDialogVisible = ref(false);
const configureLevelDialogVisible = ref(false);
const deleteDialogVisible = ref(false);

const editedAcademicLevel = ref(null);
const selectedTreeNodeForDialog = ref(null);
const selectedNodeForConfigure = ref(null);
const selectedNodeForAction = ref(null);
const isDeactivateMode = ref(false);
const isActivateMode = ref(false);
const search = ref("");
const selectionKeys = ref(null);
const expandedKeys = ref(null);

// Filter levels based on search
const filteredLevels = computed(() => {
    const searchTerm = search.value.toLowerCase().trim();
    if (!searchTerm) {
        return academicLevelStore.academicLevels;
    }

    const filterNodes = (nodes) => {
        return nodes
            .map((node) => {
                const matchesSearch = node.label.toLowerCase().includes(searchTerm);
                const filteredChildren = node.children ? filterNodes(node.children) : [];

                if (matchesSearch || filteredChildren.length > 0) {
                    return {
                        ...node,
                        children: filteredChildren,
                    };
                }
                return null;
            })
            .filter(Boolean);
    };

    return filterNodes(academicLevelStore.academicLevels);
});

const onNodeSelect = (event) => {
    academicLevelStore.selectLevel(event);
    expandedKeys.value = {
        ...expandedKeys.value,
        [event.key]: true,
    };
};

const addMainLevel = () => {
    selectedTreeNodeForDialog.value = null;
    editedAcademicLevel.value = null;
    addAcademicLevelDialogVisible.value = true;
};

const addSubLevel = (node) => {
    selectedTreeNodeForDialog.value = node.key;
    editedAcademicLevel.value = null;
    addAcademicLevelDialogVisible.value = true;
};

const editAcademicLevel = (node) => {
    selectedTreeNodeForDialog.value = null;
    editedAcademicLevel.value = node;
    addAcademicLevelDialogVisible.value = true;
};

const configureLevel = (node) => {
    selectedNodeForConfigure.value = node;
    academicLevelStore.selectLevel(node);
    configureLevelDialogVisible.value = true;
};

const toggleLevelStatus = (node) => {
    selectedNodeForAction.value = node;
    academicLevelStore.selectLevel(node);
    if (node.data?.isActive) {
        isDeactivateMode.value = true;
        isActivateMode.value = false;
    } else {
        isDeactivateMode.value = false;
        isActivateMode.value = true;
    }
    deleteDialogVisible.value = true;
};

const confirmAction = async () => {
    if (!selectedNodeForAction.value) return;
    
    if (isDeactivateMode.value || isActivateMode.value) {
        // Toggle active status
        const isActive = selectedNodeForAction.value.data?.isActive ?? true;
        await academicLevelStore.toggleAcademicLevelStatus(
            selectedNodeForAction.value.key,
            !isActive
        );
    } else {
        // Delete
        await academicLevelStore.deleteAcademicLevel(selectedNodeForAction.value.key);
        selectionKeys.value = null;
    }
    deleteDialogVisible.value = false;
    selectedNodeForAction.value = null;
};

const deleteAcademicLevel = async (id) => {
    await academicLevelStore.deleteAcademicLevel(id);
    selectionKeys.value = null;
};

onMounted(() => {
    academicLevelStore.getAcademicLevels();
});

onUnmounted(() => {
    academicLevelStore.$dispose();
});
</script>

