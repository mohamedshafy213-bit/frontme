<template>
  <Dialog>
    <template #header> <font-awesome-icon class="px-2" :icon="icons" size="lg" />

      <span class="font-bold">{{ computedHeader }}</span><span class="px-1 font-bold text-[#EEB715]">{{ wordsHeader
        }}</span></template>
    <div v-if="dialogType == 0 || dialogType == 1" class="flex flex-col gap-6 pt-4">
      <div class="flex lg:!flex-row  flex-col-reverse gap-y-3 justify-between items-center w-full gap-3">
        <div class="w-full lg:!w-2/6 flex ">
          <label for="name" class="font-bold text-end w-full">   {{ $t('sec.modules.applicationName') }}   </label>
        </div>
        <div class="w-full flex-col items-center  flex lg:!w-4/5 ">
          <InputText v-model="Module_N" background-color: #F2F2F2; id="name" :placeholder="namePlaceholder" class="w-full text-right bg-gray-200" />
            <small id="password-help" class="!h-0 pt-1 text-danger-500 w-full text-right text-xs">{{
                    errors.Module_N
                }}</small>

        </div>
        
      </div>

      <!-- Brand Selection -->
      <div dir="ltr" class="flex items-center lg:flex-row flex-col-reverse w-full ">
        <!-- Color Picker Section -->
        <div class="flex lg:flex-row flex-col-reverse w-full lg:!w-3/4 gap-y-3 items-center  ">
          <div class="flex w-full lg:!w-3/6 justify-between pe-2  items-center gap-1 ">
            <!-- Color Preview Box -->
            <!-- <div class="w-20 flex h-10 rounded-md border" :style="{ backgroundColor: editdata?.color }"></div>-->
            <!-- Color Picker Component -->
            <div class="flex lg:flex-row flex-col-reverse w-full lg:w-3/4 gap-y-3 items-center">
              <div class="flex w-full lg:w-3/6 justify-between pe-2 items-center gap-1">
                <!-- Small Color Picker -->
                <input type="color" v-model="selectedColor"
                  class="w-12 h-10 cursor-pointer border border-gray-300 rounded-md" />
                <label for="color" class="font-bold w-full text-end">: {{ $t('sec.common.color') }}</label>
              </div>
            </div>
          </div>


          <Dropdown v-model="selectedIcon" :options="iconOptions" optionLabel="name" 
            style="background-color: #F2F2F2;" class="mt-2 w-full lg:!w-4/6 text-right h-10">

            <!-- Selected Value Display -->
            <template #value="slotProps">
              <span v-if="slotProps.value" class="flex items-center gap-2">
                <i :class="slotProps.value.class"></i>
                {{ slotProps.value.name }}
              </span>
            </template>

            <!-- Dropdown List Display -->
            <template #option="slotProps">
              <span class="flex items-center gap-2">
                <i :class="slotProps.option.class"></i>
                {{ slotProps.option.name }}
              </span>
            </template>

          </Dropdown>
        </div>
        <div class="flex w-full lg:!w-1/4">
          <label for="name" class="font-bold w-full text-end">:{{ $t('sec.common.brand') }}</label>
        </div>


        <!-- Dropdown Section -->

      </div>

      <!-- Buttons -->
      <div class="flex justify-center gap-4 mt-4">
        
        <Button dir="ltr" :label="dialogType === 0 ? $t('sec.common.add') : $t('sec.common.save')" :icon="dialogType === 0 ? 'pi pi-plus' : 'pi pi-save'"
          class="bg-blue-500 text-white px-6 py-2 rounded-md hover:bg-blue-600 duration-300 h-10"
          @click="dialogType == 0 ?submitModuleDataAdd(): submitModuleDataEdit()"></Button>
        <Button :label="$t('sec.common.cancel')" class="!bg-gray-400 text-black px-6 py-2 rounded-md hover:bg-gray-500 duration-300 h-10"
          @click="closeDialog" />
        
      </div>
    </div>
    <div v-if="dialogType == 2" class=" text-center  font-bold text-xl pt-4">
      <DataTable :value="servicesForModules" tableStyle="min-width: 60vw">
        <Column class="text-right font-bold opacity-70" headerStyle="opacity: 100% !important " field="id" header="#"
          style="width: 3%;" />
        <Column class="text-right font-bold opacity-70" headerStyle="opacity: 100% !important " field="serviceName"
          :header="$t('sec.modules.subApplication')" style="width: 90%;" />
        <Column header="">
          <template #body="{ data }">
            <button
              class="border border-red-500 w-10 h-10 flex justify-center items-center rounded-lg hover:bg-red-200 duration-300 bg-white"
              @click="removeService(data.id)">
              <svg width="24" height="25" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M10.1538 3.57143H13.8462C13.8462 3.09783 13.6516 2.64362 13.3054 2.30874C12.9592 1.97385 12.4896 1.78571 12 1.78571C11.5104 1.78571 11.0408 1.97385 10.6946 2.30874C10.3484 2.64362 10.1538 3.09783 10.1538 3.57143ZM8.30769 3.57143C8.30769 2.62423 8.6967 1.71582 9.38914 1.04605C10.0816 0.376274 11.0207 0 12 0C12.9793 0 13.9184 0.376274 14.6109 1.04605C15.3033 1.71582 15.6923 2.62423 15.6923 3.57143H23.0769C23.3217 3.57143 23.5565 3.6655 23.7296 3.83294C23.9027 4.00038 24 4.22749 24 4.46429C24 4.70109 23.9027 4.92819 23.7296 5.09563C23.5565 5.26307 23.3217 5.35714 23.0769 5.35714H22.0357L19.8111 21.1393C19.6602 22.2088 19.1138 23.1892 18.273 23.899C17.4323 24.6089 16.3541 25 15.2382 25H8.76185C7.64588 25 6.56771 24.6089 5.72695 23.899C4.8862 23.1892 4.3398 22.2088 4.18892 21.1393L1.96431 5.35714H0.923077C0.678262 5.35714 0.443473 5.26307 0.270363 5.09563C0.0972524 4.92819 0 4.70109 0 4.46429C0 4.22749 0.0972524 4.00038 0.270363 3.83294C0.443473 3.6655 0.678262 3.57143 0.923077 3.57143H8.30769ZM10.1538 9.82143C10.1538 9.58463 10.0566 9.35753 9.88348 9.19008C9.71037 9.02264 9.47558 8.92857 9.23077 8.92857C8.98595 8.92857 8.75117 9.02264 8.57806 9.19008C8.40495 9.35753 8.30769 9.58463 8.30769 9.82143V18.75C8.30769 18.9868 8.40495 19.2139 8.57806 19.3813C8.75117 19.5488 8.98595 19.6429 9.23077 19.6429C9.47558 19.6429 9.71037 19.5488 9.88348 19.3813C10.0566 19.2139 10.1538 18.9868 10.1538 18.75V9.82143ZM14.7692 8.92857C15.014 8.92857 15.2488 9.02264 15.4219 9.19008C15.5951 9.35753 15.6923 9.58463 15.6923 9.82143V18.75C15.6923 18.9868 15.5951 19.2139 15.4219 19.3813C15.2488 19.5488 15.014 19.6429 14.7692 19.6429C14.5244 19.6429 14.2896 19.5488 14.1165 19.3813C13.9434 19.2139 13.8462 18.9868 13.8462 18.75V9.82143C13.8462 9.58463 13.9434 9.35753 14.1165 9.19008C14.2896 9.02264 14.5244 8.92857 14.7692 8.92857ZM6.01846 20.8982C6.10906 21.5398 6.43688 22.1279 6.94125 22.5537C7.44562 22.9795 8.09238 23.2142 8.76185 23.2143H15.2382C15.9079 23.2146 16.5551 22.9802 17.0599 22.5543C17.5647 22.1285 17.8927 21.5401 17.9834 20.8982L20.1729 5.35714H3.82708L6.01846 20.8982Z"
                  fill="#DB2929" />
              </svg>
            </button>
          </template>
        </Column>
      </DataTable>

    </div>
    <div v-if="dialogType == 2" class=" flex text-center font-bold text-Sm pt-4 justify-between items-center gap-3"
      >
      <p class="style-font text-sm">{{ $t('sec.modules.subApplicationName') }}</p>
      <div class="w-full lg:!w-3/4">
        <InputText background-color: #F2F2F2; :placeholder="computedPlaceholder" v-model="serviceName"
          class="w-full text-right bg-gray-200" />
      </div>
      <div class="">
        <Button icon="pi pi-plus"
          class="bg-blue-500 text-white px-6 py-2 rounded-md hover:bg-blue-600 duration-300 h-12 w-9"
          @click="addService(serviceName)" />
      </div>
    </div>
  </Dialog>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { UseModulesStore } from "@/projects/security/stores/ModulesStore";
