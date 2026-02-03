<template>
    <div class="flex flex-col relative">
        <InputText v-model="value" :disabled="disabled"  />
        <span class="text-red-500 absolute -bottom-6 start-0">
            {{ errorMessage }}
        </span>
    </div>
</template>
<script setup>
const props = defineProps({
    name: String,
    disabled: Boolean,
});
const { value, errorMessage } = useField(() => props.name);
</script>
