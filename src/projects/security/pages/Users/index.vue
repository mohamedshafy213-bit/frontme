<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end">
                <Button class="p-2! text-sm gap-2" @click="addUserDialogVisible = true" aria-label="Add User">
                    <User class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("sec.users.addUser") }}
                    </span>
                </Button>
            </div>
        </div>
        <LoadingSection v-if="userStore.loading" />
        <div v-else-if="usersFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sec.users.noUsers") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sec.users.noUsersDescription") }}
                </p>
            </div>
        </div>
        <DataTable v-else class="w-full h-full" :value="usersFiltered">
            <Column field="empName" :header="$t('sec.users.employeeName')"></Column>
            <Column field="userName" :header="$t('sec.users.usernameHeader')"></Column>
            <Column field="sign" :header="$t('sec.users.signatureHeader')"></Column>
            <Column field="userActivation" :header="$t('sec.common.activation')">
                <template #body="{ data }">
                    <span v-if="data.userActivation" class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md">
                        {{ $t("active") }}
                    </span>
                    <span v-else class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md">
                        {{ $t("inactive") }}
                    </span>
                </template>
            </Column>
            <Column field="actions" :header="$t('actions')" headerClass="w-24" bodyClass="w-24 !p-0 !px-3">
                <template #body="{ data }">
                    <EditButton @click="editUser(data)" />
                    <DeleteButtonPrompt :itemType="$t('sec.users.user')" :itemName="data.userName || data.empName"
                        :confirm="() => userStore.deleteUser(data.id)" />
                </template>
            </Column>
        </DataTable>
        <Paginator class="justify-self-end" :currentPage="page" :itemsPerPage="pageSize"
            :totalItems="userStore.users.length" @page-change="onPageChange" />
        <AddEditUserDialog v-model:visible="addUserDialogVisible" v-model:editData="editedUser" />
    </div>
</template>
<script setup>
import AddEditUserDialog from "./addEditUser.vue";
import { UseUsersStore } from "@/projects/security/stores/UsersStore";
import { UseGroupsManageStore } from "@/projects/security/stores/GroupsManageStore";

const userStore = UseUsersStore();
const groupManageStore = UseGroupsManageStore();
const addUserDialogVisible = ref(false);

const editedUser = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const usersFiltered = computed(() => {
    return userStore.users
        .filter((user) => {
            const searchLower = search.value.toLowerCase();
            return (
                user.empName?.toLowerCase().includes(searchLower) ||
                user.userName?.toLowerCase().includes(searchLower) ||
                user.sign?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editUser = (data) => {
    editedUser.value = data;
    addUserDialogVisible.value = true;
};

onMounted(() => {
    userStore.getUsers();
    groupManageStore.getJobsAndEmployees();
});

onUnmounted(() => {
    userStore.$dispose();
});
</script>