const { t } = useI18n();
const dialogType = defineModel();
const props = defineProps({
  addType: {
    type: Int16Array,
    default: 0,
  },
  modules: {
    type: Array,
  },
  editdata:
  {
    type: Object,
    default: null
  },
  dialogWidth: {
    type: String,
    default: '35vw',
  },
  namePlaceholder: {
    type: String,
    default: ' ',
  },
  dropdownPlaceholder: {
    type: String,
    default: '',
  },
});

import * as Yup from "yup";
import { useForm, useField, validate } from "vee-validate";
const schema = Yup.object({
    Module_N: Yup.string().required(t('sec.modules.applicationNameRequired')).min(3, t('sec.modules.applicationNameMinLength')),

});
const { handleSubmit, resetForm, errors } = useForm({
    validationSchema: schema,
});
const { value: Module_N } = useField('Module_N');
const submitModuleDataAdd = handleSubmit((value) => {
    addFromForm(Module_N, selectedIcon, selectedColor) 
    console.log(value);
    return Object.keys(errors.value).length;
});
const submitModuleDataEdit = handleSubmit((value) => {
    editFromForm(Module_N, selectedIcon, selectedColor) 
    console.log(value);
    return Object.keys(errors.value).length;
});

const modulesStore = UseModulesStore();
const servicesForModules = ref([]);
const computedHeader = computed(() => dialogType.value == 0 ? t('sec.modules.addNewApplication') : dialogType.value == 1 ? t('sec.modules.editApplication') : t('sec.modules.addNewSubApplication'));
const wordsHeader = computed(() => dialogType.value == 0 ? "" : dialogType.value == 1 ? props.editdata?.moduleName : props.editdata?.moduleName);
const icons = computed(() => dialogType.value == 0 ?  ['fas', 'plus'] : dialogType.value == 1 ? ['fas', 'pen-to-square'] :  ['fas', 'gear']);


