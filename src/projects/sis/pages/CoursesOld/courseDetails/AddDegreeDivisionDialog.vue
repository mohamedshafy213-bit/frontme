<template>
    <Dialog
        v-model:visible="visible"
        :title="$t('sis.course.addDegreeDivision')"
        :subtitle="$t('sis.course.addDegreeDivisionSubtitle')"
        icon="CirclePercent"
    >
        <div class="flex flex-col gap-4 w-full p-3">
            <!-- Empty State -->
            <div
                v-if="degreeDivisionsList.length === 0"
                class="flex flex-col items-center justify-center border border-surface-200 dark:border-surface-700 rounded-lg p-4"
            >
                <span class="text-base font-semibold text-surface-500 dark:text-surface-400">
                    {{ $t("sis.course.noDegreeDivisions") }}
                </span>
                <div class="flex flex-col gap-4 items-center mt-3">
                    <Button
                        class="p-2 text-sm gap-2"
                        @click="addDegreeDivision()"
                    >
                        <Plus class="w-4 h-4" />
                        <span class="font-semibold">{{ $t("sis.course.addDegreeDivision") }}</span>
                    </Button>
                </div>
            </div>

            <!-- View Mode -->
            <div
                v-else-if="!isEdit"
                class="flex flex-col gap-4 w-full"
            >
                <div class="flex flex-row justify-between items-center w-full">
                    <span class="text-base font-semibold text-surface-700 dark:text-surface-300">
                        {{ $t("sis.course.selectedDegreeDivisions") }}
                    </span>
                    <Button
                        class="p-2 text-sm gap-2"
                        @click="isEdit = true"
                    >
                        <Pencil class="w-4 h-4" />
                        <span class="font-semibold">{{ $t("edit") }}</span>
                    </Button>
                </div>

                <div
                    v-for="division in degreeDivisionsList"
                    :key="division.id || division.tempId"
                    class="flex flex-row justify-between items-center cursor-pointer p-3 rounded-lg bg-surface-50 dark:bg-surface-800 hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors"
                >
                    <span class="text-sm">
                        {{
                            getDegreeDivisionName(division.lookupCourseDegreeDevisionId)
                        }}
                    </span>
                    <span class="text-sm text-green-600 dark:text-green-400 font-semibold px-4">
                        {{ division.percentage }}%
                    </span>
                </div>

                <!-- Total Percentage Indicator (View Mode) -->
                <div
                    class="flex items-center justify-end gap-3 p-3 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700"
                >
                    <span class="font-bold text-sm text-surface-700 dark:text-surface-300">
                        {{ $t("sis.course.totalPercentage") }}:
                    </span>
                    <span
                        :class="{
                            'text-red-600 dark:text-red-400': getTotalPercentage() !== 100,
                            'text-green-600 dark:text-green-400': getTotalPercentage() === 100,
                        }"
                        class="text-xl font-bold"
                    >
                        {{ getTotalPercentage() }}%
                    </span>
                    <CheckCircle
                        v-if="getTotalPercentage() === 100"
                        class="w-5 h-5 text-green-600 dark:text-green-400"
                    />
                    <XCircle
                        v-else
                        class="w-5 h-5 text-red-600 dark:text-red-400"
                    />
                </div>
            </div>

            <!-- Edit Mode -->
            <div
                v-else
                class="flex flex-col gap-4 w-full"
            >
                <div class="flex flex-row justify-between items-center w-full">
                    <span class="text-base font-semibold text-surface-700 dark:text-surface-300">
                        {{ $t("sis.course.selectedDegreeDivisions") }}
                    </span>
                    <SecondaryButton
                        class="p-2 text-sm gap-2"
                        @click="cancelEdit()"
                    >
                        <X class="w-4 h-4" />
                        <span class="font-semibold">{{ $t("sis.course.cancelEdit") }}</span>
                    </SecondaryButton>
                </div>

                <div
                    v-for="(division, index) in degreeDivisionsList"
                    :key="division.id || division.tempId"
                    class="flex gap-3 justify-between w-full items-end"
                >
                    <div class="flex flex-col gap-1 w-full">
                        <Select
                            :options="getAvailableDegreeDivisions(division.lookupCourseDegreeDevisionId)"
                            :optionLabel="locale === 'ar' ? 'nameAr' : 'nameEn'"
                            optionValue="id"
                            v-model="division.lookupCourseDegreeDevisionId"
                            :placeholder="$t('sis.course.selectDegreeDivision')"
                            class="w-full"
                        />
                    </div>
                    <div class="w-32 flex flex-col gap-1">
                        <InputNumber
                            :min="0"
                            :max="100"
                            v-model="division.percentage"
                            :placeholder="$t('sis.course.percentage')"
                            class="w-full"
                        />
                    </div>
                    <button
                        v-tooltip.top="$t('delete')"
                        @click="deleteDegreeDivision(index)"
                        class="border border-red-500 dark:border-red-600 w-10 h-10 flex justify-center items-center rounded-lg hover:bg-red-200 dark:hover:bg-red-900/30 duration-300 bg-surface-0 dark:bg-surface-900 shrink-0"
                    >
                        <Trash class="w-4 h-4 text-red-500 dark:text-red-400" />
                    </button>
                </div>

                <div class="flex flex-row justify-between gap-4 w-full items-center">
                    <Button
                        class="p-2 text-sm gap-2"
                        @click="addDegreeDivision()"
                        :disabled="getTotalPercentage() >= 100"
                    >
                        <Plus class="w-4 h-4" />
                        <span class="font-semibold">{{ $t("sis.course.addDegreeDivision") }}</span>
                    </Button>

                    <!-- Total Percentage Indicator (Edit Mode) -->
                    <div
                        class="flex items-center justify-end gap-3 p-3 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700"
                    >
                        <span class="font-bold text-sm text-surface-700 dark:text-surface-300">
                            {{ $t("sis.course.totalPercentage") }}:
                        </span>
                        <span
                            :class="{
                                'text-red-600 dark:text-red-400': getTotalPercentage() !== 100,
                                'text-green-600 dark:text-green-400': getTotalPercentage() === 100,
                            }"
                            class="text-xl font-bold"
                        >
                            {{ getTotalPercentage() }}%
                        </span>
                        <CheckCircle
                            v-if="getTotalPercentage() === 100"
                            class="w-5 h-5 text-green-600 dark:text-green-400"
                        />
                        <XCircle
                            v-else
                            class="w-5 h-5 text-red-600 dark:text-red-400"
                        />
                    </div>
                </div>

                <!-- Validation Message -->
                <div
                    v-if="degreeDivisionsList.length > 0 && getTotalPercentage() !== 100"
                    class="flex items-center gap-2 p-3 bg-red-100 dark:bg-red-900/30 rounded-lg border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300"
                >
                    <AlertCircle class="w-4 h-4" />
                    <span class="text-sm">{{ $t("sis.course.totalMustBe100") }}</span>
                </div>
            </div>
        </div>

        <div class="flex flex-row items-center justify-center gap-3 w-full mt-4">
            <Button
                v-if="isEdit"
                class="w-full max-w-40"
                @click="saveDegreeDivisions"
                :disabled="getTotalPercentage() !== 100 || hasInvalidEntries()"
            >
                {{ $t("save") }}
            </Button>
            <SecondaryButton
                @click="closeDialog"
                class="w-full max-w-40"
            >
                {{ $t("cancel") }}
            </SecondaryButton>
        </div>
    </Dialog>
