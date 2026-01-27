<template>
    <div>
        <Dialog style="min-width:30vw;" modal v-model:visible="displayAddEditDialog">
            <template #header>

                <span class="text-2xl font-[700]">{{ props.editFlag ? $t('sec.users.editUser') : $t('sec.users.addUser') }}
                    <span class="text-[#EEB715]" v-if="props.selectedGroup != null"> {{ props.selectedGroup.groupName
                        }}</span>
                </span>
            </template>
                <div class="flex flex-col items-center justify-start gap-3 pt-6 ">
                <div class="grid grid-cols-3 gap-4 p-2 w-full" style="direction: rtl;">
                    <label v-if="!editFlag" for="name" class="text-lg font-bold col-span-1">{{ $t('sec.employees.employeeName') }} </label>
                    <Dropdown v-if="!editFlag" class="bg-surface-100 col-span-2 " v-model="currentUser.empSerial" :options="groupManageStore.allEmployees" optionLabel="employeeName" optionValue="id"
                    :virtualScrollerOptions="{ itemSize: 38 }" :placeholder="$t('sec.employees.selectEmployee')" filter  />
                    <label for="name" class="text-lg font-bold col-span-1">{{ $t('sec.users.username') }} </label>
                    <inputText class="bg-surface-100 col-span-2 " id="name" v-model="currentUser.userName" />
                    <label v-if="!editFlag" for="name" class="text-lg font-bold col-span-1"> {{ $t('sec.users.password') }} </label>
                    <inputText v-if="!editFlag" class="bg-surface-100 col-span-2 " id="name" v-model="currentUser.userPassword" />
                    <label for="name" class="text-lg font-bold col-span-1"> {{ $t('sec.users.signature') }} </label>
                    <inputText class="bg-surface-100 col-span-2 " id="name" v-model="currentUser.sign" />
                    <label for="name" class="text-lg font-bold col-span-1"> {{ $t('sec.common.active') }}: </label>
                    <Checkbox class="border border-blue-800 rounded-lg " id="name" v-model="currentUser.userActivation" binary="true" />
                </div>
                <div class="flex flex-row items-center justify-center gap-10 w-full">
                    <Button v-if="props.editFlag == false" class="w-40 h-10" @click="addUser()">{{ $t('sec.common.add') }}</Button>
                    <Button v-else class="w-40 h-10" @click="editUser()">{{ $t('sec.common.edit') }}</Button>
                    <Button @click="displayAddEditDialog = false" class="w-40 h-10 focus:outline-none focus:outline-offset-0 focus:!ring-[#b8b8b826] 
                        hover:!bg-[#B8B8B8] !border-[#B8B8B8] !bg-[#B8B8B8] !text-black">{{ $t('sec.common.cancel') }}</Button>
                </div>
            </div>
        </Dialog>
    </div>
</template>
<script setup>
import { sha256 } from 'js-sha256';
import { UseUsersStore } from "@/projects/security/stores/UsersStore";
import { UseGroupsManageStore } from "@/projects/security/stores/GroupsManageStore";
const userStore = UseUsersStore();
const groupManageStore = UseGroupsManageStore();
const displayAddEditDialog = defineModel();
const currentUser = ref({ id: "", userName: "", userPassword: "", empSerial:0, userActivation:0 , sign: "" });
const props = defineProps({
    selectedGroup: Object,
    editFlag: Boolean,
});
onMounted(() => {
    if (props.editFlag) {
        currentUser.value = props.selectedGroup;
        if (currentUser.value.userActivation == 1) {
            currentUser.value.userActivation = true;
        } else {
            currentUser.value.userActivation = false;
        }
    } else {
        currentUser.value = { userName: "", userPassword: "",empSerial:null , userActivation:null , sign: "" };
    }

});
const addUser = async () => {
    
    currentUser.value.userPassword = sha256(currentUser.value.userPassword);
    let data = {
        userName: currentUser.value.userName,
        userPassword: currentUser.value.userPassword,
        empSerial: currentUser.value.empSerial,
        userActivation: currentUser.value.userActivation ? 1 : 0,
        sign: currentUser.value.sign
    };
    await userStore.addUser(data);
    displayAddEditDialog.value = false;

};
const editUser = async () => {
    let data = {
        id: currentUser.value.id,
        userName: currentUser.value.userName,
        userActivation: currentUser.value.userActivation ? 1 : 0,
        sign: currentUser.value.sign
    };
    await userStore.editUser(data);
    displayAddEditDialog.value = false;
};
</script>