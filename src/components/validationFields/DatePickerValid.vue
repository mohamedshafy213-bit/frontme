<template>
    <div class="flex flex-col relative">
        <DatePicker
            v-model="value"
            :disabled="disabled"
            :show-time="showTime"
            :minDate="minDate"
            :maxDate="maxDate"
        />
        <span class="text-red-500 absolute -bottom-6 start-0">
            {{ errorMessage }}
        </span>
    </div>
</template>
<script setup>
const props = defineProps({
    name: String,
    showTime: Boolean,
    disabled: Boolean,
    minDate: Date,
    maxDate: Date,
});
const { value, errorMessage } = useField(() => props.name);
</script>
