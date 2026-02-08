<script setup>
import { useDark, useWindowSize } from "@vueuse/core";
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

// Timers for hover intent
let expandTimeout = null;
let collapseTimeout = null;

// Check if we're on mobile using VueUse
const { width: windowWidth } = useWindowSize();

const getOperatingSystem = () => {
    if (typeof window === 'undefined') return 'unknown';
    const userAgent = window.navigator.userAgent;
    if (/Win/i.test(userAgent)) return 'Windows';
    if (/Android/i.test(userAgent)) return 'Android';
    if (/Mac/i.test(userAgent)) return 'MacOS';
    if (/Linux/i.test(userAgent)) return 'Linux';    
    if (/iPhone|iPad|iPod/i.test(userAgent)) return 'iOS';
    return 'Unknown';
};

const currentOS = getOperatingSystem();
const isMobile = computed(() => windowWidth.value <= 1024 || ['Android', 'iOS'].includes(currentOS));

function onMouseEnter() {
    // Only expand on hover if not mobile and not anchored
    if (!isMobile.value && !sidebarState.anchored) {
        // Cancel any pending collapse
        if (collapseTimeout) {
            clearTimeout(collapseTimeout);
            collapseTimeout = null;
        }
        
        // Add delay before expanding to prevent accidental triggering
        if (!sidebarState.sidebarActive) {
            expandTimeout = setTimeout(() => {
                sidebarState.sidebarActive = true;
            }, 300); // 300ms delay for intent detection
        }
    }
}

function onMouseLeave() {
    // Cancel pending expansion if mouse leaves quickly
    if (expandTimeout) {
        clearTimeout(expandTimeout);
        expandTimeout = null;
    }

    // Only collapse on mouse leave if not mobile and not anchored
    if (!isMobile.value && !sidebarState.anchored) {
        if (!collapseTimeout) {
            collapseTimeout = setTimeout(() => (sidebarState.sidebarActive = false), 300);
        }
    }
}

function onAnchorToggle() {
    sidebarState.anchored = !sidebarState.anchored;
    if (typeof window !== 'undefined') {
        localStorage.setItem('sidebarAnchored', sidebarState.anchored);
    }
    // Try to ensure sidebar stays open if we just anchored it
    if (sidebarState.anchored) {
        sidebarState.sidebarActive = true; 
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

// Auto-close mobile menu on desktop transition
watch(isMobile, (newValue) => {
    if (!newValue && mobileSidebarState.mobileOpen) {
        closeMobile();
    }
});


</script>

<template>
    <!-- Mobile Mask/Backdrop -->
    <div
        v-if="isMobile && mobileSidebarState.mobileOpen"
        class="sidebar-mask"
        @click="closeMobile"
        aria-hidden="true"
    ></div>
    
    <div class="app-sidebar-container" :class="{ 'mobile-open': isMobile && mobileSidebarState.mobileOpen }">
        <aside
            class="app-sidebar"
            :class="sidebarClass"
            @mouseenter="onMouseEnter"
            @mouseleave="onMouseLeave"
            aria-label="Main Sidebar"
            :aria-expanded="isMobile ? mobileSidebarState.mobileOpen : sidebarState.sidebarActive || sidebarState.anchored"
        >
        {{ currentOS }}
            <!-- Header with Logo -->
            <div class="sidebar-header">
                <router-link to="/" class="app-logo" aria-label="Go to Homepage">
                    <!-- Full Logo (shown when expanded) -->
                    <span class="app-logo-normal">MSDC-SIS</span>
                    <!-- Small Logo (shown when collapsed) -->
                    <span class="app-logo-small">MSDC</span>
                </router-link>

                <!-- Mobile Close Button -->
                <button
                    class="mobile-close-btn"
                    :class="{ 'mobile-close-btn-visible': isMobile }"
                    type="button"
                    @click="closeMobile"
                    title="Close sidebar"
                    aria-label="Close sidebar"
                >
                    <X :size="20" />
                </button>

                <!-- Anchor/Pin button (desktop only) -->
                <button
                    class="layout-sidebar-anchor"
                    :class="{ 'layout-sidebar-anchor-hidden': isMobile }"
                    type="button"
                    @click="onAnchorToggle"
                    :title="sidebarState.anchored ? 'Unpin sidebar' : 'Pin sidebar'"
                    :aria-label="sidebarState.anchored ? 'Unpin sidebar' : 'Pin sidebar'"
                    :aria-pressed="sidebarState.anchored"
                ></button>
            </div>
            <!-- Menu Container -->
            <nav class="layout-menu-container" aria-label="Main Navigation">
                <AppSubMenuSimple :model="model" />
            </nav>
        </aside>
    </div>
</template>

<style>
@import "@/assets/sidebar-component.css";
</style>

