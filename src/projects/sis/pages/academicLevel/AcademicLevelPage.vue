<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center justify-between">
            <SearchField v-model="search" />
                                        <!-- Academic Year Info -->
                                         <div
                                class="flex items-center gap-2 bg-surface-0 dark:bg-surface-900 rounded-lg p-2"
                            >
                                <Calendar class="w-4 h-4 text-surface-600 dark:text-surface-400" />
                                <div class="flex items-center gap-2 text-md">
                                    <span class="text-surface-600 dark:text-surface-400">
                                        {{ $t("sis.academicYear.academicYear") }}:
                                    </span>
                                    <span class="font-semibold text-surface-800 dark:text-surface-200">
                                        {{ academicLevelStore.currentAcademicYear?.title || "-" }}
                                    </span>
                                    <span class="text-surface-600 dark:text-surface-400">
                                        {{ $t("from") }}
                                    </span>
                                    <span class="font-semibold text-surface-800 dark:text-surface-200">
                                        {{ academicLevelStore.currentAcademicYear?.startDate || "-" }}
                                    </span>
                                    <span class="text-surface-600 dark:text-surface-400">
                                        {{ $t("to") }}
                                    </span>
                                    <span class="font-semibold text-surface-800 dark:text-surface-200">
                                        {{ academicLevelStore.currentAcademicYear?.endDate || "-" }}
                                    </span>
                                </div>
                            </div>
            <div class="flex gap-2">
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
        <LoadingSection class="min-w-80 h-full" v-if="academicLevelStore.loading" />

        <div v-else class="flex gap-4 h-full">
            <!-- Academic Levels Tree -->
            <Tree
                v-model:expandedKeys="expandedKeys"
                v-model:selectionKeys="selectionKeys"
                :value="filteredLevels"
                @node-select="onNodeSelect"
                @node-unselect="onNodeUnselect"
                selectionMode="single"
                class="min-w-80 h-full"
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
                            <span class="font-semibold">
                                {{ $t("sis.academicLevel.iterations") }}: {{ academicLevelStore.iterations.length }}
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
                        
                            v-model="selectedIterationId"
                            :options="academicLevelStore.iterations"
                            optionLabel="name"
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

                <!-- Iteration Content: SelectButton when iteration selected, Table when not -->
                <div v-if="selectedIterationId" class="flex flex-col gap-4 h-full">
                    <div class="flex justify-between items-center gap-2">
                        <div class="flex items-center gap-2">
                            <SelectButton
                            v-model="activeTab"
                            :options="tabOptions"
                            :allow-empty="false"
                            optionLabel="label"
                            optionValue="value"
                            class="w-fit h-10"
                        />
                            <!-- Add Semester Button (when semester tab is active) -->
                            <Button
                                v-if="activeTab === 'semester'"
                                class="p-2! text-sm"
                                @click="addSemesterDialogVisible = true"
                            >
                                <CalendarPlus2 class="w-4 h-4" />
                                <span class="font-semibold">
                                    {{ $t("sis.academicLevel.addSemester") }}
                                </span>
                            </Button>
                            
                            <!-- Add Section Button (when sections tab is active) -->
                            <Button
                                v-if="activeTab === 'sections'"
                                class="p-2! text-sm"
                                @click="addSectionDialogVisible = true"
                            >
                                <Users class="w-4 h-4" />
                                <span class="font-semibold">
                                    {{ $t("sis.academicLevel.addSection") }}
                                </span>
                            </Button>
                        </div>

                        <div class="flex items-center gap-2">                            

                            <div v-if="currentIteration" class="flex items-center gap-1 bg-surface-0 dark:bg-surface-900 rounded-lg px-2 py-2">
                            <!-- Enroll Button -->
                            <Button
                                v-if="canEnroll"
                                class="bg-green-500! me-2 border-none hover:bg-green-600! !text-white p-2! text-sm"
                            >
                                <span class="font-semibold">
                                    {{ $t("sis.academicLevel.enrollStudents") }}
                                </span>
                            </Button>
                                <!-- Iteration Info -->
                            <div
                                
                                class="flex items-center gap-2"
                            >
                                <Calendar class="w-4 h-4 text-surface-600 dark:text-surface-400" />
                                <div class="flex items-center gap-2 text-sm">
                                    <span class="text-surface-600 dark:text-surface-400">
                                        {{ $t("sis.academicLevel.from") }}
                                    </span>
                                    <span class="font-semibold text-surface-800 dark:text-surface-200">
                                        {{ currentIteration.startDate || "-" }}
                                    </span>
                                    <span class="text-surface-600 dark:text-surface-400">
                                        {{ $t("sis.academicLevel.to") }}
                                    </span>
                                    <span class="font-semibold text-surface-800 dark:text-surface-200">
                                        {{ currentIteration.endDate || "-" }}
                                    </span>
                                </div>
                                
                            </div>

                            
                            <!-- Edit and Delete Iteration Buttons -->
                            <EditButton @click="editIteration" />
                            <DeleteButtonPrompt
                                :itemType="$t('sis.academicLevel.iteration')"
                                :itemName="currentIteration.name"
                                :confirm="() => academicLevelStore.deleteIteration(currentIteration.id)"
                            />
                            </div>
                        </div>
                    </div>


                    <!-- Semester Content -->
                    <Semesters
                        v-if="activeTab === 'semester'"
                        :iteration-id="selectedIterationId"
                        v-model:visible="addSemesterDialogVisible"
                    />

                    <!-- Sections Content -->
                    <Sections
                        v-if="activeTab === 'sections'"
                        :iteration-id="selectedIterationId"
                        v-model:visible="addSectionDialogVisible"
                    />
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

        <!-- Edit Iteration Dialog -->
        <AddIteration
            v-model:visible="editIterationDialogVisible"
            v-model:editData="editIterationData"
        />

        <!-- Configure Level Dialog -->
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
const editIterationDialogVisible = ref(false);
const addSemesterDialogVisible = ref(false);
const addSectionDialogVisible = ref(false);
const selectedIterationId = ref(null);
const activeTab = ref("semester");
const configureLevelDialogVisible = ref(false);
const editIterationData = ref(null);

