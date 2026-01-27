<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <!-- Top Section: Search & Actions -->
        <PersonTopSection v-model:search="search" v-model:viewType="viewType" v-model:personType="personTypeFilter"
            @add="navigateToAddPerson" />

        <!-- Loading State -->
        <div v-if="personStore.loading"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col gap-4 items-center">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                <span class="ml-2 text-surface-600 dark:text-surface-400">{{
                    $t("loading")
                    }}</span>
            </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="peopleFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col gap-4 items-center">
                <UserX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("structure.person.noPeople") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("structure.person.noPeopleDescription") }}
                </p>
                <Button class="mt-2" @click="navigateToAddPerson">
                    <UserPlus class="w-4 h-4 me-2" />
                    {{ $t("structure.person.addPerson") }}
                </Button>
            </div>
        </div>

        <!-- Card View -->
        <div v-else-if="viewType === 'card'"
            class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            <PersonCard v-for="person in peopleFiltered" :key="person.id" :person="person" @view="viewPerson"
                @edit="editPerson" @delete="confirmDeletePerson" />
        </div>

        <!-- Grid/Table View -->
        <DataTable v-else class="w-full h-full" :value="peopleFiltered">
            <Column field="code" :header="$t('structure.person.code')">
            </Column>
            <Column field="nameAr" :header="$t('structure.person.name')"></Column>
            <Column field="personTypeName" :header="$t('structure.person.type')">
                <template #body="{ data }">
                    <span :class="[
                        'px-2 py-1 rounded-md text-xs',
                        data.personTypeId === 2 // Student
                            ? 'text-blue-500 bg-blue-500/10'
                            : data.personTypeId === 1 // Employee
                                ? 'text-green-500 bg-green-500/10'
                                : 'text-purple-500 bg-purple-500/10' // Instructor
                    ]">
                        {{ data.personTypeName }}
                    </span>
                </template>
            </Column>
            <Column field="phone" :header="$t('structure.person.phone')"></Column>
            <Column field="genderName" :header="$t('structure.person.gender')"></Column>
            <Column field="actions" :header="$t('actions')" headerClass="w-32" bodyClass="w-32 !p-0 !px-3">
                <template #body="{ data }">
                    <EditButton @click="editPerson(data)" />
                    <DeleteButtonPrompt :itemType="$t('structure.person.person')" :itemName="data.nameAr"
                        :confirm="() => deletePerson(data.id)" />
                </template>
            </Column>
        </DataTable>

        <!-- Paginator -->
        <Paginator class="justify-self-end" :currentPage="page" :itemsPerPage="pageSize"
            :totalItems="personStore.totalCount" @page-change="onPageChange" />

        <!-- Delete Confirmation Dialog -->
        <Dialog v-model:visible="deleteDialogVisible" :header="$t('structure.person.deleteConfirmTitle')" :modal="true"
            class="w-96">
            <p class="text-surface-600 dark:text-surface-400">
                {{ $t("structure.person.deleteConfirmMessage", { name: personToDelete?.nameAr }) }}
            </p>
            <template #footer>
                <Button variant="text" @click="deleteDialogVisible = false">
                    {{ $t("cancel") }}
                </Button>
                <Button severity="danger" @click="deletePerson(personToDelete?.id)">
                    {{ $t("delete") }}
                </Button>
            </template>
        </Dialog>
    </div>
</template>

<script setup>
import PersonTopSection from "./components/PersonTopSection.vue";
import PersonCard from "./components/PersonCard.vue";
import { usePersonStore } from "@/projects/structure/stores/personStore";

const router = useRouter();
const personStore = usePersonStore();

const search = ref("");
const viewType = ref("grid");
const personTypeFilter = ref(null);
const page = ref(1);
const pageSize = ref(10);
const deleteDialogVisible = ref(false);
const personToDelete = ref(null);

const peopleFiltered = computed(() => {
    return personStore.people
        .filter((person) => {
            const searchLower = search.value.toLowerCase();
            const matchesSearch = (
                person.nameAr?.toLowerCase().includes(searchLower) ||
                person.nameEn?.toLowerCase().includes(searchLower) ||
                person.code?.toLowerCase().includes(searchLower) ||
                person.phone?.includes(searchLower) ||
                person.nationalId?.includes(searchLower)
            );

            const matchesType = personTypeFilter.value ? person.personTypeId === personTypeFilter.value : true;

            return matchesSearch && matchesType;
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (newPage) => {
    page.value = newPage;
};

const navigateToAddPerson = () => {
    const query = personTypeFilter.value ? { type: personTypeFilter.value } : {};
    router.push({ path: "/hierarchy/person/add", query });
};

const viewPerson = (person) => {
    router.push(`/hierarchy/person/edit/${person.id}`);
};

const editPerson = (person) => {
    router.push(`/hierarchy/person/edit/${person.id}`);
};

const confirmDeletePerson = (person) => {
    personToDelete.value = person;
    deleteDialogVisible.value = true;
};

const deletePerson = async (id) => {
    await personStore.deletePerson(id);
    deleteDialogVisible.value = false;
    personToDelete.value = null;
};

onMounted(() => {
    personStore.getPeople();
});

onUnmounted(() => {
    personStore.$dispose();
});
</script>
