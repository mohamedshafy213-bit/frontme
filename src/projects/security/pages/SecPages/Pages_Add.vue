  <template>
    <Dialog :visible="isVisible" modal :style="{ width: '38vw' }" @update:visible="emitClose" dir="rtl">
      <template #header>
        <div class="w-full font-bold text-2xl flex items-center justify-center gap-2">
          <svg width="30" height="31" viewBox="0 0 30 31" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M5 5.8125C5 5.06658 5.29632 4.35121 5.82376 3.82376C6.35121 3.29632 7.06658 3 7.8125 3H22.1875C22.5568 3 22.9226 3.07275 23.2638 3.21409C23.605 3.35543 23.9151 3.5626 24.1762 3.82376C24.4374 4.08493 24.6446 4.39497 24.7859 4.7362C24.9273 5.07743 25 5.44316 25 5.8125V14.8725C24.3984 14.6221 23.7689 14.445 23.125 14.345V5.8125C23.125 5.56386 23.0262 5.3254 22.8504 5.14959C22.6746 4.97377 22.4361 4.875 22.1875 4.875H7.8125C7.56386 4.875 7.3254 4.97377 7.14959 5.14959C6.97377 5.3254 6.875 5.56386 6.875 5.8125V25.1875C6.875 25.705 7.295 26.125 7.8125 26.125H14.665C15.0226 26.811 15.4764 27.4423 16.0125 28H7.8125C7.06658 28 6.35121 27.7037 5.82376 27.1762C5.29632 26.6488 5 25.9334 5 25.1875V5.8125ZM20.3125 14.25C20.4517 14.2508 20.5813 14.2788 20.7013 14.3338C19.2219 14.548 17.8308 15.168 16.6825 16.125H9.6875C9.43886 16.125 9.2004 16.0262 9.02459 15.8504C8.84877 15.6746 8.75 15.4361 8.75 15.1875C8.75 14.9389 8.84877 14.7004 9.02459 14.5246C9.2004 14.3488 9.43886 14.25 9.6875 14.25H20.3125ZM9.6875 8.625C9.43886 8.625 9.2004 8.72377 9.02459 8.89959C8.84877 9.0754 8.75 9.31386 8.75 9.5625C8.75 9.81114 8.84877 10.0496 9.02459 10.2254C9.2004 10.4012 9.43886 10.5 9.6875 10.5H20.3125C20.5611 10.5 20.7996 10.4012 20.9754 10.2254C21.1512 10.0496 21.25 9.81114 21.25 9.5625C21.25 9.31386 21.1512 9.0754 20.9754 8.89959C20.7996 8.72377 20.5611 8.625 20.3125 8.625H9.6875ZM28.75 22.375C28.75 20.5516 28.0257 18.803 26.7364 17.5136C25.447 16.2243 23.6984 15.5 21.875 15.5C20.0516 15.5 18.303 16.2243 17.0136 17.5136C15.7243 18.803 15 20.5516 15 22.375C15 24.1984 15.7243 25.947 17.0136 27.2364C18.303 28.5257 20.0516 29.25 21.875 29.25C23.6984 29.25 25.447 28.5257 26.7364 27.2364C28.0257 25.947 28.75 24.1984 28.75 22.375ZM22.5 23L22.5012 26.1287C22.5012 26.2945 22.4354 26.4535 22.3182 26.5707C22.201 26.6879 22.042 26.7537 21.8762 26.7537C21.7105 26.7537 21.5515 26.6879 21.4343 26.5707C21.3171 26.4535 21.2512 26.2945 21.2512 26.1287V23H18.12C17.9542 23 17.7953 22.9342 17.6781 22.8169C17.5608 22.6997 17.495 22.5408 17.495 22.375C17.495 22.2092 17.5608 22.0503 17.6781 21.9331C17.7953 21.8158 17.9542 21.75 18.12 21.75H21.25V18.625C21.25 18.4592 21.3158 18.3003 21.4331 18.1831C21.5503 18.0658 21.7092 18 21.875 18C22.0408 18 22.1997 18.0658 22.3169 18.1831C22.4342 18.3003 22.5 18.4592 22.5 18.625V21.75H25.6213C25.787 21.75 25.946 21.8158 26.0632 21.9331C26.1804 22.0503 26.2463 22.2092 26.2463 22.375C26.2463 22.5408 26.1804 22.6997 26.0632 22.8169C25.946 22.9342 25.787 23 25.6213 23H22.5Z"
              fill="white" />
          </svg>
          {{ $t('sec.pages.addPage') }}
        </div>
      </template>

      <div class="pt-8">
              <!-- Page Name Input -->
      <div class="mb-4 flex justify-between">
        <label style="width: 25%;" class="mb-1 font-bold flex justify-start items-center">{{ $t('sec.pages.pageName') }}</label>
        <div class="w-3/4">
          <InputText v-model="AddedPage.pageName" class="p-2 border rounded-lg input w-full" />
          <small class="text-red-500" v-if="errors?.pageName">{{ errors?.pageName }}</small>
        </div>
      </div>

      <!-- Parent Page Dropdown -->
      <div class="mb-4 flex justify-between">
        <label style="width: 25%;" class="mb-1 font-bold flex justify-start items-center">{{ $t('sec.pages.parentPage') }}</label>
        <div class="w-3/4">
          <Dropdown v-model="AddedPage.parentId" :options="parentOptions" optionValue="id" optionLabel="pageName" class="border rounded-lg input w-full"></Dropdown>
          <small class="text-red-500" v-if="errors?.parentId">{{ errors?.parentId }}</small>
        </div>
      </div>

      <!-- Application Dropdown -->
      <div class="mb-4 flex justify-between">
        <label style="width: 25%;" class="mb-1 font-bold flex justify-start items-center">{{ $t('sec.modules.application') }} :</label>
        <div class="w-3/4">
          <Dropdown v-model="AddedPage.moduleCode" :options="moduleStore.modulesData" optionLabel="moduleName" optionValue="id" class="border rounded-lg input w-full"></Dropdown>
          <small class="text-red-500" v-if="errors?.moduleCode">{{ errors?.moduleCode }}</small>
        </div>
      </div>

      <!-- URL Input -->
      <div class="mb-4 flex justify-between">
        <label style="width: 25%;" class="mb-1 font-bold flex justify-start items-center">{{ $t('sec.common.url') }} :</label>
        <div class="w-3/4">
          <InputText v-model="AddedPage.pageUrl" class="p-2 border rounded-lg input w-full" />
          <small class="text-red-500" v-if="errors?.pageUrl">{{ errors?.pageUrl }}</small>
        </div>
      </div>
      <div class="mb-4 flex justify-between">
        <label style="width: 25%;" class="mb-1 font-bold flex justify-start items-center">{{ $t('sec.common.order') }} :</label>
        <div class="w-3/4">
          <InputNumber v-model="AddedPage.pageOrder" class="p-2 border rounded-lg input w-full" />
          <small class="text-red-500" v-if="errors?.pageOrder">{{ errors?.pageOrder }}</small>
        </div>
      </div>
        <div class="flex justify-center items-center gap-5 pt-5">
          <Button class="h-12 w-32 rounded-xl gap-2 text-xl font-bold" @click="addNewPage(AddedPage)">
            {{ $t('sec.common.add') }}
            <svg width="30" height="30" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M16 5.33301C16.3536 5.33301 16.6928 5.47348 16.9428 5.72353C17.1929 5.97358 17.3333 6.31272 17.3333 6.66634V14.6663H25.3333C25.687 14.6663 26.0261 14.8068 26.2762 15.0569C26.5262 15.3069 26.6667 15.6461 26.6667 15.9997C26.6667 16.3533 26.5262 16.6924 26.2762 16.9425C26.0261 17.1925 25.687 17.333 25.3333 17.333H17.3333V25.333C17.3333 25.6866 17.1929 26.0258 16.9428 26.2758C16.6928 26.5259 16.3536 26.6663 16 26.6663C15.6464 26.6663 15.3073 26.5259 15.0572 26.2758C14.8072 26.0258 14.6667 25.6866 14.6667 25.333V17.333H6.66668C6.31305 17.333 5.97392 17.1925 5.72387 16.9425C5.47382 16.6924 5.33334 16.3533 5.33334 15.9997C5.33334 15.6461 5.47382 15.3069 5.72387 15.0569C5.97392 14.8068 6.31305 14.6663 6.66668 14.6663H14.6667V6.66634C14.6667 6.31272 14.8072 5.97358 15.0572 5.72353C15.3073 5.47348 15.6464 5.33301 16 5.33301Z"
                fill="white" />
            </svg>
          </Button>
          <Button :label="$t('sec.common.cancel')" class="h-12 w-32 rounded-xl cancel text-xl font-bold" @click="emitClose" />
        </div>
      </div>
    </Dialog>
  </template>


  <script setup>
  import { useI18n } from 'vue-i18n';
  import { UsePagesStore } from "@/projects/security/stores/PagesStore";
  import { UseModulesStore } from "@/projects/security/stores/ModulesStore";
  const { t } = useI18n();
  const pagesStore = UsePagesStore();
  const moduleStore = UseModulesStore();




  const props = defineProps(["visible"]);
  const emit = defineEmits(["update:visible"]);

  // Create a computed property to manage visibility
  const isVisible = computed({
    get: () => props.visible,
    set: (value) => emit("update:visible", value),
  }); 

  const AddedPage = ref({
    pageName: "",
    parentId: null,
    pageOrder: null,
    icon: "pi pi-users",
    moduleCode: 0,
    serviceCode: null,
    groupIds: [],
    moduleName:"",
    parentName:null,
    pageUrl:""
  });

  // Validation Errors