// Tab options for SelectButton
const tabOptions = computed(() => [
    {
        label: t("sis.academicLevel.semesters"),
        value: "semester",
        icon: "Calendar",
    },
    {
        label: t("sis.academicLevel.sections"),
        value: "sections",
        icon: "Users",
    },
]);

// Check if selected level is active
const isSelectedLevelActive = computed(() => {
    return academicLevelStore.selectedLevel?.data?.isActive ?? true;
});

// Get current iteration object
const currentIteration = computed(() => {
    if (!selectedIterationId.value || !academicLevelStore.iterations.length) {
        return null;
    }
    return academicLevelStore.iterations.find(
        (iter) => iter.id === selectedIterationId.value
    );
});

// Check if enrollment is possible (all students have sectionId and all courses have semesterId)
const canEnroll = computed(() => {
    const students = academicLevelStore.students || [];
    const courses = academicLevelStore.courses || [];
    
    // If there are no students or no courses, enrollment is not possible
    if (students.length === 0 || courses.length === 0) {
        return false;
    }
    
    // Check if all students have a sectionId
    const allStudentsHaveSection = students.every(
        (student) => student.sectionId != null && student.sectionId !== undefined
    );
    
    // Check if all courses have a semesterId
    const allCoursesHaveSemester = courses.every(
        (course) => course.semesterId != null && course.semesterId !== undefined
    );
    
    return allStudentsHaveSection && allCoursesHaveSemester;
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

// Watch for iteration selection changes and fetch students and courses
watch(
    () => selectedIterationId.value,
    (newIterationId) => {
        if (newIterationId) {
            academicLevelStore.getStudentsByIteration(newIterationId, 2);
            academicLevelStore.getCourseAssignmentStatus(newIterationId);
        } else {
            // Clear students and courses when no iteration is selected
            academicLevelStore.students = [];
            academicLevelStore.courses = [];
        }
    },
    { immediate: true }
);


const onNodeUnselect = () => {
    academicLevelStore.clearSelection();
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

// Edit iteration
const editIteration = () => {
    if (currentIteration.value) {
        editIterationData.value = currentIteration.value;
        editIterationDialogVisible.value = true;
    }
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

