<template>
    <div class="flex flex-wrap gap-3 items-center justify-between">
        <!-- Search Field -->
        <div class="flex-1 min-w-64 max-w-md">
            <SearchField v-model="searchModel" :placeholder="$t('sis.students.searchPlaceholder')" />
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
                ]" @click="$emit('update:viewType', 'card')" v-tooltip.top="$t('sis.students.cardView')">
                    <LayoutGrid class="w-4 h-4" />
                </Button>
                <Button variant="text" :class="[
                    'p-2!',
                    viewType === 'grid'
                        ? 'bg-surface-0 dark:bg-surface-700 shadow-sm'
                        : '',
                ]" @click="$emit('update:viewType', 'grid')" v-tooltip.top="$t('sis.students.gridView')">
                    <List class="w-4 h-4" />
                </Button>
            </div>

            <!-- Add Button -->
            <Button class="p-2! text-sm gap-2" @click="$emit('add')" aria-label="Add Student">
                <UserPlus class="w-4 h-4" />
                <span class="font-semibold hidden sm:inline">
                    {{ $t("sis.students.addStudent") }}
                </span>
            </Button>
        </div>
    </div>
</template>

<script setup>
const props = defineProps({
    search: {
        type: String,
        default: "",
    },
    viewType: {
        type: String,
        default: "grid",
    },
});

const emit = defineEmits(["update:search", "update:viewType", "add"]);

const searchModel = computed({
    get: () => props.search,
    set: (value) => emit("update:search", value),
});
</script>