const selectedColor = ref(props.editdata?.color || "#000000");
const selectedIcon = ref(props.editdata?.icon || "pi pi-folder");
const serviceName = ref("");
const iconOptions = ref([
  { name: "Folder", class: "pi pi-folder" },
  { name: "Lock", class: "pi pi-lock" },
  { name: "Check", class: "pi pi-check" },
  { name: "Times", class: "pi pi-times" },
  { name: "User", class: "pi pi-user" },
  { name: "Cog", class: "pi pi-cog" },
  { name: "Home", class: "pi pi-home" },
  { name: "Bell", class: "pi pi-bell" },
  { name: "Shopping Cart", class: "pi pi-shopping-cart" },
  { name: "Search", class: "pi pi-search" },
  { name: "Trash", class: "pi pi-trash" },
  { name: "Edit", class: "pi pi-pencil" },
  { name: "Calendar", class: "pi pi-calendar" },
  { name: "Cloud", class: "pi pi-cloud" },
  { name: "Clock", class: "pi pi-clock" },
  { name: "Download", class: "pi pi-download" },
  { name: "Upload", class: "pi pi-upload" },
  { name: "Database", class: "pi pi-database" },
  { name: "Power Off", class: "pi pi-power-off" },
  { name: "Key", class: "pi pi-key" },
  { name: "Map", class: "pi pi-map" },
  { name: "Chart", class: "pi pi-chart-bar" },
  { name: "Envelope", class: "pi pi-envelope" },
  { name: "Play", class: "pi pi-play" },
  { name: "Pause", class: "pi pi-pause" },
  { name: "Stop", class: "pi pi-stop" },
  { name: "Share", class: "pi pi-share-alt" },
  { name: "Signal", class: "pi pi-signal" },
  { name: "Music", class: "pi pi-music" },
  { name: "Globe", class: "pi pi-globe" },
  { name: "Heart", class: "pi pi-heart" },
  { name: "Flag", class: "pi pi-flag" },
  { name: "Tag", class: "pi pi-tag" },
  { name: "Mobile", class: "pi pi-mobile" },
  { name: "Tablet", class: "pi pi-tablet" },
  { name: "Desktop", class: "pi pi-desktop" },
  { name: "Print", class: "pi pi-print" },
  { name: "Comment", class: "pi pi-comments" },
  { name: "Refresh", class: "pi pi-refresh" },
  { name: "Arrow Right", class: "pi pi-arrow-right" },
  { name: "Arrow Left", class: "pi pi-arrow-left" },
  { name: "Arrow Up", class: "pi pi-arrow-up" },
  { name: "Arrow Down", class: "pi pi-arrow-down" }
]);

