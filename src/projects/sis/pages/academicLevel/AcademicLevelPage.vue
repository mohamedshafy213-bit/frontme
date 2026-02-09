<template>
    <div class="flex h-full bg-surface-50 dark:bg-surface-950 overflow-hidden pt-6">
        <!-- New Sidebar Component -->
        <aside class="w-80 shrink-0 bg-white dark:bg-surface-900 border-e border-surface-200 dark:border-surface-800 p-4 flex flex-col h-full z-10">
            <AcademicLevelSidebar
                :academicLevels="academicLevelStore.academicLevels"
                :selectedKey="selectionKeys ? Object.keys(selectionKeys)[0] : null"
                @node-select="onNodeSelect"
                @node-unselect="onNodeUnselect"
                @add-main-level="addMainLevel"
            />
        </aside>

        <!-- Main Content Area -->
        <main class="flex-1 flex flex-col h-full relative overflow-hidden">
            <!-- Header (Full Width) -->
            <LoadingSection class="w-full h-full" v-if="academicLevelStore.loading" />
            
            <template v-else-if="academicLevelStore.selectedLevel">
                <AcademicLevelHeader 
                    :selectedLevel="academicLevelStore.selectedLevel"
                    :iterationsCount="academicLevelStore.iterations.length"
                    :academicYear="academicLevelStore.currentAcademicYear"
                    @add-iteration="addIteration"
                    @action-command="handleActionCommand"
                />

                <!-- Scrollable Content -->
                <div class="flex-1 overflow-y-auto flex flex-col gap-4">
                    <!-- Iterations Section -->
                    <div class="flex flex-col gap-4 w-full pt-6 px-2 pb-20">
                        <div v-if="academicLevelStore.iterations.length === 0" class="flex flex-col items-center justify-center p-12 bg-white dark:bg-surface-900 rounded-xl border border-dashed border-surface-300 dark:border-surface-700 text-center">
                            <div class="w-16 h-16 bg-surface-50 dark:bg-surface-800 rounded-full flex items-center justify-center mb-4 text-surface-400">
                                <Calendar class="w-8 h-8" />
                            </div>
                            <h3 class="text-lg font-semibold text-surface-900 dark:text-surface-100 mb-2">
                                {{ $t("sis.academicLevel.noIterations") }}
                            </h3>
                            <p class="text-surface-500 dark:text-surface-400 max-w-xs mb-6">
                                {{ $t("sis.academicLevel.noIterationsDescription") }}
                            </p>
                            <Button @click="addIteration" label="Add Your First Iteration" icon="Plus" />
                        </div>

                        <!-- Iteration Cards Stack -->
                        <div v-else class="flex flex-col gap-4">
                            <!-- New Design: Expandable Cards -->
                            <IterationCard
                                v-for="iter in academicLevelStore.iterations"
                                :key="iter.id"
                                :iteration="iter"
                                :isExpanded="expandedIterationId === iter.id"
                                @toggle-expand="toggleIterationExpand"
                                @edit="editIteration"
                                @delete="confirmDeleteIteration"
                                @enroll="handleEnrollStudents"
                                @add-semester="openAddSemesterDialog"
                                @add-section="openAddSectionDialog"
                            >
                                <template #content="{ activeTab }">
                                    <!-- Semesters Content -->
                                    <Semesters
                                        v-if="activeTab === 'semesters'"
                                        :iteration-id="iter.id"
                                        v-model:visible="addSemesterDialogVisible"
                                        :headless="true" 
                                    />
                                    
                                    <!-- Sections Content -->
                                    <Sections
                                        v-if="activeTab === 'sections'"
                                        :iteration-id="iter.id"
                                        v-model:visible="addSectionDialogVisible"
                                        :headless="true"
                                    />
                                </template>
                            </IterationCard>
                        </div>
                    </div>
                </div>
            </template>

            <!-- Empty State (No Level Selected) -->
            <div v-else class="flex flex-col items-center justify-center h-full text-center text-surface-400">
                    <GraduationCap class="w-24 h-24 mb-6 opacity-20" />
                    <h2 class="text-xl font-bold text-surface-600 dark:text-surface-300">
                        {{ $t("sis.academicLevelResult.selectAcademicLevel") }}
                    </h2>
                    <p class="max-w-md mt-2">
                        {{ $t("sis.academicLevelResult.selectAcademicLevelDescription") }}
                    </p>
                </div>
        </main>

        <!-- Dialogs (Keep existing dialogs) -->
        <IterationDetailsDialog v-model:visible="iterationDetailsDialogVisible" :iteration="selectedIteration" />
        <AddAcademicLevel 
            v-model:visible="addAcademicLevelDialogVisible" 
            v-model:editData="editAcademicLevelData" 
            v-model:selectedTreeNode="selectedTreeNodeForDialog" 
        />
        <DeleteDialog 
            v-model="deleteDialogVisible" 
            :itemType="deleteItemType" 
            :itemName="deleteItemName" 
            :isDeactivate="isDeactivateMode" 
            :isActivate="isActivateMode" 
            :confirm="confirmAction" 
        />
        <AddIteration v-model:visible="addIterationDialogVisible" />
        <AddIteration v-model:visible="editIterationDialogVisible" v-model:editData="editIterationData" />
        <ConfigureLevelDialog v-model:visible="configureLevelDialogVisible" />
    </div>
</template>

