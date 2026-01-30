<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end">
                <Button
                    class="p-2! text-sm gap-2"
                    @click="addMainLevel"
                >
                    <GraduationCap class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("sis.academicLevel.addMainLevel") }}
                    </span>
                </Button>
            </div>
        </div>
        <div class="flex gap-4 h-full">
            <!-- Academic Levels Tree -->
            <Tree
                v-model:expandedKeys="expandedKeys"
                v-model:selectionKeys="selectionKeys"
                :value="filteredLevels"
                @node-select="onNodeSelect"
                @node-unselect="onNodeUnselect"
                selectionMode="single"
                class="min-w-80 h-full"
                :loading="academicLevelStore.loading"
            >
                <template #default="slotProps">
                    <div class="flex items-center gap-2">
                        <GraduationCap class="w-5 h-5" />
                        <span class="font-semibold">
                            {{ slotProps.node.label }}
                        </span>
                    </div>
                </template>
            </Tree>

            <!-- Iterations Table Section -->
            <div
                v-if="academicLevelStore.selectedLevel"
                class="flex flex-col gap-4 h-full w-full"
            >
                <!-- Level Header -->
                <div
                    class="flex gap-2 items-center justify-between w-full rounded-2xl bg-surface-0 dark:bg-surface-900 py-2 px-4"
                >
                    <div class="flex flex-col">
                        <div class="flex gap-2 items-center">
                            <GraduationCap class="w-6 h-6 text-black dark:text-white" />
                            <span class="text-2xl font-bold dark:text-white">
                                {{ academicLevelStore.selectedLevel.label }}
                            </span>
                        </div>
                        <span
                            v-if="academicLevelStore.selectedLevel.data?.shortName"
                            class="text-sm text-surface-400 dark:text-surface-400"
                        >
                            {{ academicLevelStore.selectedLevel.data?.shortName }}
                        </span>
                    </div>

                    <div class="flex gap-2 items-center">
                        <div
                            class="flex items-center gap-2 bg-surface-100 dark:bg-surface-800 rounded-lg p-2 text-surface-800 dark:text-surface-200"
                        >
                            <GraduationCap class="w-5 h-5" />
                            <span class="font-semibold">
                                {{ academicLevelStore.iterations.length }}
                                {{ $t("sis.academicLevel.iterations") }}
                            </span>
                        </div>
                        
                        <!-- Iterations Dropdown or Warning -->
                        <div v-if="academicLevelStore.iterations.length === 0" 
                             class="flex items-center gap-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg p-2 text-orange-700 dark:text-orange-400">
                            <TriangleAlert class="w-5 h-5" />
                            <span class="font-semibold text-sm">
                                {{ $t("sis.academicLevel.noIterationsWarning") }}
                            </span>
                        </div>
                        <Select
                            v-else
                            v-model="selectedIterationId"
                            :options="academicLevelStore.iterations"
                            optionLabel="title"
                            optionValue="id"
                            :placeholder="$t('sis.academicLevel.selectIteration')"
                            class="min-w-48"
                        />
                        
                        <Button class="p-2! text-sm" @click="toggleMenu">
                            <EllipsisVertical class="w-5 h-5" />
                        </Button>
                        <Popover ref="menu">
                            <div
                                v-for="item in menuItems"
                                :key="item.label"
                                @click="item.command"
                                class="cursor-pointer rounded-lg"
                                :class="
                                    item.color
                                        ? `hover:bg-${item.color}-500/10! hover:dark:bg-${item.color}-500/20!`
                                        : ''
                                "
                            >
                                <div
                                    v-if="!item.disabled"
                                    class="flex items-center gap-2 p-1.5 cursor-pointer"
                                >
                                    <component
                                        :is="item.icon"
                                        class="w-5 h-5"
                                        :class="
                                            item.color
                                                ? `!text-${item.color}-500`
                                                : ''
                                        "
                                    />
                                    <span class="font-semibold">{{
                                        item.label
                                    }}</span>
                                </div>
                            </div>
                        </Popover>
                    </div>
                </div>

                <!-- Iteration Content: Tabs when iteration selected, Table when not -->
                <div v-if="selectedIterationId" class="flex flex-col gap-4 h-full">
                    <Tabs v-model="activeTab" class="h-full flex flex-col">
                        <TabList class="border-b border-surface-200 dark:border-surface-700">
                            <Tab value="semester" @click="activeTab = 'semester'">
                                <div class="flex items-center gap-2">
                                    <Calendar class="w-4 h-4" />
                                    <span>{{ $t("sis.academicLevel.semester") }}</span>
                                </div>
                            </Tab>
                            <Tab value="sections" @click="activeTab = 'sections'">
                                <div class="flex items-center gap-2">
                                    <Users class="w-4 h-4" />
                                    <span>{{ $t("sis.academicLevel.sections") }}</span>
                                </div>
                            </Tab>
                        </TabList>

                        <TabPanels class="flex-1 overflow-y-auto h-full">
                            <TabPanel value="semester" class="h-full">
                                <div v-if="academicLevelStore.semestersLoading" class="flex items-center justify-center h-full">
                                    <div class="text-surface-500">{{ $t("loading") }}...</div>
                                </div>
                                <div v-else-if="academicLevelStore.semesters.length === 0" class="flex items-center justify-center h-full text-surface-500">
                                    <p>{{ $t("sis.academicLevel.noSemesters") }}</p>
                                </div>
                                <DataTable v-else class="w-full h-full" :value="academicLevelStore.semesters">
                                    <Column field="name" :header="$t('name')"></Column>
                                    <Column field="startDate" :header="$t('sis.academicLevel.startDate')">
                                        <template #body="{ data }">
                                            {{ data.startDate ? formatDate(data.startDate) : '-' }}
                                        </template>
                                    </Column>
                                    <Column field="endDate" :header="$t('sis.academicLevel.endDate')">
                                        <template #body="{ data }">
                                            {{ data.endDate ? formatDate(data.endDate) : '-' }}
                                        </template>
                                    </Column>
                                    <Column field="isActive" :header="$t('sis.academicLevel.status')">
                                        <template #body="{ data }">
                                            <span
                                                v-if="data.isActive"
                                                class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md"
                                            >
                                                {{ $t("active") }}
                                            </span>
                                            <span
                                                v-else
                                                class="text-surface-500 bg-surface-500/10 px-2 py-1 rounded-md"
                                            >
                                                {{ $t("inactive") }}
                                            </span>
                                        </template>
                                    </Column>
                                </DataTable>
                            </TabPanel>
                            <TabPanel value="sections" class="h-full">
                                <div v-if="academicLevelStore.sectionsLoading" class="flex items-center justify-center h-full">
                                    <div class="text-surface-500">{{ $t("loading") }}...</div>
                                </div>
                                <div v-else-if="academicLevelStore.sections.length === 0" class="flex items-center justify-center h-full text-surface-500">
                                    <p>{{ $t("sis.academicLevel.noSections") }}</p>
                                </div>
                                <DataTable v-else class="w-full h-full" :value="academicLevelStore.sections">
                                    <Column field="name" :header="$t('name')"></Column>
                                    <Column field="capacity" :header="$t('sis.section.capacity')"></Column>
                                    <Column field="isActive" :header="$t('sis.academicLevel.status')">
                                        <template #body="{ data }">
                                            <span
                                                v-if="data.isActive"
                                                class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md"
                                            >
                                                {{ $t("active") }}
                                            </span>
                                            <span
                                                v-else
                                                class="text-surface-500 bg-surface-500/10 px-2 py-1 rounded-md"
                                            >
                                                {{ $t("inactive") }}
                                            </span>
                                        </template>
                                    </Column>
                                </DataTable>
                            </TabPanel>
                        </TabPanels>
                    </Tabs>
                </div>
                <div
            v-else-if="academicLevelStore.iterations.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-0 dark:bg-surface-900 rounded-2xl"
        >
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.academicLevel.noIterations") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.academicLevel.noIterationsDescription") }}
                </p>
                <Button
                    class="p-2! text-sm gap-2"
                    @click="addIterationDialogVisible = true"
                >
                    <GraduationCap class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("sis.academicLevel.addIteration") }}
                    </span>
                </Button>
            </div>
        </div>
            </div>

            <!-- No Selection State -->
            <div
                v-else
                class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
            >
                <div class="flex flex-col gap-4 items-center">
                    <OctagonX class="w-10 h-10 text-surface-500" />
                    <h1 class="text-2xl font-bold dark:text-white">
                        {{ $t("sis.academicLevel.noLevelSelected") }}
                    </h1>
                    <p class="text-sm text-surface-500 dark:text-surface-400">
                        {{ $t("sis.academicLevel.pleaseSelectLevel") }}
                    </p>
                </div>
            </div>
        </div>

        <!-- Iteration Details Dialog -->
        <IterationDetailsDialog
            v-model:visible="iterationDetailsDialogVisible"
            :iteration="selectedIteration"
        />

        <!-- Add/Edit Academic Level Dialog -->
        <AddAcademicLevel
            v-model:visible="addAcademicLevelDialogVisible"
            v-model:editData="editAcademicLevelData"
            v-model:selectedTreeNode="selectedTreeNodeForDialog"
        />

        <!-- Delete/Deactivate/Activate Confirmation Dialog -->
        <DeleteDialog
            v-model="deleteDialogVisible"
            :itemType="$t('sis.academicLevel.academicLevel')"
            :itemName="academicLevelStore.selectedLevel?.label"
            :isDeactivate="isDeactivateMode"
            :isActivate="isActivateMode"
            :confirm="confirmAction"
        />

        <!-- Add Iteration Dialog -->
        <AddIteration v-model:visible="addIterationDialogVisible" />

        <!-- Configure Level Dialog -->
        <ConfigureLevelDialog v-model:visible="configureLevelDialogVisible" />
    </div>