const errors = ref({});

  const parentOptions = computed (() => {
      return pagesStore.SecPages;
  })

  const emitClose = () => {
    isVisible.value = false;
  };

  // Form Validation Function
const validateForm = () => {
  errors.value = {}; // Reset errors

  if (!AddedPage.value.pageName) {
    errors.value.pageName = t('sec.pages.pageNameRequired');
  }


  if (!AddedPage.value.moduleCode) {
    errors.value.moduleCode = t('sec.pages.applicationRequired');
  }

  if (!AddedPage.value.pageUrl) {
    errors.value.pageOrder = t('sec.pages.pageUrlRequired');}
  // } else if (!/^https?:\/\/[^\s$.?#].[^\s]*$/.test(AddedPage.value.pageUrl)) {
  //   errors.value.pageUrl = "يجب إدخال رابط صالح";
  // }

  return Object.keys(errors.value).length === 0; // Return true if no errors
};

  const addNewPage = async (newData) => {
    if (!validateForm()) return; // Stop if validation fails

    // if (pagesStore.SecPages.length === 0) {
    //   newData.pageOrder = 1
    // } else {
    //   newData.pageOrder = pagesStore.SecPages.sort((a, b) => b.id - a.id)[0].pageOrder + 1
    // }
    newData.moduleName = moduleStore.modulesData.find(x => x.id === newData.moduleCode).moduleName
    newData.parentName = pagesStore.SecPages.find(x => x.id === newData.parentId)?.parentName || null
    await pagesStore.addPage(newData);
    AddedPage.value = { 
        pageName: "",
        parentId: null,
        pageOrder: 0,
        icon: "pi pi-users",
        moduleCode: 0,
        serviceCode: null,
        groupIds: [],
        moduleName:"",
        parentName:null,
        pageUrl:""};

    isVisible.value = false;
  };

  onMounted(() => {
    moduleStore.getModules();
    pagesStore.getPages()
  });

  </script>

  <style scoped>
  .input {
    background-color: #F2F2F2;
  }

  .cancel {
    background-color: #B8B8B8;
    border: white;
    color: black;
  }

  .cancel:hover {
    background-color: gray;
  }
  </style>