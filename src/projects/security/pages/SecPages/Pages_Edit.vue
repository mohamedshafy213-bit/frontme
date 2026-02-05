<template>
    <Dialog 
      :visible="isVisible" 
      modal 
      :style="{ width: '38vw' }" 
      @update:visible="emitClose"
      dir="rtl"
    >
      <template #header>
        <div class="w-full font-bold text-2xl flex items-center justify-center gap-2">
            <svg width="31" height="31" viewBox="0 0 31 31" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M26.6359 7.87949L22.0927 5.02667L14.6959 16.8073L19.2362 19.6573L26.6359 7.87949ZM14.003 20.4298L13.9027 23.1064L16.2718 21.8529L18.4749 20.6904L14.094 17.9379L14.003 20.4298ZM27.848 3.54542L25.4734 2.05199C25.1862 1.8718 24.8392 1.81305 24.5086 1.88864C24.1781 1.96424 23.8912 2.16799 23.7109 2.45511L22.7734 3.94386L27.3137 6.79574L28.2512 5.30886C28.6262 4.70886 28.448 3.91855 27.848 3.54355V3.54542ZM24.1309 25.8767C24.1309 26.1345 23.9199 26.3454 23.6621 26.3454H5.84961C5.72529 26.3454 5.60606 26.296 5.51815 26.2081C5.43025 26.1202 5.38086 26.001 5.38086 25.8767V8.06417C5.38086 7.93985 5.43025 7.82063 5.51815 7.73272C5.60606 7.64481 5.72529 7.59542 5.84961 7.59542H18.2659L20.0321 4.78292H5.84961C4.04023 4.78292 2.56836 6.2548 2.56836 8.06417V25.8767C2.56836 27.686 4.04023 29.1579 5.84961 29.1579H23.6621C25.4715 29.1579 26.9434 27.686 26.9434 25.8767V10.9114L24.1309 15.3889V25.8795V25.8767Z" fill="white"/>
            </svg>
          {{ $t('sec.common.edit') }} 
          <span class="text01"> {{ editdata.pageName }} </span>
        </div>
      </template>
      <!-- <pre>{{ parentOptions }}</pre> -->
      <div class="pt-8">
        <div class="mb-4 flex justify-between">
        <label style="width: 25%;" class=" mb-1 font-bold flex justify-start items-center ">{{ $t('sec.pages.pageName') }}</label>
        <InputText style="width: 90%;" v-model="editdata.pageName" class="w-3/4 p-2 border rounded-lg input " />
        </div>
        <div class="mb-4 flex justify-between">
          <label style="width: 25%;" class=" mb-1 font-bold flex justify-start items-center ">{{ $t('sec.pages.parentPage') }}</label>
          <Dropdown v-model="editdata.parentId" :options="parentOptions" style="width: 90%;" optionValue="id" optionLabel="pageName" class="w-3/4 border rounded-lg input"></Dropdown>
        </div>
        <div class="mb-4 flex justify-between">
          <label style="width: 25%;" class=" mb-1 font-bold flex justify-start items-center ">{{ $t('sec.modules.application') }} :</label>
          <Dropdown v-model="editdata.moduleCode" :options="moduleStore.modulesData" optionLabel="moduleName" optionValue="id" style="width: 90%;" class="w-3/4 border rounded-lg input"></Dropdown>
        </div>
        <div class="mb-4 flex justify-between">
        <label style="width: 25%;" class=" mb-1 font-bold flex justify-start items-center "> {{ $t('sec.common.url') }} :</label>
        <InputText style="width: 90%;" v-model="editdata.pageUrl" class="w-3/4 p-2 border rounded-lg input " />
        </div>
        <div class="mb-4 flex justify-between">
        <label style="width: 25%;" class=" mb-1 font-bold flex justify-start items-center "> {{ $t('sec.common.order') }} :</label>
        <InputNumber style="width: 90%;" v-model="editdata.pageOrder" class="w-3/4 p-2 border rounded-lg input " />
        </div>
        <div class="flex justify-center items-center gap-8 pt-5">
          <Button class="h-12 w-32 rounded-xl gap-2 text-xl font-bold" @click="editPage(editdata)" >
            {{ $t('sec.common.save') }}
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8.67188 24.8438V18.5156C8.67188 17.739 9.30147 17.1094 10.0781 17.1094H19.9219C20.6985 17.1094 21.3281 17.739 21.3281 18.5156V25.5469M21.3281 5.15625V7.96875C21.3281 8.7454 20.6985 9.375 19.9219 9.375L10.0781 9.375C9.30147 9.375 8.67187 8.7454 8.67188 7.96875L8.67188 3.75M25.5439 8.66891L21.3311 4.45609C20.879 4.00399 20.2658 3.75 19.6265 3.75H6.16071C4.8293 3.75 3.75 4.8293 3.75 6.16071V23.8393C3.75 25.1707 4.8293 26.25 6.16071 26.25H23.8393C25.1707 26.25 26.25 25.1707 26.25 23.8393V10.3735C26.25 9.73418 25.996 9.12101 25.5439 8.66891Z" stroke="white" stroke-width="2" stroke-linecap="round"/>
            </svg>
            </Button>
          <Button :label="$t('sec.common.cancel')" class="h-12 w-32 rounded-xl cancel text-xl font-bold" @click="emitClose" />
        </div>
      </div>
    </Dialog>
  </template>
  
  
  <script setup>
import { UsePagesStore } from "@/projects/security/stores/PagesStore";
import { UseModulesStore } from "@/projects/security/stores/ModulesStore";
const moduleStore = UseModulesStore();
const pagesStore = UsePagesStore();
const selectedParent = ref()

  const props = defineProps({
    visible : Boolean,
    editdata : Object
  });
  const emit = defineEmits(["update:visible"]);

  const parentOptions = computed (() => {
    debugger
    return pagesStore.SecPages.filter(x=> x.id !== props.editdata.id);
})
  
  // Create a computed property to manage visibility
  const isVisible = computed({
    get: () => props.visible,
    set: (value) => emit("update:visible", value),
  });
  
  
  const emitClose = () => {
    isVisible.value = false;
  };

  const editPage = async (newData) => {
  debugger
  newData.moduleName = moduleStore.modulesData.find(x => x.id === newData.moduleCode).moduleName
  newData.parentName = pagesStore.SecPages.find(x => x.id === newData.parentId)?.parentName
  await pagesStore.editPage(newData);
  isVisible.value = false;
};

  onMounted(() => {
    debugger
    moduleStore.getModules();
});
  </script>
  
  <style scoped>
  .input{
    background-color: #F2F2F2;
  }
  .cancel{
    background-color:#B8B8B8;
    border: white;
    color: black;
  }
  .cancel:hover{
    background-color: gray;
  }
  .text01{
    color: #EEB715;
  }
  </style>
  