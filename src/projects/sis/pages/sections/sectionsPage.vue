<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end">
                <Button
                    class="p-2! text-sm gap-2"
                    @click="addSectionDialogVisible = true"
                    aria-label="Add Section"
                >
                    <LayoutGrid class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("sis.section.addSection") }}
                    </span>
                </Button>
            </div>
        </div>
        <div
            v-if="sectionStore.loading"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
        >
            <div class="flex flex-col gap-4 items-center">
                <div
                    class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"
                ></div>
                <span class="ml-2 text-surface-600 dark:text-surface-400">{{
                    $t("loading")
                }}</span>
            </div>
        </div>
        <div
            v-else-if="sectionsFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
        >
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.section.noSections") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.section.noSectionsDescription") }}
                </p>
            </div>
        </div>
        <DataTable v-else class="w-full h-full" :value="sectionsFiltered">
            <Column field="name" :header="$t('name')"></Column>
            <Column field="universityName" :header="$t('sis.section.university')"></Column>
            <Column field="academicYearName" :header="$t('sis.section.academicYear')"></Column>
            <Column field="academicLevelName" :header="$t('sis.section.academicLevel')"></Column>
            <Column field="capacity" :header="$t('sis.section.capacity')"></Column>
            <Column field="isActive" :header="$t('sis.section.isActive')">
                <template #body="{ data }">
                    <span
                        v-if="data.isActive"
                        class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md"
                    >
                        {{ $t("sis.section.active") }}
                    </span>
                    <span
                        v-else
                        class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md"
                    >
                        {{ $t("sis.section.inactive") }}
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
                    <EditButton @click="editSection(data)" />
                    <DeleteButtonPrompt
                        :itemType="$t('sis.section.section')"
                        :itemName="data.name"
                        :confirm="() => sectionStore.deleteSection(data.id)"
                    />
                </template>
            </Column>
        </DataTable>
        <Paginator
            class="justify-self-end"
            :currentPage="page"
            :itemsPerPage="pageSize"
            :totalItems="sectionStore.sections.length"
            @page-change="onPageChange"
        />
        <AddSectionDialog
            v-model:visible="addSectionDialogVisible"
            v-model:editData="editedSection"
        />
    </div>
</template>
<script setup>
import AddSectionDialog from "./addSection.vue";
import { useSectionStore } from "@/projects/sis/stores/sectionStore";

const sectionStore = useSectionStore();
const addSectionDialogVisible = ref(false);

const editedSection = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const sectionsFiltered = computed(() => {
    return sectionStore.sections
        .filter((section) => {
            const searchLower = search.value.toLowerCase();
            return (
                section.name?.toLowerCase().includes(searchLower) ||
                section.universityName?.toLowerCase().includes(searchLower) ||
                section.academicYearName?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editSection = (data) => {
    editedSection.value = data;
    addSectionDialogVisible.value = true;
};

onMounted(() => {
    sectionStore.getSections();
    sectionStore.fetchDropdownData();
});

onUnmounted(() => {
    sectionStore.$dispose();
});
</script>

