<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" />
            <div class="flex gap-2 grow justify-end">
                <Button
                    class="p-2! text-sm gap-2"
                    @click="addRoomDialogVisible = true"
                    aria-label="Add Room"
                >
                    <DoorOpen class="w-4 h-4" />
                    <span class="font-semibold">
                        {{ $t("sis.room.addRoom") }}
                    </span>
                </Button>
            </div>
        </div>
        <div
            v-if="roomStore.loading"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
        >
            <div class="flex flex-col gap-4 items-center">
                <div
                    class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"
                ></div>
                <span class="ml-2 text-surface-600 dark:text-surface-400">{{
                    $t("loading")
                }}</span>
            </div>
        </div>
        <div
            v-else-if="roomsFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
        >
            <div class="flex flex-col gap-4 items-center">
                <OctagonX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.room.noRooms") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.room.noRoomsDescription") }}
                </p>
            </div>
        </div>
        <DataTable v-else class="w-full h-full" :value="roomsFiltered">
            <Column field="code" :header="$t('sis.room.code')"></Column>
            <Column field="title" :header="$t('sis.room.title')"></Column>
            <Column field="building" :header="$t('sis.room.building')"></Column>
            <Column field="floor" :header="$t('sis.room.floor')"></Column>
            <Column field="capacity" :header="$t('sis.room.capacity')"></Column>
            <Column field="roomType" :header="$t('sis.room.roomType')">
                <template #body="{ data }">
                    {{ roomStore.getRoomTypeName(data.roomType, locale) }}
                </template>
            </Column>
            <Column field="hasProjector" :header="$t('sis.room.hasProjector')">
                <template #body="{ data }">
                    <span
                        v-if="data.hasProjector"
                        class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md"
                    >
                        {{ $t("yes") }}
                    </span>
                    <span
                        v-else
                        class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md"
                    >
                        {{ $t("no") }}
                    </span>
                </template>
            </Column>
            <Column field="hasComputer" :header="$t('sis.room.hasComputer')">
                <template #body="{ data }">
                    <span
                        v-if="data.hasComputer"
                        class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md"
                    >
                        {{ $t("yes") }}
                    </span>
                    <span
                        v-else
                        class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md"
                    >
                        {{ $t("no") }}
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
                    <EditButton @click="editRoom(data)" />
                    <DeleteButtonPrompt
                        :itemType="$t('sis.room.room')"
                        :itemName="data.title || data.code"
                        :confirm="() => roomStore.deleteRoom(data.id)"
                    />
                </template>
            </Column>
        </DataTable>
        <Paginator
            class="justify-self-end"
            :currentPage="page"
            :itemsPerPage="pageSize"
            :totalItems="roomStore.rooms.length"
            @page-change="onPageChange"
        />
        <AddRoomDialog
            v-model:visible="addRoomDialogVisible"
            v-model:editData="editedRoom"
        />
    </div>
</template>
<script setup>
import { useI18n } from "vue-i18n";
import AddRoomDialog from "./addRoom.vue";
import { useRoomStore } from "@/projects/sis/stores/roomStore";

const { locale } = useI18n();
const roomStore = useRoomStore();
const addRoomDialogVisible = ref(false);

const editedRoom = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const roomsFiltered = computed(() => {
    return roomStore.rooms
        .filter((room) => {
            const searchLower = search.value.toLowerCase();
            return (
                room.title?.toLowerCase().includes(searchLower) ||
                room.code?.toLowerCase().includes(searchLower) ||
                room.building?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editRoom = (data) => {
    editedRoom.value = data;
    addRoomDialogVisible.value = true;
};

onMounted(() => {
    roomStore.getRooms();
    roomStore.getUniversities();
});

onUnmounted(() => {
    roomStore.$dispose();
});
</script>
