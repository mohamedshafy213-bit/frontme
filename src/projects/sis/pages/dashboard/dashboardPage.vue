<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 flex-grow justify-end">
                <Button
                    class="!p-2 text-sm gap-2"
                    @click="addDialogVisible = true"
                    aria-label="Add Item"
                >
                    <Plus class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("sis.item.addItem") }}
                    </span>
                </Button>
            </div>
        </div>
        <div
            v-if="sisStore.loading"
            class="h-full flex-grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
        >
            <div class="flex flex-col gap-4 items-center">
                <div
                    class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"
                ></div>
                <span class="ml-2 text-surface-600 dark:text-surface-400">
                    {{ $t("loading") }}
                </span>
            </div>
        </div>
        <div
            v-else-if="sisStore.items.length === 0"
            class="h-full flex-grow flex flex-col items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
        >
            <span class="text-surface-600 dark:text-surface-400 text-lg font-semibold">
                {{ $t("sis.item.noItems") }}
            </span>
            <span class="text-surface-500 dark:text-surface-500">
                {{ $t("sis.item.noItemsDescription") }}
            </span>
        </div>
        <DataTable v-else class="w-full h-full" :value="itemsFiltered">
            <Column field="name" :header="$t('name')"></Column>
            <Column field="description" :header="$t('description')"></Column>
            <Column
                field="actions"
                :header="$t('actions')"
                headerClass="w-24"
                bodyClass="w-24 !p-0 !px-3"
            >
                <template #body="{ data }">
                    <EditButton @click="editItem(data)" />
                    <DeleteButtonPrompt
                        :itemType="$t('sis.item.items')"
                        :itemName="data.name"
                        :confirm="() => sisStore.deleteItem(data.id)"
                    />
                </template>
            </Column>
        </DataTable>
        <Paginator
            class="justify-self-end"
            :currentPage="page"
            :itemsPerPage="pageSize"
            :totalItems="sisStore.items.length"
            @page-change="onPageChange"
        />
    </div>
</template>

<script setup>
import { useSisStore } from "@/projects/sis/stores/sisStore";

const sisStore = useSisStore();
const addDialogVisible = ref(false);
const editedItem = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const itemsFiltered = computed(() => {
    return sisStore.items
        .filter((item) => {
            return item.name?.toLowerCase().includes(search.value.toLowerCase());
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editItem = (data) => {
    editedItem.value = data;
    addDialogVisible.value = true;
};

onMounted(() => {
    sisStore.getItems();
});

onUnmounted(() => {
    sisStore.$dispose();
});
</script>

