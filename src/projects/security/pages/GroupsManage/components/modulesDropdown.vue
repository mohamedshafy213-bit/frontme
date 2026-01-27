<template>
  <Dropdown v-model="selectedUnit" :options="optionsData"   :placeholder="$t('sec.modules.selectModule')" class="w-1/4 text-xl">
    <template #value="slotProps">
      <div v-if="slotProps.value" class="flex gap-6 items-center text-xl">
        <div>{{ slotProps.value.moduleName }}</div>
        <i  v-if="slotProps.value && slotProps.value.icon && slotProps.value.color" :class="[slotProps.value.icon, `!text-[${slotProps.value.color}]`]" class="mx-2"></i>
      </div>
      <span v-else class="!text-xl">
        {{ slotProps.placeholder }}
      </span>
    </template>
    <template #option="slotProps">
      <div class="flex justify-between items-center text-xl" style="direction: rtl">
        <div>{{ slotProps.option.moduleName }}</div>
        <i  v-if="slotProps.option && slotProps.option.icon && slotProps.option.color" :class="[slotProps.option.icon, `!text-[${slotProps.option.color}]`]" class="mx-2"></i>
      </div>
    </template>
  </Dropdown>
</template>
<script setup>
const selectedUnit = defineModel('selectedUnit');
const optionsData = defineModel('optionsData');
</script>
