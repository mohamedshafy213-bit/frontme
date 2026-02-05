<template>
    <Dialog
        v-model:visible="visible"
        :title="$t('sis.academicLevel.configureLevel')"
        :subtitle="$t('sis.academicLevel.configureLevelSubtitle')"
        icon="Settings"
    >
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="previousLevel">{{ $t("sis.academicLevel.previousLevel") }}</label>
                <TreeSelect
                    v-model="selectedPreviousLevelId"
                    :options="academicLevelStore.academicLevels"
                    :placeholder="$t('sis.academicLevel.selectPreviousLevel')"
                    class="w-full"
                    selectionMode="single"
                />
            </div>

            <div class="flex flex-col gap-1 w-full">
                <label for="nextLevel">{{ $t("sis.academicLevel.nextLevel") }}</label>
                <TreeSelect
                    v-model="selectedNextLevelId"
                    :options="academicLevelStore.academicLevels"
                    :placeholder="$t('sis.academicLevel.selectNextLevel')"
                    class="w-full"
                    selectionMode="single"
                />
            </div>

            <div class="flex flex-row items-center justify-center gap-3 w-full">
                <Button @click="onSubmit()" class="w-full max-w-40">{{
                    $t("save")
                }}</Button>
                <SecondaryButton
                    @click="visible = false"
                    class="w-full max-w-40"
                    >{{ $t("cancel") }}</SecondaryButton
                >
            </div>
        </div>
    </Dialog>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { useAcademicLevelStore } from "../../stores/academicLevelStore";
import TreeSelect from "@/volt/TreeSelect.vue";

const academicLevelStore = useAcademicLevelStore();
const { t } = useI18n();

const visible = defineModel("visible");

const props = defineProps({
    selectedNode: {
        type: Object,
        default: null,
    },
});

// TreeSelect values (they return { [key]: true } format)
const selectedPreviousLevelId = ref(null);
const selectedNextLevelId = ref(null);

const selectedLevel = computed(() => {
    return props.selectedNode || academicLevelStore.selectedLevel;
});

const onSubmit = async () => {
    if (!selectedLevel.value) {
        console.error("No level selected");
        return;
    }

    // Extract IDs from TreeSelect values
    let previousLevelIdValue = null;
    if (selectedPreviousLevelId.value) {
        const keys = Object.keys(selectedPreviousLevelId.value);
        if (keys.length > 0) {
            previousLevelIdValue = parseInt(keys[0], 10);
            if (isNaN(previousLevelIdValue)) {
                previousLevelIdValue = keys[0];
            }
        }
    }

    let nextLevelIdValue = null;
    if (selectedNextLevelId.value) {
        const keys = Object.keys(selectedNextLevelId.value);
        if (keys.length > 0) {
            nextLevelIdValue = parseInt(keys[0], 10);
            if (isNaN(nextLevelIdValue)) {
                nextLevelIdValue = keys[0];
            }
        }
    }

    const payload = {
        id: parseInt(selectedLevel.value.key || selectedLevel.value.id, 10),
        previousLevelId: previousLevelIdValue,
        nextLevelId: nextLevelIdValue,
    };

    try {
        await academicLevelStore.updatePreviousNextLevel(payload);
        visible.value = false;
        // Reset selections
        selectedPreviousLevelId.value = null;
        selectedNextLevelId.value = null;
    } catch (error) {
        console.error("Error updating previous/next level:", error);
    }
};

watch(visible, (newValue) => {
    if (newValue && selectedLevel.value) {
        // Populate form with existing data
        const levelData = selectedLevel.value.data || {};
        
        if (levelData.previousLevelId) {
            selectedPreviousLevelId.value = { [levelData.previousLevelId]: true };
        } else {
            selectedPreviousLevelId.value = null;
        }
        
        if (levelData.nextLevelId) {
            selectedNextLevelId.value = { [levelData.nextLevelId]: true };
        } else {
            selectedNextLevelId.value = null;
        }
    } else if (!newValue) {
        // Reset when dialog closes
        selectedPreviousLevelId.value = null;
        selectedNextLevelId.value = null;
    }
});
</script>