onMounted(async () => {

  
  console.log("Edit Data:", props.editdata);
  if (dialogType.value === 1 && props.editdata?.color&& props.editdata?.icon) {
    Module_N.value = props.editdata.moduleName;
    selectedColor.value = props.editdata.color;
    const matchingIcon = iconOptions.value.find(icon => icon.class === props.editdata.icon);
    selectedIcon.value = matchingIcon || { name: "Folder", class: "pi pi-folder" };
  }
  else {
    selectedIcon.value=  { name: "Folder", class: "pi pi-folder" }

    selectedColor.value = "#000000";
  }
  if (props.editdata?.id && dialogType.value === 2) {
    console.log("Fetching services for module ID:", props.editdata.id);

    try {
      servicesForModules.value = await modulesStore.getServicesFromModules(props.editdata.id) || [];
      console.log("Fetched Services:", servicesForModules.value);
    } catch (error) {
      console.error("Failed to fetch services:", error);
      servicesForModules.value = [];
    }
  }
})
// Define emits
const computedPlaceholder = computed(() => {
  return dialogType.value == 0 ? t('sec.modules.addNewSubApplication') : dialogType.value == 2 ? t('sec.modules.enterSubApplicationName') : namePlaceholder;
});
const emit = defineEmits(['close', 'submit', 'add-page']);


// Close dialog
const closeDialog = () => {
  emit('close');
};

// Submit form
const addFromForm = () => {
  const newData = {
    moduleName: Module_N.value,
    icon: selectedIcon.value.class,  // Now using the selected icon
    color: selectedColor.value,
  };
  console.log(" Sending Data:", newData);
  emit("add-page", newData);
  emit("submit");
  closeDialog();
};
const removeService = (serviceId) => {
  console.log("Removing service with ID:", serviceId);
  const sucess = modulesStore.deleteService(serviceId);
  if (sucess) {
    servicesForModules.value = servicesForModules.value.filter(service => service.id !== serviceId);
  }
  else {
    alert(t('sec.modules.failedToDeleteSubApplication'));
  }
}
const addService = (serviceName1) => {
  debugger
  if (!serviceName1.trim()) {
    console.error("Service name is required!");
    return;
  }

  const newService = {
    moduleCode: props.editdata.id,
    serviceName: serviceName1,
  };

  console.log("Adding service:", newService);
  const success = modulesStore.addServiceModule(newService);
  
  if (success) {
  serviceName.value = '';
  }
  else {
    alert(t('sec.modules.failedToAddSubApplication'));
  }

};






// Edit existing unit
const editFromForm = () => {
  const updatedData = { ...props.editdata }; // Copy data
  updatedData.moduleName = Module_N.value;
  updatedData.icon = selectedIcon.value.class;
  updatedData.color = selectedColor.value;
  emit('edit-page', updatedData);
  emit('submit');
  closeDialog();
};
</script>