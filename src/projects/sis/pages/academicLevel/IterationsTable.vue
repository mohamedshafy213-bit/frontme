<template>
    <div class="flex flex-col h-full bg-surface-0 dark:bg-surface-900 rounded-2xl">
        <!-- Loading State -->
        <div
            v-if="loading"
            class="h-full flex-grow flex items-center justify-center"
        >
            <div class="flex flex-col gap-4 items-center">
                <div
                    class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"
                ></div>
                <span class="text-surface-600 dark:text-surface-400">
                    {{ $t("loading") }}
                </span>
            </div>
        </div>

        <!-- Empty State -->
        <div
            v-else-if="iterations.length === 0"
            class="h-full flex-grow flex items-center justify-center"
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
                    @click="$emit('add-iteration')"
                >
                    <GraduationCap class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("sis.academicLevel.addIteration") }}
                    </span>
                </Button>
            </div>
        </div>

        <!-- Iterations Table -->
        <DataTable
            v-else
            :value="iterations"
            class="w-full h-full"
            scrollable
            scrollHeight="flex"
        >
            <Column field="title" :header="$t('sis.academicLevel.iterationTitle')">
                <template #body="{ data }">
                    <span class="font-semibold">{{ data.title }}</span>
                </template>
            </Column>
            <Column field="code" :header="$t('sis.academicLevel.code')">
                <template #body="{ data }">
                    <span class="text-surface-600 dark:text-surface-400">
                        {{ data.code || '-' }}
                    </span>
                </template>
            </Column>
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
            <Column
                field="actions"
                :header="$t('actions')"
                headerClass="w-24"
                bodyClass="w-24 !p-0 !px-3"
            >
                <template #body="{ data }">
                    <Button
                        variant="text"
                        class="p-1! text-surface-600 dark:text-surface-400 hover:text-primary-600 dark:hover:text-primary-400"
                        @click="$emit('viewDetails', data)"
                        v-tooltip.top="$t('sis.academicLevel.viewDetails')"
                    >
                        <Eye class="w-4 h-4" />
                    </Button>
                </template>
            </Column>
        </DataTable>
    </div>
</template>

<script setup>
defineProps({
    iterations: {
        type: Array,
        default: () => [],
    },
    loading: {
        type: Boolean,
        default: false,
    },
});

defineEmits(["viewDetails", "add-iteration"]);
</script>

