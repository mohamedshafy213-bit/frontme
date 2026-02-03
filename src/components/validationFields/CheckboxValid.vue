<template>
  <div class="flex flex-col">
    <Checkbox v-model="value" :binary="true" />
    <span class="text-red-500"> {{ errorMessage }} </span>
  </div>
</template>
<script setup>
  const props = defineProps({
    name: String,
  });
  const { value, errorMessage } = useField(() => props.name);
</script>