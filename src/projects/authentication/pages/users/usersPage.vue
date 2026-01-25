<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full">
        <div class="flex gap-2 items-center">
            <SelectButton
                v-model="userStore.filters.isActive"
                :options="[
                    { label: $t('all'), value: null },
                    { label: $t('active'), value: true },
                    { label: $t('inactive'), value: false },
                ]"
                optionLabel="label"
                optionValue="value"
                aria-describedby="isActive-help"
                aria-label="Is Active"
                :allowEmpty="false"
                @change="onSearchChange"
            />
            <div class="h-8 w-px bg-gray-300" />
            <SearchField
                v-model="userStore.filters.searchTerm"
                @input="onSearchChange"
            />
            <Button
                v-if="hasActiveFilters"
                class="!p-0.5 text-sm gap-2 !rounded-full h-7 w-7"
                variant="secondary"
                @click="clearFilters"
                aria-label="Clear Filters"
            >
                <X class="w-5 h-5" strokeWidth="2.5" />
            </Button>

            <div class="flex gap-2 flex-grow justify-end">
                <Button
                    class="!p-2 text-sm gap-2"
                    @click="addUser"
                    aria-label="Add User"
                >
                    <UserPlus class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("auth.user.addUser") }}
                    </span>
                </Button>
            </div>
        </div>
        <DataTable class="w-full h-full" :value="userStore.users">
            <Column field="employeeName" :header="$t('name')">
                <template #body="{ data }">
                    <div class="flex items-center gap-2">
                        <div
                            v-if="!data.isActive"
                            class="min-w-3 min-h-3 rounded-full bg-green-500"
                        ></div>
                        <div
                            v-else
                            class="min-w-3 min-h-3 rounded-full bg-red-500"
                        ></div>
                        <span class="font-semibold">
                            {{ data.employeeName }}
                        </span>
                    </div>
                </template>
            </Column>

            <Column field="username" :header="$t('username')"></Column>
            <Column field="email" :header="$t('email')"></Column>
            <Column field="roles" :header="$t('auth.user.role')">
                <template #body="{ data }">
                    <div class="flex flex-wrap gap-2">
                        <span
                            v-for="role in data.roles"
                            :key="role.id"
                            class="text-sm bg-primary-200 dark:bg-primary-700 px-2 py-1 rounded-md"
                        >
                            {{ role.name }}
                        </span>
                    </div>
                </template>
            </Column>
            <Column field="isActive" :header="$t('active')">
                <template #body="{ data }">
                    <span
                        v-if="!data.isActive"
                        class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md"
                    >
                        {{ $t("active") }}
                    </span>
                    <span
                        v-else
                        class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md"
                    >
                        {{ $t("inactive") }}
                    </span>
                </template>
            </Column>
            <Column
                field="isTotpEnabled"
                :header="$t('auth.user.isTotpEnabled')"
            >
                <template #body="{ data }">
                    <span
                        v-if="data.isTotpEnabled"
                        class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md"
                    >
                        {{ $t("enabled") }}
                    </span>
                    <span
                        v-else
                        class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md"
                    >
                        {{ $t("disabled") }}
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
                    <div class="flex items-center gap-1">
                        <EditButton @click="editUser(data)"> </EditButton>
                        <Button
                            class="bg-transparent !rounded-full w-9 h-9 !p-1 border-none hover:!bg-orange-500/10 hover:dark:!bg-orange-500/20"
                            @click="resetPassword(data)"
                        >
                            <Key class="w-4 h-4 !text-orange-500" />
                        </Button>
                        <DeleteButton @click="deleteUser(data)" />
                    </div>
                </template>
            </Column>
        </DataTable>
        <Paginator
            class="justify-self-end"
            :currentPage="userStore.pagination.currentPage"
            :itemsPerPage="userStore.pagination.pageSize"
            :totalItems="userStore.pagination.totalCount"
            @page-change="onPageChange"
        />
        <ResetPasswordDialog
            v-model:visible="resetPasswordDialogVisible"
            :userId="resetPasswordUserId"
        />
        <AddUserDialog
            v-model:visible="addUserDialogVisible"
            :editData="editedUser"
        />
        <DeleteDialog
            v-model="deleteDialogVisible"
            :itemType="$t('auth.user.user')"
            :itemName="deletedUser?.username"
            :confirm="() => userStore.deleteUser(deletedUser.id)"
        />
    </div>
</template>
<script setup>
import AddUserDialog from "./addUser.vue";
import ResetPasswordDialog from "./resetPasswordDialog.vue";
import { formatDate } from "@/utilities/functions";
import { useUserStore } from "@/projects/authentication/stores/userStore";
const userStore = useUserStore();
const addUserDialogVisible = ref(false);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");
const hasActiveFilters = computed(() => {
    return userStore.filters.searchTerm || userStore.filters.isActive !== null;
});

const resetPagination = () => {
    userStore.pagination.currentPage = 1;
    userStore.getUsers();
};

const editedUser = ref(null);
const editUser = (data) => {
    editedUser.value = data;
    addUserDialogVisible.value = true;
};
const addUser = () => {
    editedUser.value = null;
    addUserDialogVisible.value = true;
};

const resetPasswordDialogVisible = ref(false);
const resetPasswordUserId = ref(null);
const resetPassword = (data) => {
    resetPasswordUserId.value = data.id;
    resetPasswordDialogVisible.value = true;
};

const deleteDialogVisible = ref(false);
const deletedUser = ref(null);
const deleteUser = (data) => {
    deletedUser.value = data;
    deleteDialogVisible.value = true;
};
// Debounced search to avoid too many API calls
let searchTimeout = null;
const onSearchChange = () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        resetPagination();
    }, 500); // 500ms delay
};

const onPageChange = (event) => {
    userStore.getUsers();
};
const clearFilters = () => {
    resetPagination();
    userStore.filters.searchTerm = "";
    userStore.updateFilters({
        searchTerm: "",
        isActive: null,
    });
    userStore.getUsers();
};
onMounted(() => {
    userStore.getUsers();
    userStore.getRoles();
    userStore.getEmployees();
});
onUnmounted(() => {
    userStore.$dispose();
});
</script>
