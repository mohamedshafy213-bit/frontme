<script setup>
import { useDark } from "@vueuse/core";
import { getCurrentLocale, setLocale } from "@/i18n";
import AppSubMenuSimple from "./AppSubMenuSimple.vue";
import { useBaseStore } from "@/stores/baseStore";
import { useSidebar } from "./useSidebar";

// Use project's existing dark mode system
const isDark = useDark();

// Use project's existing locale/RTL system
const currentLocale = ref(getCurrentLocale());
const isRTL = computed(() => currentLocale.value === "ar");

// Get menu model from store
const baseStore = useBaseStore();
const model = computed(() => baseStore.getMenuModel);

// Mobile sidebar state
const { sidebarState: mobileSidebarState, closeMobile } = useSidebar();

// Local sidebar state
const sidebarState = reactive({
    sidebarActive: false,
    anchored: typeof window !== 'undefined' ? localStorage.getItem('sidebarAnchored') === 'true' : false,
});

let timeout = null;

// Check if we're on mobile - make it reactive
const windowWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1920);
const isMobile = computed(() => windowWidth.value <= 1024);

function onMouseEnter() {
    // Only expand on hover if not mobile and not anchored
    if (!isMobile.value && !sidebarState.anchored) {
        if (timeout) {
            clearTimeout(timeout);
            timeout = null;
        }
        sidebarState.sidebarActive = true;
    }
}

function onMouseLeave() {
    // Only collapse on mouse leave if not mobile and not anchored
    if (!isMobile.value && !sidebarState.anchored) {
        if (!timeout) {
            timeout = setTimeout(() => (sidebarState.sidebarActive = false), 300);
        }
    }
}

function onAnchorToggle() {
    sidebarState.anchored = !sidebarState.anchored;
    if (typeof window !== 'undefined') {
        localStorage.setItem('sidebarAnchored', sidebarState.anchored);
    }
}
// Computed for sidebar classes
const sidebarClass = computed(() => {
    const isExpanded = isMobile.value 
        ? mobileSidebarState.mobileOpen 
        : sidebarState.sidebarActive || sidebarState.anchored;
    
    return {
        "sidebar-expanded": isExpanded,
        "sidebar-anchored": sidebarState.anchored,
        "mobile-open": isMobile.value && mobileSidebarState.mobileOpen,
    };
});

// Watch for window resize to handle mobile/desktop transitions
const handleResize = () => {
    if (typeof window !== 'undefined') {
        windowWidth.value = window.innerWidth;
        if (window.innerWidth > 1024 && mobileSidebarState.mobileOpen) {
            closeMobile();
        }
    }
};

onMounted(() => {
    if (typeof window !== 'undefined') {
        windowWidth.value = window.innerWidth;
        window.addEventListener('resize', handleResize);
    }
});

onUnmounted(() => {
    if (typeof window !== 'undefined') {
        window.removeEventListener('resize', handleResize);
    }
});
</script>

<template>
    <!-- Mobile Mask/Backdrop -->
    <div
        v-if="isMobile && mobileSidebarState.mobileOpen"
        class="sidebar-mask"
        @click="closeMobile"
    ></div>
    
    <div class="app-sidebar-container" :class="{ 'mobile-open': isMobile && mobileSidebarState.mobileOpen }">
        <div
            class="app-sidebar"
            :class="sidebarClass"
            @mouseenter="onMouseEnter"
            @mouseleave="onMouseLeave"
        >
            <!-- Header with Logo -->
            <div class="sidebar-header">
                <router-link to="/" class="app-logo">
                    <!-- Full Logo (shown when expanded) -->
                    <span class="app-logo-normal">MSDC-SIS</span>
                    <!-- Small Logo (shown when collapsed) -->
                    <span class="app-logo-small">MSDC</span>
                </router-link>

                <!-- Mobile Close Button -->
                <button
                    v-if="isMobile"
                    class="mobile-close-btn"
                    type="button"
                    @click="closeMobile"
                    :title="'Close sidebar'"
                >
                    <X :size="20" />
                </button>

                <!-- Anchor/Pin button (desktop only) -->
                <button
                    v-if="!isMobile"
                    class="layout-sidebar-anchor"
                    type="button"
                    @click="onAnchorToggle"
                    :title="sidebarState.anchored ? 'Unpin sidebar' : 'Pin sidebar'"
                ></button>
            </div>
            <!-- Menu Container -->
            <div class="layout-menu-container">
                <AppSubMenuSimple :model="model" />
            </div>
        </div>
    </div>
</template>

<style>
@import "@/assets/sidebar-component.css";
</style>

