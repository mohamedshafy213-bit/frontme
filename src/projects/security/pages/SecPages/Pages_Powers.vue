<template>
    <Dialog 
      :visible="isVisible" 
      modal 
      :style="{ width: '45vw' }" 
      @update:visible="emitClose"
      dir="rtl"
    >
      <template #header>
        <div class="w-full font-bold text-2xl flex items-center justify-center gap-2">
            <svg width="24" height="25" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fill-rule="evenodd" clip-rule="evenodd" d="M15 14.4328V11.2996C15 11.1988 14.9952 11.0988 14.9856 10.9996C15.9523 10.3583 16.6868 9.42284 17.0803 8.3316C17.4739 7.24036 17.5056 6.05139 17.1707 4.94074C16.8358 3.83009 16.1522 2.8568 15.221 2.16499C14.2898 1.47317 13.1606 1.09961 12.0006 1.09961C10.8405 1.09961 9.71135 1.47317 8.78017 2.16499C7.849 2.8568 7.16537 3.83009 6.83049 4.94074C6.49561 6.05139 6.52729 7.24036 6.92084 8.3316C7.31439 9.42284 8.04889 10.3583 9.01559 10.9996C9.00621 11.0993 9.00101 11.1994 8.99999 11.2996V20.8996C8.99999 21.6952 9.31606 22.4583 9.87867 23.0209C10.4413 23.5835 11.2043 23.8996 12 23.8996C12.7956 23.8996 13.5587 23.5835 14.1213 23.0209C14.6839 22.4583 15 21.6952 15 20.8996C15 20.811 14.9804 20.7236 14.9427 20.6435C14.9049 20.5634 14.8499 20.4927 14.7816 20.4364L13.8384 19.6612L14.6976 19.1692C14.7894 19.1167 14.8658 19.0409 14.9189 18.9495C14.972 18.858 15 18.7541 15 18.6484V17.7184C15 17.5596 14.9369 17.4072 14.8248 17.2948L13.6272 16.0936L14.8308 14.8504C14.9393 14.7385 15 14.5887 15 14.4328ZM13.7436 10.8496C13.7812 10.9952 13.8 11.1452 13.8 11.2996V14.1904L12.3552 15.682C12.2457 15.795 12.185 15.9465 12.1861 16.1038C12.1872 16.2612 12.2501 16.4118 12.3612 16.5232L13.8 17.9668V18.3004L12.4884 19.0516C12.404 19.0998 12.3327 19.1677 12.2804 19.2496C12.2281 19.3314 12.1964 19.4248 12.1882 19.5215C12.1799 19.6183 12.1953 19.7157 12.2329 19.8052C12.2706 19.8947 12.3294 19.9738 12.4044 20.0356L13.7808 21.1672C13.7145 21.6174 13.4801 22.0259 13.1248 22.3103C12.7695 22.5947 12.3197 22.7339 11.8658 22.7C11.412 22.6661 10.9878 22.4615 10.6788 22.1275C10.3697 21.7934 10.1986 21.3547 10.2 20.8996V11.2996C10.2 11.1452 10.2188 10.9952 10.2564 10.8496C10.2895 10.7209 10.279 10.5848 10.2264 10.4628C10.1738 10.3407 10.0822 10.2396 9.96599 10.1752C9.1514 9.72429 8.50972 9.0155 8.14181 8.16022C7.7739 7.30494 7.7006 6.35165 7.93345 5.45018C8.1663 4.54872 8.69209 3.75017 9.42818 3.18005C10.1643 2.60993 11.0689 2.30056 12 2.30056C12.931 2.30056 13.8357 2.60993 14.5718 3.18005C15.3079 3.75017 15.8337 4.54872 16.0665 5.45018C16.2994 6.35165 16.2261 7.30494 15.8582 8.16022C15.4903 9.0155 14.8486 9.72429 14.034 10.1752C13.9177 10.2396 13.8261 10.3407 13.7736 10.4628C13.721 10.5848 13.7105 10.7209 13.7436 10.8496Z" fill="white"/>
            <path fill-rule="evenodd" clip-rule="evenodd" d="M12 7.1C12.4773 7.1 12.9352 6.91036 13.2727 6.57279C13.6103 6.23523 13.8 5.77739 13.8 5.3C13.8 4.82261 13.6103 4.36477 13.2727 4.02721C12.9352 3.68964 12.4773 3.5 12 3.5C11.5226 3.5 11.0647 3.68964 10.7272 4.02721C10.3896 4.36477 10.2 4.82261 10.2 5.3C10.2 5.77739 10.3896 6.23523 10.7272 6.57279C11.0647 6.91036 11.5226 7.1 12 7.1ZM12 4.7C12.1591 4.7 12.3117 4.76321 12.4242 4.87574C12.5367 4.98826 12.6 5.14087 12.6 5.3C12.6 5.45913 12.5367 5.61174 12.4242 5.72426C12.3117 5.83679 12.1591 5.9 12 5.9C11.8408 5.9 11.6882 5.83679 11.5757 5.72426C11.4632 5.61174 11.4 5.45913 11.4 5.3C11.4 5.14087 11.4632 4.98826 11.5757 4.87574C11.6882 4.76321 11.8408 4.7 12 4.7Z" fill="white"/>
            </svg>
            {{ $t('sec.permissions.addPermissionTo') }}
          <span class="text01"> {{ powerdata.pageName }} </span>
          {{ $t('sec.common.forModule') }}
          <span class="text02"> {{ powerdata.moduleName }} </span>
        </div>
        <!-- <pre>{{ pagesStore.secPage }}</pre> -->
        <!-- <pre>{{ powerdata }}</pre> -->
      </template>
      <div class="flex flex-col">
        <DataTable :value="powerdata.controls" class="w-full mt-3">
          <Column header="#" style="width: 5%">
            <template #body="{ data, index }">
              <span>{{ index + 1 }}</span>
            </template>
          </Column>
            <Column field="controlDescription" :header="$t('sec.permissions.permissionName')" class="text-right ">
            </Column>
            <Column class="">
                    <template #body=" {data} ">
                        <div class="flex justify-end items-end flex-row">
                            <button class="border h-10 w-10 flex justify-center items-center rounded-lg button03 hover:bg-red-100 hover:border-red-700 duration-300 " @click="deleteControl(data.id)">
                                <svg width="26" height="27" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M10.1538 3.57143H13.8462C13.8462 3.09783 13.6516 2.64362 13.3054 2.30874C12.9592 1.97385 12.4896 1.78571 12 1.78571C11.5104 1.78571 11.0408 1.97385 10.6946 2.30874C10.3484 2.64362 10.1538 3.09783 10.1538 3.57143ZM8.30769 3.57143C8.30769 2.62423 8.6967 1.71582 9.38914 1.04605C10.0816 0.376274 11.0207 0 12 0C12.9793 0 13.9184 0.376274 14.6109 1.04605C15.3033 1.71582 15.6923 2.62423 15.6923 3.57143H23.0769C23.3217 3.57143 23.5565 3.6655 23.7296 3.83294C23.9027 4.00038 24 4.22749 24 4.46429C24 4.70109 23.9027 4.92819 23.7296 5.09563C23.5565 5.26307 23.3217 5.35714 23.0769 5.35714H22.0357L19.8111 21.1393C19.6602 22.2088 19.1138 23.1892 18.273 23.899C17.4323 24.6089 16.3541 25 15.2382 25H8.76185C7.64588 25 6.56771 24.6089 5.72695 23.899C4.8862 23.1892 4.3398 22.2088 4.18892 21.1393L1.96431 5.35714H0.923077C0.678262 5.35714 0.443473 5.26307 0.270363 5.09563C0.0972524 4.92819 0 4.70109 0 4.46429C0 4.22749 0.0972524 4.00038 0.270363 3.83294C0.443473 3.6655 0.678262 3.57143 0.923077 3.57143H8.30769ZM10.1538 9.82143C10.1538 9.58463 10.0566 9.35753 9.88348 9.19008C9.71037 9.02264 9.47558 8.92857 9.23077 8.92857C8.98595 8.92857 8.75117 9.02264 8.57806 9.19008C8.40495 9.35753 8.30769 9.58463 8.30769 9.82143V18.75C8.30769 18.9868 8.40495 19.2139 8.57806 19.3813C8.75117 19.5488 8.98595 19.6429 9.23077 19.6429C9.47558 19.6429 9.71037 19.5488 9.88348 19.3813C10.0566 19.2139 10.1538 18.9868 10.1538 18.75V9.82143ZM14.7692 8.92857C15.014 8.92857 15.2488 9.02264 15.4219 9.19008C15.5951 9.35753 15.6923 9.58463 15.6923 9.82143V18.75C15.6923 18.9868 15.5951 19.2139 15.4219 19.3813C15.2488 19.5488 15.014 19.6429 14.7692 19.6429C14.5244 19.6429 14.2896 19.5488 14.1165 19.3813C13.9434 19.2139 13.8462 18.9868 13.8462 18.75V9.82143C13.8462 9.58463 13.9434 9.35753 14.1165 9.19008C14.2896 9.02264 14.5244 8.92857 14.7692 8.92857ZM6.01846 20.8982C6.10906 21.5398 6.43688 22.1279 6.94125 22.5537C7.44562 22.9795 8.09238 23.2142 8.76185 23.2143H15.2382C15.9079 23.2146 16.5551 22.9802 17.0599 22.5543C17.5647 22.1285 17.8927 21.5401 17.9834 20.8982L20.1729 5.35714H3.82708L6.01846 20.8982Z" fill="#DB2929"/>
                                </svg>
                            </button>
                        </div>
                    </template>
            </Column>
        </DataTable>
        <div class="flex pt-10 gap-5">
            <div style="width:40%" class="flex gap-2">
            <label style="width: 40%;" class=" mb-1 font-bold flex justify-start items-center ">{{ $t('sec.permissions.permissionCode') }}</label>
            <InputText style="width: 60%;" v-model="control.controlCode" class="w-3/4 p-2 border rounded-lg input " />
            </div>
            <div style="width:40%" class="flex gap-2">
            <label style="width: 40%;" class=" mb-1 font-bold flex justify-start items-center ">{{ $t('sec.permissions.permissionNameLabel') }}</label>
            <InputText style="width: 80%;" v-model="control.controlName" class="w-3/4 p-2 border rounded-lg input " />
            </div>
            <div style="width:20%" class="flex justify-end">
                <Button class="h-12 w-20 rounded-xl gap-2 text-xl font-bold" @click="addControl" >
                <svg width="30" height="30" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 5.33301C16.3536 5.33301 16.6928 5.47348 16.9428 5.72353C17.1929 5.97358 17.3333 6.31272 17.3333 6.66634V14.6663H25.3333C25.687 14.6663 26.0261 14.8068 26.2762 15.0569C26.5262 15.3069 26.6667 15.6461 26.6667 15.9997C26.6667 16.3533 26.5262 16.6924 26.2762 16.9425C26.0261 17.1925 25.687 17.333 25.3333 17.333H17.3333V25.333C17.3333 25.6866 17.1929 26.0258 16.9428 26.2758C16.6928 26.5259 16.3536 26.6663 16 26.6663C15.6464 26.6663 15.3073 26.5259 15.0572 26.2758C14.8072 26.0258 14.6667 25.6866 14.6667 25.333V17.333H6.66668C6.31305 17.333 5.97392 17.1925 5.72387 16.9425C5.47382 16.6924 5.33334 16.3533 5.33334 15.9997C5.33334 15.6461 5.47382 15.3069 5.72387 15.0569C5.97392 14.8068 6.31305 14.6663 6.66668 14.6663H14.6667V6.66634C14.6667 6.31272 14.8072 5.97358 15.0572 5.72353C15.3073 5.47348 15.6464 5.33301 16 5.33301Z" fill="white"/>
                </svg>
                </Button>
            </div>
        </div>
      </div>
    </Dialog>
  </template>
  
  
  <script setup>
