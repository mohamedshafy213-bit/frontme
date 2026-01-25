<template>
    <div
        :class="[
            'relative w-screen h-screen flex flex-col justify-center items-center bg-gray-50 dark:bg-gray-900 overflow-hidden',
        ]"
    >
        <router-view />
    </div>
</template>

<script setup></script>

<style scoped></style>
