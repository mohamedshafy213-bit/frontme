<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end">
                <Button class="p-2! text-sm gap-2" @click="addBuildingDialogVisible = true" aria-label="Add Building">
                    <Scale class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("structure.housing.addBuilding") }}
                    </span>
                </Button>
            </div>
        </div>
        <LoadingSection v-if="buildingStore.loading" />
        <div v-else-if="buildingsFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl">
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("structure.housing.noBuildings") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("structure.housing.noBuildingsDescription") }}
                </p>
            </div>
        </div>
        <DataTable v-else class="w-full h-full" :value="buildingsFiltered" v-model:expandedRows="expandedRows"
            dataKey="id" @rowExpand="onRowExpand" paginator :rows="3">
 >
            <Column expander style="width: 4rem" />
            <Column field="code" :header="$t('structure.housing.code')" sortable></Column>
            <Column field="nameEn" :header="$t('structure.housing.nameEn')"></Column>
            <Column field="nameAr" :header="$t('structure.housing.nameAr')"></Column>
            <Column field="description" :header="$t('structure.housing.description')"></Column>
            <Column field="isActive" :header="$t('structure.housing.Activity')"></Column>
            <template #body="{ data }">
                <span class="px-2 py-1 rounded-full text-xs font-semibold" :class="data.isActive
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'">
                    {{ data.isActive ? $t('structure.housing.active') : $t('structure.housing.inactive') }}
                </span>
            </template>
            <Column field="actions" :header="$t('actions')" headerClass="w-24" bodyClass="w-24 !p-0 !px-3">
                <template #body="{ data }">
                    <EditButton @click="editBuilding(data)" />
                    <DeleteButtonPrompt :itemType="$t('structure.housing.building')" :itemName="data.code"
                        :confirm="() => deleteBuilding(data.id)" />
                </template>
            </Column>
            <template #expansion="slotProps">
                <div class="p-4 bg-white dark:bg-surface-900 rounded-b-2xl">
                    <div class="flex justify-between items-center mb-2">
                        <h5 class="text-lg font-semibold dark:text-white">
                            {{ $t('structure.Floor.itemsFor') }} {{ slotProps.data.code }}
                        </h5>
                        <Button class="p-2! text-sm gap-2" @click="openAddFloorDialog(slotProps.data)"
                            aria-label="Add Grade Scale Item">
                            <Plus class="w-4 h-4" />
                            <span class="font-semibold">
                                {{ $t("structure.Floor.addFloor") }}
                            </span>
                        </Button>
                    </div>
                    <div v-if="buildingStore.loading" class="flex items-center justify-center py-8">
                        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
                    </div>
                    
                    <div v-else-if="!slotProps.data.floor || slotProps.data.floor.length === 0"
                        class="flex flex-col gap-2 items-center py-8 text-surface-500">
                        <OctagonX class="w-8 h-8" />
                        <span>{{ $t('structure.Floor.noFloors') }}</span>
                    </div>

                    <DataTable v-else :value="slotProps.data.floor" class="p-datatable-sm"
                        v-model:expandedRows="expandedRows2" dataKey="id"  @row-expand="onRowExpand2">
                        <Column expander style="width: 4rem" />
                        <Column field="code" :header="$t('structure.Floor.code')" sortable></Column>
                        <Column field="nameAr" :header="$t('structure.Floor.nameEn')"></Column>
                        <Column field="nameEn" :header="$t('structure.Floor.nameAr')"></Column>
                        <Column field="description" :header="$t('structure.Floor.description')"></Column>
                        <Column field="isActive" :header="$t('structure.Floor.Activity')"></Column>
                        <Column field="actions" :header="$t('actions')" headerClass="w-24" bodyClass="w-24 !p-0 !px-3">
                            <template #body="{ data }">
                                <EditButton @click="editFloor(data, slotProps.data)" />
                                <DeleteButtonPrompt :itemType="$t('structure.Floor.Floor')" :itemName="data.code"
                                    :confirm="() => deleteFloor(data.id, slotProps.data.id)" />
                            </template>
                        </Column>
                        <template #expansion="slotProps">
                            <div class="p-4 bg-white dark:bg-surface-900 rounded-b-2xl">
                                <div class="flex justify-between items-center mb-1">
                                    <h5 class="text-lg font-semibold dark:text-white">
                                        {{ $t('structure.room.itemsFor') }} {{ slotProps.data.code }}
                                    </h5>
                                    <Button class="p-2! text-sm gap-2" @click="openAddRoomDialog(slotProps.data)"
                                        aria-label="Add Room">
                                        <Plus class="w-4 h-4" />
                                        <span class="font-semibold">
                                            {{ $t("structure.room.addRoom") }}
                                            
                                        </span>
                                    </Button>
                                </div>
                                <div v-if="buildingStore.loading" class="flex items-center justify-center py-8">
                                    <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
                                </div>
                                <div v-else-if="!slotProps.data.rooms || slotProps.data.rooms.length === 0"
                                    class="flex flex-col gap-2 items-center py-8 text-surface-500">
                                    <OctagonX class="w-8 h-8" />
                                    <span>{{ $t('structure.room.noRooms') }}</span>
                                </div>
                                <DataTable v-else :value="slotProps.data.rooms" class="p-datatable-sm " paginator :rows="3">

                                    <Column field="code" :header="$t('structure.room.code')" sortable></Column>
                                    <Column field="title" :header="$t('structure.room.title')"></Column>
                                    <Column field="isActive" :header="$t('structure.room.Activity')"></Column>
                                    <Column field="actions" :header="$t('actions')" headerClass="w-24"
                                        bodyClass="w-24 !p-0 !px-3">
                                        <template #body="{ data }">
                                            <EditButton @click="editRoom(data, slotProps.data)" />
                                            <DeleteButtonPrompt :itemType="$t('structure.room.room')"
                                                :itemName="data.code"
                                                :confirm="() => deleteRoom(data.id, slotProps.data.id)" />
                                        </template>
                                    </Column>

                                </DataTable>
                            </div>
                        </template>
                    </DataTable>
                </div>
            </template>
        </DataTable>
        <!-- <Paginator class="justify-self-end" :currentPage="page" :itemsPerPage="pageSize"
            :totalItems="buildingStore.buildings.length" @page-change="onPageChange" /> -->
        <AddBuildingDialog v-model:visible="addBuildingDialogVisible" v-model:editData="editedBuilding" />
        <AddFloorDialog v-model:visible="addFloorDialogVisible" v-model:editData="editedFloor"
            :buildingId="selectedBuildingId" @saved="onFloorSaved" />
        <AddRoomDialog v-model:visible="addRoomDialogVisible" v-model:editData="editedRoom"
            :buildingId="selectedBuildingId" :floorId="selectedFloorId" @saved="onRoomSaved" />
    </div>