import { UsePagesStore } from "@/projects/security/stores/PagesStore";
const pagesStore = UsePagesStore();



  const props = defineProps({
    visible : Boolean,
    powerdata : Object
  });

  const controls = ref();

  const emit = defineEmits(["update:visible"]);
  
  // Create a computed property to manage visibility
  const isVisible = computed({
    get: () => props.visible,
    set: (value) => emit("update:visible", value),
  });
  const control = ref({
    pageId:0,
    controlName: "",
    controlCode: "",
  });
  
  const emitClose = () => {
    isVisible.value = false;
  };

  const addControl = async () => {
    debugger
    control.value.pageId = props.powerdata.id;
    const response =await pagesStore.addControl(control.value)
    const newcontrol = {
      controlCode :control.value.controlCode,
      controlDescription :control.value.controlName,
      id : response
    }
    props.powerdata.controls.push(newcontrol)
    control.value = {
    pageId:0,
    controlName: "",
    controlCode: "",
  };

  }

  const deleteControl = async (id) =>{
    await pagesStore.deleteControl(id);
    props.powerdata.controls = props.powerdata.controls.filter(control => control.id !== id);
  }

  onMounted (() =>{
    controls.value = pagesStore.secPage.controls
})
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
    color: black;
  }
  .text02{
    color: #EEB715;
  }
  .button03 {
    border: 1px solid #DB2929; 
}
  </style>
  