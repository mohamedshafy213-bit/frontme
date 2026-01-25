<template>
    <div class="flex flex-row h-screen bg-surface-100 dark:bg-surface-950">
        <!-- Sidebar on the left -->
        <div class="shrink-0 p-4 pe-0">
            <!-- <SideBar /> -->
        </div>
        
        <!-- Main content area with TopBar and router-view -->
        <div class="flex flex-col flex-1 min-w-0 ">
            <TopBar />
            <div class="flex-1 overflow-auto px-2">
                <router-view />
            </div>
        </div>
    </div>
</template>
<script setup>
import TopBar from "./topBar.vue";
import SideBar from "./SideBar new.vue";
import NavBar from "./navBar.vue";
import { useBaseStore } from "@/stores/baseStore";

const baseStore = useBaseStore();
</script>