<script setup>
import { useAcademicLevelStore } from "@/projects/sis/stores/academicLevelStore";
import IterationDetailsDialog from "./IterationDetailsDialog.vue";
import AddAcademicLevel from "./AddAcademicLevel.vue";
import AddIteration from "./AddIteration.vue";
import ConfigureLevelDialog from "./ConfigureLevelDialog.vue";
import Semesters from "./Semesters.vue";
import Sections from "./Sections.vue";

// New Components
import AcademicLevelSidebar from "./components/AcademicLevelSidebar.vue";
import AcademicLevelHeader from "./components/AcademicLevelHeader.vue";
import IterationCard from "./components/IterationCard.vue";

const academicLevelStore = useAcademicLevelStore();
const { t } = useI18n();

const selectionKeys = ref(null);
const expandedIterationId = ref(null); // For accordion behavior

// Dialog States
const iterationDetailsDialogVisible = ref(false);
const selectedIteration = ref(null);
const addAcademicLevelDialogVisible = ref(false);
const editAcademicLevelData = ref(null);
const selectedTreeNodeForDialog = ref(null);
const deleteDialogVisible = ref(false);
const isDeactivateMode = ref(false);
const isActivateMode = ref(false);
const addIterationDialogVisible = ref(false);
const editIterationDialogVisible = ref(false);
const addSemesterDialogVisible = ref(false);
const addSectionDialogVisible = ref(false);
const configureLevelDialogVisible = ref(false);
const editIterationData = ref(null);

// Delete Logic Helpers
const deleteItemType = ref("");
const deleteItemName = ref("");
const pendingDeleteAction = ref(null);


const onNodeSelect = (event) => {
    academicLevelStore.selectLevel(event);
    selectionKeys.value = { [event.key]: true };
    expandedIterationId.value = null; // Reset expanded card
};

const onNodeUnselect = () => {
    academicLevelStore.clearSelection();
    selectionKeys.value = null;
    expandedIterationId.value = null;
};

// Toggle Accordion
const toggleIterationExpand = (id) => {
    if (expandedIterationId.value === id) {
        expandedIterationId.value = null; // Collapse if already open
    } else {
        expandedIterationId.value = id; // Expand new
        // Ideally fetch data here if lazy loading needed
        academicLevelStore.getCourseAssignmentStatus(id);
        academicLevelStore.getStudentsByIteration(id);
    }
};

const addMainLevel = () => {
    selectedTreeNodeForDialog.value = null;
    editAcademicLevelData.value = null;
    addAcademicLevelDialogVisible.value = true;
};

const addIteration = () => {
    addIterationDialogVisible.value = true;
};

const openAddSemesterDialog = () => {
    addSemesterDialogVisible.value = true;
};

const openAddSectionDialog = () => {
    addSectionDialogVisible.value = true;
};

const handleActionCommand = (command) => {
    switch (command) {
        case 'add-sub':
            selectedTreeNodeForDialog.value = academicLevelStore.selectedLevel.key;
            editAcademicLevelData.value = null;
            addAcademicLevelDialogVisible.value = true;
            break;
        case 'configure':
            configureLevelDialogVisible.value = true;
            break;
        case 'edit':
            selectedTreeNodeForDialog.value = null;
            editAcademicLevelData.value = academicLevelStore.selectedLevel;
            addAcademicLevelDialogVisible.value = true;
            break;
        case 'toggle-status':
             if (academicLevelStore.selectedLevel?.data?.isActive) {
                isDeactivateMode.value = true;
                isActivateMode.value = false;
            } else {
                isDeactivateMode.value = false;
                isActivateMode.value = true;
            }
            deleteItemType.value = t('sis.academicLevel.academicLevel');
            deleteItemName.value = academicLevelStore.selectedLevel?.label;
            pendingDeleteAction.value = 'level_status';
            deleteDialogVisible.value = true;
            break;
        case 'delete':
            isDeactivateMode.value = false;
            isActivateMode.value = false;
            deleteItemType.value = t('sis.academicLevel.academicLevel');
            deleteItemName.value = academicLevelStore.selectedLevel?.label;
            pendingDeleteAction.value = 'level_delete';
            deleteDialogVisible.value = true;
            break;
    }
};

const editIteration = (iter) => {
    editIterationData.value = iter;
    editIterationDialogVisible.value = true;
};

const confirmDeleteIteration = (iter) => {
    deleteItemType.value = t('sis.academicLevel.iteration');
    deleteItemName.value = iter.name;
    pendingDeleteAction.value = () => academicLevelStore.deleteIteration(iter.id);
    deleteDialogVisible.value = true;
};

const handleEnrollStudents = async (iter) => {
    if (!iter?.id) return;
    try {
        await academicLevelStore.startAcademicLevelIterationEnrollmentForStudents(iter.id);
    } catch (error) {
        console.error("Failed to start enrollment:", error);
    }
};

const confirmAction = async () => {
    if (typeof pendingDeleteAction.value === 'function') {
        await pendingDeleteAction.value();
    } else if (pendingDeleteAction.value === 'level_status') {
         await academicLevelStore.toggleAcademicLevelStatus(
            academicLevelStore.selectedLevel.key,
            !academicLevelStore.selectedLevel?.data?.isActive
        );
    } else if (pendingDeleteAction.value === 'level_delete') {
         await academicLevelStore.deleteAcademicLevel(academicLevelStore.selectedLevel.key);
         selectionKeys.value = null;
    }
    deleteDialogVisible.value = false;
    pendingDeleteAction.value = null;
};

onMounted(async () => {
    await Promise.all([
        academicLevelStore.getAcademicLevels(),
        academicLevelStore.fetchCurrentAcademicYear(2),
    ]);
});

onUnmounted(() => {
    academicLevelStore.$dispose();
});
</script>