</template>
<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useI18n } from "vue-i18n";

import AddBuildingDialog from "./AddBuildingDialog.vue";
import AddFloorDialog from "./AddFloorDialog.vue";
import AddRoomDialog from "./AddRoomDialog.vue";

import { useBuildingStore } from "../../stores/housingStore";

const { t } = useI18n();
const buildingStore = useBuildingStore();
const addBuildingDialogVisible = ref(false);
const addFloorDialogVisible = ref(false);
const addRoomDialogVisible = ref(false);

const editedBuilding = ref(null);
const editedFloor = ref(null);
const editedRoom = ref(null);

const selectedBuildingId = ref(null);
const selectedFloorId = ref(null);

const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const expandedRows = ref({});
const expandedRows2 = ref({});

const buildingsFiltered = computed(() => {
    return buildingStore.buildings
        .filter((b) => {
            const searchLower = search.value.toLowerCase();
            return (
                b.code?.toLowerCase().includes(searchLower) ||
                b.description?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});
const onPageChange = (event) => (page.value = event);

const editBuilding = (data) => {
    editedBuilding.value = data;
    addBuildingDialogVisible.value = true;
};
const deleteBuilding = async (itemId) => {
    await buildingStore.deleteBuilding(itemId);
};


const openAddFloorDialog = (building) => {
    
    selectedBuildingId.value = building.id;
    editedFloor.value = null;
    addFloorDialogVisible.value = true;
};

const editFloor = (item, building) => {
    selectedBuildingId.value = building.id;
    editedFloor.value = item;
    addFloorDialogVisible.value = true;
};

const deleteFloor = async (itemId, buildingId) => {
    await buildingStore.deleteFloor(itemId);
    await buildingStore.getFloors(buildingId);
};

const onFloorSaved = async (buildingId) => {
    debugger
    await buildingStore.getFloors(buildingId.buildingId);
};
//room
const openAddRoomDialog = (floor) => {
    selectedBuildingId.value = floor.buildingId;
    selectedFloorId.value = floor.id;
    editedRoom.value = null;
    addRoomDialogVisible.value = true;
};

const editRoom = (item, floor) => {
    selectedBuildingId.value = floor.buildingId;
    selectedFloorId.value = floor.id;
    editedRoom.value = item;
    addRoomDialogVisible.value = true;
};

const deleteRoom = async (itemId) => {
    await buildingStore.deleteRoom(itemId);
    await buildingStore.getRooms(floorId);
};

const onRoomSaved = async (floorId) => { 
    await buildingStore.getRooms(floorId);
};

const onRowExpand = async (event) => {
  
    const building = event?.data;
    if (building?.id) await buildingStore.getFloors(building.id);
};
const onRowExpand2 = async (event) => {

    const floor = event?.data;
    if (floor?.id) await buildingStore.getRooms(floor.id);
};

onMounted(() => {
    buildingStore.getBuildings();
});

onUnmounted(() => {
    buildingStore.$dispose();
});

</script>