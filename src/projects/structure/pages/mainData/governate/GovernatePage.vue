<template>
  <div class="w-full h-full flex flex-row gap-4 p-4">
    <!-- LEFT PANEL: GOVERNATES LIST -->
    <div
      class="flex flex-col gap-3 w-1/3 min-w-[320px] h-full bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 shadow-sm overflow-hidden"
    >
      <!-- Header -->
      <div
        class="p-3 border-b border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 flex items-center justify-between"
      >
        <div class="flex items-center gap-2 font-semibold text-surface-700 dark:text-surface-200">
           <Map class="w-5 h-5 text-primary-500" />
           {{ $t("structure.governate.title") }}
        </div>
        <Button
            size="small"
            class="!p-1.5"
            @click="addGovernateDialogVisible = true"
            :title="$t('structure.governate.addGovernate')"
         >
           <Plus class="w-4 h-4" />
         </Button>
      </div>

       <!-- Search -->
       <div class="px-3 pt-2 w-full">
            <SearchField v-model="searchGovernate" class="!w-full" :placeholder="$t('structure.governate.searchPlaceholder')" />
       </div>

      <!-- Governate List -->
      <div class="flex-1 overflow-y-auto p-2">
        <LoadingSection v-if="governateStore.loading" />
        
        <div v-else-if="filteredGovernates.length === 0" class="flex flex-col items-center justify-center h-40 text-surface-500">
             <Map class="w-8 h-8 mb-2 opacity-50" />
             <span class="text-sm">{{ $t("structure.governate.noGovernates") }}</span>
        </div>

        <div v-else class="flex flex-col gap-2">
            <div 
                v-for="gov in filteredGovernates" 
                :key="gov.id"
                @click="selectGovernate(gov)"
                class="group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all border"
                :class="[
                    selectedGovernate?.id === gov.id 
                    ? 'bg-primary-50 dark:bg-primary-500/20 border-primary-200 dark:border-primary-500/50 shadow-sm' 
                    : 'bg-surface-50 dark:bg-surface-800 border-transparent hover:bg-surface-100 dark:hover:bg-surface-700'
                ]"
            >
                <div class="flex flex-col overflow-hidden">
                    <span class="font-medium text-surface-900 dark:text-surface-0 truncate">
                        {{ gov.nameEn }} / {{ gov.nameAr }}
                    </span>
                    <span class="text-xs text-surface-500 font-mono">
                        {{ gov.code }}
                    </span>
                </div>
                
                <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" :class="{ 'opacity-100': selectedGovernate?.id === gov.id }">
                     <EditButton @click.stop="editGovernate(gov)" class="!p-1 w-7 h-7" />
                     <DeleteButtonPrompt
                        :itemType="$t('structure.governate.governate')"
                        :itemName="gov.nameEn"
                         class="!p-1 w-7 h-7"
                        :confirm="() => deleteGovernate(gov.id)"
                     />
                </div>
            </div>
        </div>
      </div>
    </div>

    <!-- RIGHT PANEL: DISTRICTS LIST -->
    <div
      class="flex flex-col gap-4 grow h-full bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 shadow-sm p-4"
    >
      <template v-if="selectedGovernate">
             <!-- Header with Search and Add Button -->
            <div class="flex gap-2 items-center border-b border-surface-200 dark:border-surface-700 pb-3">
                 <div class="flex flex-col">
                    <h2 class="text-lg font-bold flex items-center gap-2">
                        <MapPin class="w-5 h-5 text-primary-500" />
                         {{ $t("structure.district.title") }}
                    </h2>
                    <span class="text-xs text-surface-500">
                         {{ selectedGovernate.nameEn }} / {{ selectedGovernate.nameAr }}
                    </span>
                 </div>
            <div class="flex gap-4 grow justify-between ms-12">
                <SearchField v-model="searchDistrict" class="!w-[50%] h-9 district-search" />
                <Button class="p-2! text-sm gap-2 h-9" @click="addDistrictDialogVisible = true">
                <Plus class="w-4 h-4" />
                <span class="font-semibold">
                    {{ $t("structure.district.addDistrict") }}
                </span>
                </Button>
            </div>
            </div>

             <!-- Loading State -->
            <LoadingSection v-if="districtStore.loading" />

             <!-- Empty State -->
            <div
            v-else-if="filteredDistricts.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
            >
            <div class="flex flex-col gap-4 items-center">
                <MapPin class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                {{ $t("structure.district.noDistricts") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                {{ $t("structure.district.noDistrictsDescription") }}
                </p>
            </div>
            </div>

             <!-- District Data Table -->
             <DataTable v-else class="w-full h-full" :value="filteredDistricts">
                <Column field="code" :header="$t('structure.district.code')"></Column>
                <Column field="nameAr" :header="$t('structure.district.nameAr')"></Column>
                <Column field="nameEn" :header="$t('structure.district.nameEn')"></Column>
                <Column field="isActive" :header="$t('structure.district.isActive')">
                     <template #body="{ data }">
                        <span v-if="data.isActive" class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md text-xs">{{ $t("structure.district.isActive") }}</span>
                        <span v-else class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md text-xs">{{ $t("inactive") }}</span>
                     </template>
                </Column>
                 <Column field="actions" :header="$t('actions')" headerClass="w-24" bodyClass="w-24 !p-0 !px-3">
                    <template #body="{ data }">
                        <EditButton @click="editDistrict(data)" />
                        <DeleteButtonPrompt
                             :itemType="$t('structure.district.district')"
                             :itemName="data.nameEn"
                             :confirm="() => districtStore.deleteDistrict(data.id, selectedGovernate.id)"
                        />
                    </template>
                </Column>
             </DataTable>

      </template>

      <!-- NO GOVERNATE SELECTED STATE -->
      <div v-else class="h-full flex flex-col items-center justify-center text-surface-400">
           <div class="w-24 h-24 bg-surface-100 dark:bg-surface-800 rounded-full flex items-center justify-center mb-4">
                <Map class="w-12 h-12 text-surface-300 dark:text-surface-600" />
           </div>
           <h3 class="text-xl font-medium text-surface-600 dark:text-surface-300">
               {{ $t("structure.district.selectGovernateFirst") }}
           </h3>
      </div>
    </div>

    <!-- DIALOGS -->
    <AddGovernateDialog 
        v-model:visible="addGovernateDialogVisible"
        v-model:editData="editedGovernate" 
    />

    <AddDistrictDialog
        v-model:visible="addDistrictDialogVisible"
        v-model:editData="editedDistrict"
        :governateId="selectedGovernate?.id"
    />
  </div>
</template>

<script setup>
import AddGovernateDialog from "./AddGovernateDialog.vue";
import AddDistrictDialog from "./AddDistrictDialog.vue";
import { useGovernateStore } from "@/projects/structure/stores/useGovernateStore";
import { useDistrictStore } from "@/projects/structure/stores/useDistrictStore";

const governateStore = useGovernateStore();
const districtStore = useDistrictStore();

// UI States
const searchGovernate = ref("");
const searchDistrict = ref("");
const selectedGovernate = ref(null);

// Dialog States
const addGovernateDialogVisible = ref(false);
const editedGovernate = ref(null);
const addDistrictDialogVisible = ref(false);
const editedDistrict = ref(null);

// Computed Lists
const filteredGovernates = computed(() => {
    if (!governateStore.governates) return [];
    const search = searchGovernate.value.toLowerCase();
    return governateStore.governates.filter(g => 
        g.nameEn?.toLowerCase().includes(search) || 
        g.nameAr?.includes(search) ||
        g.code?.toLowerCase().includes(search)
    );
});

const filteredDistricts = computed(() => {
    if (!districtStore.districts) return [];
    const search = searchDistrict.value.toLowerCase();
    return districtStore.districts.filter(d => 
        d.nameEn?.toLowerCase().includes(search) || 
        d.nameAr?.includes(search) ||
        d.code?.toLowerCase().includes(search)
    );
});

// Actions
const selectGovernate = async (governate) => {
    selectedGovernate.value = governate;
    await districtStore.getDistrictsByGovernate(governate.id);
};

const editGovernate = (governate) => {
    editedGovernate.value = governate;
    addGovernateDialogVisible.value = true;
};

const deleteGovernate = async (id) => {
    await governateStore.deleteGovernate(id);
    if (selectedGovernate.value?.id === id) {
        selectedGovernate.value = null;
        districtStore.districts = [];
    }
};

const editDistrict = (district) => {
    editedDistrict.value = district;
    addDistrictDialogVisible.value = true;
};

// Data Loading
onMounted(() => {
    governateStore.getGovernates();
});
</script>

<style scoped>
.district-search :deep(input) {
    height: 100% !important;
}
</style>