</template>

<script setup>
import { useAcademicLevelStore } from "@/projects/sis/stores/academicLevelStore";
import IterationsTable from "./IterationsTable.vue";
import IterationDetailsDialog from "./IterationDetailsDialog.vue";
import AddAcademicLevel from "./AddAcademicLevel.vue";
import AddIteration from "./AddIteration.vue";
import ConfigureLevelDialog from "./ConfigureLevelDialog.vue";

const academicLevelStore = useAcademicLevelStore();
const { t } = useI18n();

const search = ref("");
const selectionKeys = ref(null);
const expandedKeys = ref(null);
const iterationDetailsDialogVisible = ref(false);
const selectedIteration = ref(null);
const addAcademicLevelDialogVisible = ref(false);
const editAcademicLevelData = ref(null);
const selectedTreeNodeForDialog = ref(null);
const deleteDialogVisible = ref(false);
const isDeactivateMode = ref(false);
const isActivateMode = ref(false);
const menu = ref();
const addIterationDialogVisible = ref(false);
const selectedIterationId = ref(null);
const activeTab = ref("semester");
const configureLevelDialogVisible = ref(false);

// Check if selected level is active
const isSelectedLevelActive = computed(() => {
    return academicLevelStore.selectedLevel?.data?.isActive ?? true;
});