</template>

<script setup>
import { useCourseStore } from "@/projects/sis/stores/courseStore";
import { useDegreeDivisionStore } from "@/projects/sis/stores/degreeDivisionStore";

const props = defineProps({
    courseId: {
        type: [String, Number],
        required: true,
    },
});

const courseStore = useCourseStore();
const degreeDivisionStore = useDegreeDivisionStore();
const { t, locale } = useI18n();

const visible = defineModel("visible");
const isEdit = ref(false);
const loadingDegreeDivisions = ref(false);
const degreeDivisionsList = ref([]);
let tempIdCounter = 0;

// Get degree division name by ID
const getDegreeDivisionName = (id) => {
    if (!id) return "-";
    const division = degreeDivisionStore.degreeDivisions.find((d) => d.id === id);
    if (!division) return "-";
    return locale.value === "ar" ? division.nameAr : division.nameEn;
};

// Get available degree divisions for dropdown (exclude already selected ones)
const getAvailableDegreeDivisions = (currentId) => {
    return degreeDivisionStore.degreeDivisions.filter(
        (division) =>
            !degreeDivisionsList.value.some(
                (dd) =>
                    dd.lookupCourseDegreeDevisionId === division.id &&
                    dd.lookupCourseDegreeDevisionId !== currentId
            )
    );
};

