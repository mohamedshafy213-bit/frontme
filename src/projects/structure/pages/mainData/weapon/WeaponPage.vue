<template>
  <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
    <!-- Header with Search and Add Button -->
    <div class="flex gap-2 items-center">
      <SearchField v-model="search" />
      <div class="flex gap-2 grow justify-end">
        <Button class="p-2! text-sm gap-2" @click="addDialogVisible = true">
          <Sword class="w-4 h-4" />
          <span class="font-semibold">
            {{ $t("structure.weapon.addWeapon") }}
          </span>
        </Button>
      </div>
    </div>

    <!-- Loading State -->
    <LoadingSection v-if="weaponStore.loading" />

    <!-- Empty State -->
    <div
      v-else-if="weaponsFiltered.length === 0"
      class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
    >
      <div class="flex flex-col gap-4 items-center">
        <OctagonX class="w-10 h-10 text-surface-500" />
        <h1 class="text-2xl font-bold dark:text-white">
          {{ $t("structure.weapon.noWeapons") }}
        </h1>
        <p class="text-sm text-surface-500 dark:text-surface-400">
          {{ $t("structure.weapon.noWeaponsDescription") }}
        </p>
      </div>
    </div>

    <!-- Data Table -->
    <DataTable v-else class="w-full h-full" :value="weaponsFiltered">
      <Column field="code" :header="$t('structure.weapon.code')"></Column>
      <Column field="nameAr" :header="$t('structure.weapon.nameAr')"></Column>
      <Column field="nameEn" :header="$t('structure.weapon.nameEn')"></Column>

      <!-- Active Status Column -->
      <Column field="isActive" :header="$t('structure.weapon.isActive')">
        <template #body="{ data }">
          <span
            v-if="data.isActive"
            class="text-green-500 bg-green-500/10 px-2 py-1 rounded-md"
          >
            {{ $t("structure.weapon.isActive") }}
          </span>
          <span v-else class="text-red-500 bg-red-500/10 px-2 py-1 rounded-md">
            {{ $t("inactive") }}
          </span>
        </template>
      </Column>

      <!-- Actions Column -->
      <Column
        field="actions"
        :header="$t('actions')"
        headerClass="w-24"
        bodyClass="w-24 !p-0 !px-3"
      >
        <template #body="{ data }">
          <EditButton @click="editWeapon(data)" />
          <DeleteButtonPrompt
            :itemType="$t('structure.weapon.weapon')"
            :itemName="data.nameEn || data.code"
            :confirm="() => weaponStore.deleteWeapon(data.id)"
          />
        </template>
      </Column>
    </DataTable>

    <!-- Pagination -->
    <Paginator
      class="justify-self-end"
      :currentPage="page"
      :itemsPerPage="pageSize"
      :totalItems="weaponStore.weapons.length"
      @page-change="onPageChange"
    />

    <!-- Add/Edit Dialog -->
    <AddWeaponDialog
      v-model:visible="addDialogVisible"
      v-model:editData="editedWeapon"
    />
  </div>
</template>

<script setup>
import AddWeaponDialog from "./AddWeaponDialog.vue";
import { useWeaponStore } from "@/projects/structure/stores/useWeaponStore";

const weaponStore = useWeaponStore();
const addDialogVisible = ref(false);
const editedWeapon = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const weaponsFiltered = computed(() => {
    return weaponStore.weapons
        .filter((weapon) => {
            const searchLower = search.value.toLowerCase();
            return (
                weapon.nameAr?.toLowerCase().includes(searchLower) ||
                weapon.nameEn?.toLowerCase().includes(searchLower) ||
                weapon.code?.toLowerCase().includes(searchLower)
            );
        })
        .slice((page.value - 1) * pageSize.value, page.value * pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const editWeapon = (data) => {
    editedWeapon.value = data;
    addDialogVisible.value = true;
};

onMounted(() => {
    weaponStore.getWeapons();
});

onUnmounted(() => {
    weaponStore.$dispose();
});
</script>
