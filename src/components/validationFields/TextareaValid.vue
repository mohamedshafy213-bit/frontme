<template>
    <div class="flex flex-col relative">
        <Textarea v-model="value" />
        <span class="text-red-500 absolute -bottom-6 start-0">
            {{ errorMessage }}
        </span>
    </div>
</template>
<script setup>
const props = defineProps({
    name: String,
});
const { value, errorMessage } = useField(() => props.name);
</script>
