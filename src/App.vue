<script setup>
const { locale } = useI18n();
</script>

<template>
    <router-view />
    <Toast :position="locale === 'ar' ? 'bottom-left' : 'bottom-right'" />
</template>

<style scoped></style>
