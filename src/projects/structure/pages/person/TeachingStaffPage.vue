<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <!-- Top Section: Search & Actions -->
        <PersonTopSection v-model:search="search" v-model:viewType="viewType" @add="navigateToAddTeachingStaff"
            :showTypeFilter="false" :addLabel="$t('structure.teachingStaff.addTeachingStaff')" />

        <!-- Loading State (Skeleton) -->
        <div v-if="personStore.teachingStaffLoading"
            class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            <div v-for="i in 10" :key="i"
                class="flex flex-col items-center p-5 bg-surface-0 dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 shadow-sm animate-pulse h-full">
                <!-- Avatar Skeleton -->
                <div class="w-24 h-24 rounded-full bg-surface-200 dark:bg-surface-700 mb-4"></div>
                <!-- Name Skeleton -->
                <div class="h-5 w-3/4 bg-surface-200 dark:bg-surface-700 rounded mb-2"></div>
                <!-- Code Skeleton -->
                <div class="h-4 w-1/2 bg-surface-200 dark:bg-surface-700 rounded mb-3"></div>
                <!-- Badge Skeleton -->
                <div class="h-6 w-1/3 bg-surface-200 dark:bg-surface-700 rounded mb-4"></div>
                <!-- Phone Skeleton -->
                <div class="mt-auto w-full pt-3 border-t border-surface-100 dark:border-surface-700">
                    <div class="h-4 w-2/3 bg-surface-200 dark:bg-surface-700 rounded mx-auto"></div>
                </div>
            </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="teachingStaffFiltered.length === 0"
            class="h-full grow flex flex-col items-center justify-center bg-surface-0 dark:bg-surface-900 rounded-2xl border border-dashed border-surface-300 dark:border-surface-700 p-12 text-center group">
            <div
                class="w-24 h-24 bg-surface-50 dark:bg-surface-800 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <UserX class="w-12 h-12 text-surface-400 dark:text-surface-500" />
            </div>
            <h3 class="text-xl font-bold text-surface-900 dark:text-surface-100 mb-2">
                {{ $t("structure.teachingStaff.noTeachingStaff") }}
            </h3>
            <p class="text-surface-500 dark:text-surface-400 max-w-sm mx-auto mb-8">
                {{ $t("structure.teachingStaff.noTeachingStaffDescription") }}
            </p>
            <Button @click="navigateToAddTeachingStaff" class="!rounded-xl shadow-lg shadow-primary-500/20">
                <UserPlus class="w-4 h-4 me-2" />
                {{ $t("structure.teachingStaff.addTeachingStaff") }}
            </Button>
        </div>

        <!-- Card View -->
        <div v-else-if="viewType === 'card'"
            class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            <template v-for="staff in teachingStaffFiltered" :key="staff.id">
                <PersonCard :person="staff"
                    @view="viewTeachingStaff" @edit="editTeachingStaff" @delete="confirmDeleteTeachingStaff" />
            </template>
        </div>

        <!-- Grid/Table View -->
        <DataTable v-else class="w-full h-full" :value="teachingStaffFiltered">
            <Column field="code" :header="$t('structure.person.nationalId')">
                </Column>
            <Column field="nameAr" :header="$t('structure.person.name')"></Column>

            <Column field="phone" :header="$t('structure.person.phone')"></Column>
            <Column field="genderName" :header="$t('structure.person.gender')"></Column>
            <Column field="actions" :header="$t('actions')" headerClass="w-32" bodyClass="w-32 !p-0 !px-3">
                    <template #body="{ data }">
                    <EditButton @click="editTeachingStaff(data)" />
                    <DeleteButtonPrompt :itemType="$t('structure.teachingStaff.teachingStaff')" :itemName="data.nameAr"
                        :confirm="() => deleteTeachingStaff(data.id)" />
                    </template>
                </Column>
            </DataTable>

        <!-- Paginator -->
        <Paginator class="justify-self-end mt-auto" :currentPage="page" :itemsPerPage="pageSize"
            :totalItems="personStore.teachingStaffTotalCount" @page-change="onPageChange" />

        <!-- Delete Confirmation Dialog -->
        <Dialog v-model:visible="deleteDialogVisible" :header="$t('structure.person.deleteConfirmTitle')" :modal="true"
            class="w-96">
            <p class="text-surface-600 dark:text-surface-400">
                    {{ $t("structure.person.deleteConfirmMessage", { name: teachingStaffToDelete?.nameAr }) }}
                </p>
            <template #footer>
                <Button variant="text" @click="deleteDialogVisible = false">
                        {{ $t("cancel") }}
                    </Button>
                <Button severity="danger" @click="deleteTeachingStaff(teachingStaffToDelete?.id)">
                        {{ $t("delete") }}
                    </Button>
            </template>
        </Dialog>

        <!-- Check National ID Dialog -->
        <CheckNationalIdDialog v-model:visible="checkNationalIdDialogVisible" :personType="PersonType.TeachingStaff"
            addRoute="/structure/teaching-staff/add" @person-created="onPersonCreated" />
    </div>
</template>

<script setup>
import PersonTopSection from "./components/shared/PersonTopSection.vue";
import PersonCard from "./components/shared/PersonCard.vue";
import CheckNationalIdDialog from "./components/shared/CheckNationalIdDialog.vue";
import { usePersonStore } from "@/projects/structure/stores/personStore";
import { PersonType } from "@/projects/structure/enums";

const router = useRouter();
const personStore = usePersonStore();

const search = ref("");
const viewType = ref("card");
const page = ref(1);
const pageSize = ref(10);
const deleteDialogVisible = ref(false);
const teachingStaffToDelete = ref(null);
const checkNationalIdDialogVisible = ref(false);

const teachingStaffFiltered = computed(() => {
    return personStore.teachingStaff
        .filter((staff) => {
            const searchLower = search.value.toLowerCase();
            const matchesSearch = (
                staff.nameAr?.toLowerCase().includes(searchLower) ||
                staff.nameEn?.toLowerCase().includes(searchLower) ||
                staff.code?.toLowerCase().includes(searchLower) ||
                staff.phone?.includes(searchLower) ||
                staff.nationalId?.includes(searchLower) ||
                staff.email?.toLowerCase().includes(searchLower)
            );

            return matchesSearch;
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (newPage) => {
    page.value = newPage;
};

const navigateToAddTeachingStaff = () => {
    checkNationalIdDialogVisible.value = true;
};

const viewTeachingStaff = (staff) => {
    router.push(`/structure/teaching-staff/view/${staff.id}`);
};

const editTeachingStaff = (staff) => {
    router.push(`/structure/teaching-staff/edit/${staff.id}`);
};

const confirmDeleteTeachingStaff = (staff) => {
    teachingStaffToDelete.value = staff;
    deleteDialogVisible.value = true;
};

const onPersonCreated = async () => {
    await personStore.getTeachingStaff(page.value, pageSize.value);
};

const deleteTeachingStaff = async (id) => {
    await personStore.deletePerson(id);
    deleteDialogVisible.value = false;
    teachingStaffToDelete.value = null;
    // Refresh the list
    await personStore.getTeachingStaff(page.value, pageSize.value);
};

onMounted(() => {
    personStore.getTeachingStaff();
});

onUnmounted(() => {
    personStore.$dispose();
});
</script>
