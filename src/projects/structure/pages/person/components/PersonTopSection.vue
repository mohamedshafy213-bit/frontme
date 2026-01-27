<template>
    <div class="flex flex-wrap gap-3 items-center justify-between">
        <!-- Search Field -->
        <div class="flex-1 min-w-64 max-w-md">
            <SearchField v-model="searchModel" :placeholder="$t('structure.person.searchPlaceholder')" />
        </div>

        <!-- Type Filter -->
        <div class="w-48">
            <Select v-model="personTypeModel" :options="personTypeOptions" optionLabel="label" optionValue="value"
                :placeholder="$t('structure.person.filterByType')" showClear />
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-2">
            <!-- View Toggle -->
            <div class="flex items-center bg-surface-100 dark:bg-surface-800 rounded-lg p-1">
                <Button variant="text" :class="[
                    'p-2!',
                    viewType === 'card'
                        ? 'bg-surface-0 dark:bg-surface-700 shadow-sm'
                        : '',
                ]" @click="$emit('update:viewType', 'card')" v-tooltip.top="$t('structure.person.cardView')">
                    <LayoutGrid class="w-4 h-4" />
                </Button>
                <Button variant="text" :class="[
                    'p-2!',
                    viewType === 'grid'
                        ? 'bg-surface-0 dark:bg-surface-700 shadow-sm'
                        : '',
                ]" @click="$emit('update:viewType', 'grid')" v-tooltip.top="$t('structure.person.gridView')">
                    <List class="w-4 h-4" />
                </Button>
            </div>

            <!-- Add Button -->
            <Button class="p-2! text-sm gap-2" @click="$emit('add')" aria-label="Add Person">
                <UserPlus class="w-4 h-4" />
                <span class="font-semibold hidden sm:inline">
                    {{ $t("structure.person.addPerson") }}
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
    }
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
