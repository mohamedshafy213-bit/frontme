<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end">
                <Button class="p-2! text-sm gap-2" @click="addDialogVisible = true" aria-label="Add Blood Type">
                    <Droplet class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("structure.bloodType.addBloodType") }}
                    </span>
                </Button>
            </div>
        </div>
        <LoadingSection v-if="bloodTypeStore.loading" />
        <div v-else-if="bloodTypesFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("structure.bloodType.noBloodTypes") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("structure.bloodType.noBloodTypesDescription") }}
                </p>
            </div>
        </div>
        <DataTable v-else class="w-full h-full" :value="bloodTypesFiltered">
            <Column field="code" :header="$t('structure.bloodType.code')"></Column>
            <Column field="nameAr" :header="$t('structure.bloodType.nameAr')"></Column>
            <Column field="nameEn" :header="$t('structure.bloodType.nameEn')"></Column>
            <Column field="sortOrder" :header="$t('structure.bloodType.sortOrder')"></Column>
            <Column field="isActive" :header="$t('structure.bloodType.isActive')">
                <template #body="{ data }">
                    <span v-if="data.isActive" class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md">
                        {{ $t("active") }}
                    </span>
                    <span v-else class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md">
                        {{ $t("inactive") }}
                    </span>
                </template>
            </Column>
            <Column field="actions" :header="$t('actions')" headerClass="w-24" bodyClass="w-24 !p-0 !px-3">
                <template #body="{ data }">
                    <EditButton @click="editBloodType(data)" />
                    <DeleteButtonPrompt :itemType="$t('structure.bloodType.bloodType')" :itemName="data.nameEn || data.code"
                        :confirm="() => bloodTypeStore.deleteBloodType(data.id)" />
                </template>
            </Column>
        </DataTable>
        <Paginator class="justify-self-end" :currentPage="page" :itemsPerPage="pageSize"
            :totalItems="bloodTypeStore.bloodTypes.length" @page-change="onPageChange" />
        <AddBloodTypeDialog v-model:visible="addDialogVisible" v-model:editData="editedBloodType" />
    </div>
</template>
<script setup>
import AddBloodTypeDialog from "./AddBloodTypeDialog.vue";
import { useBloodTypeStore } from "@/projects/structure/stores/useBloodTypeStore";

const bloodTypeStore = useBloodTypeStore();
const addDialogVisible = ref(false);

const editedBloodType = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const bloodTypesFiltered = computed(() => {
    return bloodTypeStore.bloodTypes
        .filter((bloodType) => {
            const searchLower = search.value.toLowerCase();
            return (
                bloodType.nameAr?.toLowerCase().includes(searchLower) ||
                bloodType.nameEn?.toLowerCase().includes(searchLower) ||
                bloodType.code?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editBloodType = (data) => {
    editedBloodType.value = data;
    addDialogVisible.value = true;
};

onMounted(() => {
    bloodTypeStore.getBloodTypes();
});

onUnmounted(() => {
    bloodTypeStore.$dispose();
});
</script>
