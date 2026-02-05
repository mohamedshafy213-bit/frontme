<template>
    <div
        class="flex flex-col sm:flex-row flex-wrap gap-4 items-center justify-between bg-surface-0 dark:bg-surface-900 p-4 rounded-xl border border-surface-200 dark:border-surface-700 shadow-sm">
        <!-- Search Field -->
        <div class="w-full sm:flex-1 sm:max-w-md">
            <SearchField v-model="searchModel" :placeholder="$t('structure.person.searchPlaceholder')" class="w-full" />
        </div>

        <div class="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <!-- Type Filter (conditional) -->
            <div v-if="showTypeFilter" class="w-full sm:w-48">
                <Select v-model="personTypeModel" :options="personTypeOptions" optionLabel="label" optionValue="value"
                    :placeholder="$t('structure.person.filterByType')" showClear class="w-full" />
            </div>

            <!-- View Toggle -->
            <div
                class="flex items-center bg-surface-100 dark:bg-surface-800 rounded-lg p-1 border border-surface-200 dark:border-surface-700">
                <Button variant="text" :class="[
                    'p-2! h-9 w-9 rounded-md transition-all',
                    viewType === 'card'
                        ? 'bg-white dark:bg-surface-600 shadow-sm text-primary-600 dark:text-primary-400'
                        : 'text-surface-500 hover:text-surface-700 dark:hover:text-surface-300',
                ]" @click="$emit('update:viewType', 'card')" v-tooltip.top="$t('structure.person.cardView')">
                    <LayoutGrid class="w-4 h-4" />
                </Button>
                <Button variant="text" :class="[
                    'p-2! h-9 w-9 rounded-md transition-all',
                    viewType === 'grid'
                        ? 'bg-white dark:bg-surface-600 shadow-sm text-primary-600 dark:text-primary-400'
                        : 'text-surface-500 hover:text-surface-700 dark:hover:text-surface-300',
                ]" @click="$emit('update:viewType', 'grid')" v-tooltip.top="$t('structure.person.gridView')">
                    <List class="w-4 h-4" />
                </Button>
            </div>

            <!-- Add Button -->
            <Button class="p-2! px-4! h-10 gap-2 shadow-sm whitespace-nowrap" @click="$emit('add')"
                aria-label="Add Person">
                <UserPlus class="w-4 h-4" />
                <span class="font-semibold hidden sm:inline">
                    {{ addLabel || $t("structure.person.addPerson") }}
                </span>
            </Button>
        </div>
    </div>
</template>

<script setup>
import { getPersonTypeOptions } from "@/projects/structure/enums";

const props = defineProps({
    search: {
        type: String,
        default: "",
    },
    viewType: {
        type: String,
        default: "grid",
    },
    personType: {
        type: [Number, String],
        default: null
    },
    addLabel: {
        type: String,
        default: "",
    },
    showTypeFilter: {
        type: Boolean,
        default: true,
    },
});

const emit = defineEmits(["update:search", "update:viewType", "update:personType", "add"]);

const searchModel = computed({
    get: () => props.search,
    set: (value) => emit("update:search", value),
});

const personTypeModel = computed({
    get: () => props.personType,
    set: (value) => emit("update:personType", value),
});

const personTypeOptions = getPersonTypeOptions();
</script>