// Popover menu items
const menuItems = computed(() => [
    {
        label: t("sis.academicLevel.addSubLevel"),
        command: () => {
            menu.value.hide();
            addSubLevel();
        },
        icon: "Layers2",
        disabled: false,
        color: "green",
    },
    {
        label: t("sis.academicLevel.addIteration"),
        command: () => {
            menu.value.hide();
            addIterationDialogVisible.value = true;
        },
        icon: "GraduationCap",
        disabled: false,
        color: "green",
    },
    {
        label: isSelectedLevelActive.value
            ? t("sis.academicLevel.deactivateLevel")
            : t("sis.academicLevel.activateLevel"),
        icon: isSelectedLevelActive.value ? "CircleOff" : "CheckCircle",
        command: () => {
            menu.value.hide();
            if (isSelectedLevelActive.value) {
                isDeactivateMode.value = true;
                isActivateMode.value = false;
            } else {
                isDeactivateMode.value = false;
                isActivateMode.value = true;
            }
            deleteDialogVisible.value = true;
        },
        disabled: false,
        color: isSelectedLevelActive.value ? "orange" : "green",
    },
    {
        label: t("sis.academicLevel.editLevel"),
        icon: "Pen",
        command: () => {
            menu.value.hide();
            editLevel();
        },
        disabled: false,
        color: "blue",
    },
    {
        label: t("sis.academicLevel.configureLevel"),
        icon: "Settings",
        command: () => {
            menu.value.hide();
            configureLevelDialogVisible.value = true;
        },
        disabled: false,
        color: "gray",
    },
    {
        label: t("sis.academicLevel.deleteLevel"),
        icon: "Trash",
        command: () => {
            menu.value.hide();
            isDeactivateMode.value = false;
            isActivateMode.value = false;
            deleteDialogVisible.value = true;
        },
        disabled: false,
        color: "red",
    },
]);

