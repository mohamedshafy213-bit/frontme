<template>
    <div class="relative flex flex-col items-center p-5 bg-surface-0 dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group h-full"
        @click="$emit('view', person)">
        <!-- Actions Menu -->
        <div
            class="absolute top-3 end-3 flex gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity bg-surface-0/80 dark:bg-surface-900/80 backdrop-blur-sm rounded-lg p-1 shadow-sm border border-surface-100 dark:border-surface-800 z-10">
            <Button variant="text"
                class="p-1.5! h-8 w-8 text-surface-500 hover:text-primary-600 dark:hover:text-primary-400"
                @click.stop="$emit('edit', person)" v-tooltip.top="$t('edit')">
                <Pencil class="w-4 h-4" />
            </Button>
            <div class="w-px h-4 bg-surface-200 dark:bg-surface-700 self-center mx-0.5"></div>
            <Button variant="text" class="p-1.5! h-8 w-8 text-surface-500 hover:text-red-600 dark:hover:text-red-400"
                @click.stop="$emit('delete', person)" v-tooltip.top="$t('delete')">
                <Trash class="w-4 h-4" />
            </Button>
        </div>

        <!-- Person Photo -->
        <div
            class="w-24 h-24 rounded-full bg-linear-to-br from-surface-100 to-surface-200 dark:from-surface-700 dark:to-surface-800 p-1 mb-4 group-hover:scale-105 transition-transform duration-300">
            <div
                class="w-full h-full rounded-full overflow-hidden bg-surface-0 dark:bg-surface-900 border-2 border-surface-0 dark:border-surface-600 shadow-sm flex items-center justify-center">
                <img v-if="person.imageUrl" :src="person.imageUrl" :alt="person.nameAr"
                    class="w-full h-full object-cover" />
                <User v-else class="w-10 h-10 text-surface-400 dark:text-surface-500" />
            </div>
        </div>

        <!-- Person Info -->
        <div class="flex flex-col items-center w-full px-2">
            <h3
                class="text-lg font-bold text-surface-900 dark:text-surface-50 text-center mb-1 line-clamp-1 leading-tight group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                {{ person.nameAr }}
            </h3>

            <div
                class="flex items-center gap-1.5 text-sm font-medium text-surface-500 dark:text-surface-400 bg-surface-100 dark:bg-surface-800 px-2.5 py-0.5 rounded-full mb-3 max-w-full">
                <span class="truncate">{{ person.code }}</span>
            </div>

            <!-- Department Badge -->
            <div v-if="person.departmentName" class="mb-2 w-full text-center">
                <span
                    class="inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-md bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 border border-surface-200 dark:border-surface-700 max-w-full truncate">
                    {{ person.departmentName }}
                </span>
            </div>

            <!-- Type Badge with better colors -->
            <div class="flex items-center gap-2 mb-4" v-if="person.personTypeName">
                <span :class="[
                    'px-2.5 py-1 rounded-md text-xs font-semibold ring-1 ring-inset',
                    person.personTypeId === 2 // Student
                        ? 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-900/20 dark:text-blue-400 dark:ring-blue-400/30'
                        : person.personTypeId === 1 // Employee
                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-900/20 dark:text-emerald-400 dark:ring-emerald-400/30'
                            : 'bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-900/20 dark:text-purple-400 dark:ring-purple-400/30'
                ]">
                    {{ person.personTypeName }}
                </span>
            </div>

            <!-- Contact -->
            <div class="mt-auto w-full pt-3 border-t border-surface-100 dark:border-surface-700/50">
                <a :href="`tel:${person.phone}`" @click.stop
                    class="flex items-center justify-center gap-2 text-sm text-surface-600 dark:text-surface-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors py-1 rounded-md hover:bg-surface-50 dark:hover:bg-surface-800">
                    <Phone class="w-3.5 h-3.5" />
                    <span class="font-medium font-mono">{{ person.phone }}</span>
                </a>
            </div>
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
