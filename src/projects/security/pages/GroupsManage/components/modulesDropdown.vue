<template>
  <Select v-model="selectedUnit" :options="optionsData" :placeholder="$t('sec.modules.selectModule')" class="w-1/4 text-xl">
    <template #value="slotProps">
      <div v-if="slotProps.value" class="flex gap-6 items-center text-xl">
        <div>{{ slotProps.value.moduleName }}</div>
        <component 
          v-if="slotProps.value && slotProps.value.icon"
          :is="formatIconName(slotProps.value.icon)"
          :style="{ color: slotProps.value.color }"
          class="mx-2 w-5 h-5"
        />
      </div>
      <span v-else class="!text-xl">
        {{ slotProps.placeholder }}
      </span>
    </template>
    <template #option="slotProps">
      <div class="flex justify-between items-center text-xl" style="direction: rtl">
        <div>{{ slotProps.option.moduleName }}</div>
        <component 
          v-if="slotProps.option && slotProps.option.icon"
          :is="formatIconName(slotProps.option.icon)"
          :style="{ color: slotProps.option.color }"
          class="mx-2 w-5 h-5"
        />
      </div>
    </template>
  </Select>
</template>
<script setup>
const selectedUnit = defineModel('selectedUnit');
const optionsData = defineModel('optionsData');

const formatIconName = (iconClass) => {
  if (!iconClass) return null;
  // Remove 'pi pi-' or 'pi-' prefix
  let name = iconClass.replace(/pi\s+pi-|pi-/g, '');
  
  // Custom Mappings
  const mappings = {
    'cog': 'Settings',
    'briefcase': 'BriefcaseBusiness',
    // Add other mappings as needed
  };
  
  if (mappings[name]) return mappings[name];

  // Convert kebab-case to PascalCase
  return name.split('-')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
};
</script>
