<template>
    <div class="relative flex flex-col items-center p-4 bg-surface-0 dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
        @click="$emit('view', person)">
        <!-- Actions Menu -->
        <div class="absolute top-2 end-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="text" class="p-1! text-surface-500 hover:text-primary-500"
                @click.stop="$emit('edit', person)" v-tooltip.top="$t('edit')">
                <Pencil class="w-4 h-4" />
            </Button>
            <Button variant="text" class="p-1! text-surface-500 hover:text-red-500"
                @click.stop="$emit('delete', person)" v-tooltip.top="$t('delete')">
                <Trash class="w-4 h-4" />
            </Button>
        </div>

        <!-- Person Photo -->
        <div
            class="w-20 h-20 rounded-full bg-surface-200 dark:bg-surface-700 flex items-center justify-center overflow-hidden mb-3">
            <img v-if="person.imageUrl" :src="person.imageUrl" :alt="person.nameAr"
                class="w-full h-full object-cover" />
            <User v-else class="w-10 h-10 text-surface-400" />
        </div>

        <!-- Person Info -->
        <h3 class="text-base font-semibold text-surface-900 dark:text-surface-100 text-center mb-1">
            {{ person.nameAr }}
        </h3>
        <p class="text-sm text-surface-500 dark:text-surface-400 mb-2">
            {{ person.code }}
        </p>

        <!-- Department Badge (optional if exists) -->
        <span v-if="person.departmentName"
            class="px-2 py-1 text-xs rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 mb-2">
            {{ person.departmentName }}
        </span>

        <!-- Type -->
        <div class="flex items-center gap-2 text-xs text-surface-500 mb-2">
            <span :class="[
                'px-2 py-0.5 rounded-full',
                person.personTypeId === 2 // Student
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                    : person.personTypeId === 1 // Employee
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
            ]">
                {{ person.personTypeName }}
            </span>
        </div>

        <!-- Contact -->
        <div class="mt-3 pt-3 border-t border-surface-200 dark:border-surface-700 w-full text-center">
            <p class="text-xs text-surface-500 flex items-center justify-center gap-1">
                <Phone class="w-3 h-3" />
                {{ person.phone }}
            </p>
        </div>
    </div>
</template>

<script setup>
const props = defineProps({
    person: {
        type: Object,
        required: true,
    },
});

defineEmits(["view", "edit", "delete"]);
</script>