const toggleMenu = (event) => {
    menu.value.toggle(event);
};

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
    // Reset selected iteration and active tab when level changes
    selectedIterationId.value = null;
    activeTab.value = "semester";
};

// Watch for iterations changes and select first one
watch(() => academicLevelStore.iterations, (newIterations) => {
    if (newIterations && newIterations.length > 0) {
        // Only auto-select if no iteration is currently selected
        if (!selectedIterationId.value) {
            selectedIterationId.value = newIterations[0].id;
            activeTab.value = "semester";
        }
    } else {
        // Clear selection if iterations become empty
        selectedIterationId.value = null;
        activeTab.value = "semester";
    }
});

// Watch for selected iteration ID changes and fetch sections/semesters
watch(selectedIterationId, (newId) => {
    if (newId) {
        // Fetch data based on active tab
        if (activeTab.value === "sections") {
            academicLevelStore.getSections(newId);
        } else if (activeTab.value === "semester") {
            academicLevelStore.getSemesters(newId);
        }
    } else {
        // Clear data when no iteration is selected
        academicLevelStore.sections = [];
        academicLevelStore.semesters = [];
    }
});

// Watch for active tab changes and fetch data accordingly
watch(activeTab, (newTab) => {
    if (selectedIterationId.value) {
        if (newTab === "sections") {
            academicLevelStore.getSections(selectedIterationId.value);
        } else if (newTab === "semester") {
            academicLevelStore.getSemesters(selectedIterationId.value);
        }
    }
});

const onNodeUnselect = () => {
    academicLevelStore.clearSelection();
};

const openIterationDetails = (iteration) => {
    selectedIteration.value = iteration;
    iterationDetailsDialogVisible.value = true;
};

// Add main level (no parent)
const addMainLevel = () => {
    selectedTreeNodeForDialog.value = null;
    editAcademicLevelData.value = null;
    addAcademicLevelDialogVisible.value = true;
};

// Add sub-level (child of selected)
const addSubLevel = () => {
    selectedTreeNodeForDialog.value = academicLevelStore.selectedLevel.key;
    editAcademicLevelData.value = null;
    addAcademicLevelDialogVisible.value = true;
};

// Edit selected level
const editLevel = () => {
    selectedTreeNodeForDialog.value = null;
    editAcademicLevelData.value = academicLevelStore.selectedLevel;
    addAcademicLevelDialogVisible.value = true;
};

// Confirm action (delete, deactivate, or activate)
const confirmAction = async () => {
        if (isDeactivateMode.value || isActivateMode.value) {
            // Toggle active status
            await academicLevelStore.toggleAcademicLevelStatus(
                academicLevelStore.selectedLevel.key,
                !isSelectedLevelActive.value
            );
        } else {
            // Delete
            await academicLevelStore.deleteAcademicLevel(academicLevelStore.selectedLevel.key);
            selectionKeys.value = null;
        }
    
};

onMounted(() => {
    academicLevelStore.getAcademicLevels();
});

onUnmounted(() => {
    academicLevelStore.$dispose();
});
</script>

