<template>
    <div>
        <Dialog style="min-width:30vw;" modal v-model:visible="displayAddEditDialog">
            <template #header>
                <!-- <img v-if="props.editFlag == false" class="ms-3 text-2xl font-[700]"
                    src="@/assets/icons/Vector.svg"></img> -->
                <!-- <img v-else class="ms-3 text-2xl font-[700]" src="@/assets/icons/editSvg.svg"></img> -->
                <span class="text-2xl font-[700]">{{ props.editFlag ? $t('sec.groups.editGroup') : $t('sec.groups.addGroup') }}
                    <span class="text-[#EEB715]" v-if="props.selectedGroup != null"> {{ props.selectedGroup.groupName
                        }}</span>
                </span>
            </template>
                <div class="flex flex-col items-center justify-start gap-3 pt-6 ">
                <div class="grid grid-cols-4 gap-4 p-2 w-full" style="direction: rtl;">

                    <label for="name" class="text-lg font-bold col-span-1">{{ $t('sec.groups.groupName') }} </label>
                    <inputText class="bg-surface-100 col-span-2 " id="name" v-model="currentGroup.groupName" />


                    <label for="module1" class="text-lg font-bold col-span-1 col-start-1">{{ $t('sec.modules.modules') }} </label>
                    <div class="grid grid-cols-2 gap-4 col-span-3">
                        <div class="col-1 flex flex-row items-center gap-2" v-for="(mod, key) in modules" :key="key">
                            <Checkbox v-model="mod.checked" binary />
                            <label :for="'module' + key" class="text-xl"> {{ mod.moduleName }} </label>
                        </div>
                    </div>
                </div>
                <div class="flex flex-row items-center justify-center gap-10 w-full">
                    <Button v-if="props.editFlag == false" class="w-40 h-10" @click="addGroup()">{{ $t('sec.common.add') }}</Button>
                    <Button v-else class="w-40 h-10" @click="editeGroup()">{{ $t('sec.common.edit') }}</Button>
                    <Button @click="displayAddEditDialog = false" class="w-40 h-10 focus:outline-none focus:outline-offset-0 focus:!ring-[#b8b8b826] 
                        hover:!bg-[#B8B8B8] !border-[#B8B8B8] !bg-[#B8B8B8] !text-black">{{ $t('sec.common.cancel') }}</Button>
                </div>
            </div>
        </Dialog>
    </div>
</template>
<script setup>
import { UseGroupsStore } from "@/projects/security/stores/GroupsStore";
const groupsStore = UseGroupsStore();
const displayAddEditDialog = defineModel();
const currentGroup = ref({ id: "", groupName: "", modules: [] });
const modules = ref([]);
const props = defineProps({
    selectedGroup: Object,
    editFlag: Boolean,
});
onMounted(() => {
    modules.value = [];
    for (let i = 0; i < groupsStore.getModulesForLookups.length; i++) {
        modules.value.push({
            id: groupsStore.getModulesForLookups[i].id,
            moduleName: groupsStore.getModulesForLookups[i].moduleName,
            checked: false
        });
    }

    if (props.editFlag) {
        currentGroup.value = props.selectedGroup;
        groupsStore.AvailableModulesWithGroup(props.selectedGroup.groupId).then((res) => {
            for (let i = 0; i < modules.value.length; i++) {
                for (let j = 0; j < res.length; j++) {
                    if (modules.value[i].id == res[j].moduleId && res[j].isAssigned == true) {
                        modules.value[i].checked = true;
                    }
                }
            }
        });

    } else {
        for (let i = 0; i < groupsStore.getModulesForLookups.length; i++) {
            currentGroup.value.modules.push({ [groupsStore.getModulesForLookups[i]]: false });
        }
    }

});
const addGroup = async () => {
    let modulesIds = [];
    for (let i = 0; i < modules.value.length; i++) {
        if (modules.value[i].checked) {
            modulesIds.push(modules.value[i].id);
        }
    }
    await groupsStore.addGroup({ groupName: currentGroup.value.groupName, moduleIds: modulesIds });
    displayAddEditDialog.value = false;

};
const editeGroup = async () => {
    let modulesIds = [];
    for (let i = 0; i < modules.value.length; i++) {
        if (modules.value[i].checked) {
            modulesIds.push(modules.value[i].id);
        }
    }
    await groupsStore.updateGroup({ id: currentGroup.value.groupId, groupName: currentGroup.value.groupName, moduleIds: modulesIds });
    displayAddEditDialog.value = false;
};
</script>