// Calculate total percentage
const getTotalPercentage = () => {
    return degreeDivisionsList.value.reduce(
        (total, division) => total + (parseFloat(division.percentage) || 0),
        0
    );
};

// Check if there are invalid entries (empty degree division or percentage)
const hasInvalidEntries = () => {
    return degreeDivisionsList.value.some(
        (division) =>
            !division.lookupCourseDegreeDevisionId ||
            division.percentage === null ||
            division.percentage === undefined ||
            division.percentage === ""
    );
};

// Add a new degree division row
const addDegreeDivision = () => {
    if (getTotalPercentage() >= 100) {
        return;
    }
    degreeDivisionsList.value.push({
        tempId: `temp-${tempIdCounter++}`,
        lookupCourseDegreeDevisionId: null,
        percentage: 0,
    });
};

// Delete a degree division row
const deleteDegreeDivision = (index) => {
    degreeDivisionsList.value.splice(index, 1);
};

// Cancel edit and reload original data
const cancelEdit = async () => {
    await loadDegreeDivisions();
    isEdit.value = false;
};

// Load existing degree divisions
const loadDegreeDivisions = async () => {
    loadingDegreeDivisions.value = true;
    try {
        await courseStore.getDegreeDivisionsByCourseId(props.courseId);
        // Create a copy of the data for editing
        degreeDivisionsList.value = courseStore.degreeDivisions.map((div) => ({
            id: div.id,
            lookupCourseDegreeDevisionId: div.lookupCourseDegreeDevisionId,
            percentage: div.percentage,
        }));
    } catch (error) {
        console.error("Error loading degree divisions:", error);
        degreeDivisionsList.value = [];
    } finally {
        loadingDegreeDivisions.value = false;
    }
};

// Save all degree divisions
const saveDegreeDivisions = async () => {
    if (getTotalPercentage() !== 100 || hasInvalidEntries()) {
        return;
    }

    try {
        // Delete all existing degree divisions first (without refreshing)
        const existingDivisions = courseStore.degreeDivisions;
        for (const division of existingDivisions) {
            try {
                await courseStore.deleteCourseDegreeDivision(division.id, props.courseId, false);
            } catch (error) {
                console.error(`Error deleting degree division ${division.id}:`, error);
            }
        }

        // Add all new degree divisions (without refreshing)
        for (const division of degreeDivisionsList.value) {
            try {
                await courseStore.createCourseDegreeDivision(
                    {
                        courseId: parseInt(props.courseId, 10),
                        lookupCourseDegreeDevisionId: division.lookupCourseDegreeDevisionId,
                        percentage: parseFloat(division.percentage),
                    },
                    false
                );
            } catch (error) {
                console.error("Error creating degree division:", error);
            }
        }

        // Reload to get updated list
        await courseStore.getDegreeDivisionsByCourseId(props.courseId);
        isEdit.value = false;
    } catch (error) {
        console.error("Error saving degree divisions:", error);
    }
};

// Close dialog
const closeDialog = () => {
    visible.value = false;
    isEdit.value = false;
    degreeDivisionsList.value = [];
};

// Fetch available degree divisions
const fetchDegreeDivisions = async () => {
    loadingDegreeDivisions.value = true;
    try {
        await degreeDivisionStore.getDegreeDivisions();
    } catch (error) {
        console.error("Error fetching degree divisions:", error);
    } finally {
        loadingDegreeDivisions.value = false;
    }
};

// Watch for dialog visibility
watch(visible, async (newValue) => {
    if (newValue) {
        await fetchDegreeDivisions();
        await loadDegreeDivisions();
        isEdit.value = degreeDivisionsList.value.length === 0;
    } else {
        isEdit.value = false;
        degreeDivisionsList.value = [];
        tempIdCounter = 0;
    }
});
</script>

<style scoped>
</style>
