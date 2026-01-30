<script setup>
import { useDark } from "@vueuse/core";
import { getCurrentLocale, setLocale } from "@/i18n";
import { computed, reactive, ref } from "vue";
import AppSubMenuSimple from "./AppSubMenuSimple.vue";

// Use project's existing dark mode system
const isDark = useDark();

// Use project's existing locale/RTL system
const currentLocale = ref(getCurrentLocale());
const isRTL = computed(() => currentLocale.value === "ar");

// Local sidebar state
const sidebarState = reactive({
    sidebarActive: false,
    anchored: false,
});

let timeout = null;

function onMouseEnter() {
    if (!sidebarState.anchored) {
        if (timeout) {
            clearTimeout(timeout);
            timeout = null;
        }
        sidebarState.sidebarActive = true;
    }
}

function onMouseLeave() {
    if (!sidebarState.anchored) {
        if (!timeout) {
            timeout = setTimeout(() => (sidebarState.sidebarActive = false), 300);
        }
    }
}

function onAnchorToggle() {
    sidebarState.anchored = !sidebarState.anchored;
}
// Computed for sidebar classes
const sidebarClass = computed(() => {
    return {
        "sidebar-expanded": sidebarState.sidebarActive || sidebarState.anchored,
        "sidebar-anchored": sidebarState.anchored,
    };
});

// SIS Menu Model - Using actual routes and Lucide icons with bilingual support
const model = ref([
    {
        nameEn: "SIS",
        nameAr: "نظام معلومات الطلاب",
        icon: "GraduationCap",
        items: [
            {
                nameEn: "Dashboard",
                nameAr: "لوحة التحكم",
                icon: "LayoutGrid",
                to: "/sis/dashboard",
            },
            {
                nameEn: "Academic Years",
                nameAr: "السنوات الأكاديمية",
                icon: "CalendarDays",
                to: "/sis/academic-years",
            },
            {
                nameEn: "Academic Levels",
                nameAr: "المستويات الأكاديمية",
                icon: "Layers2",
                to: "/sis/academic-levels",
            },
            {
                nameEn: "Grade Scales",
                nameAr: "مقاييس الدرجات",
                icon: "Scale",
                to: "/sis/grade-scales",
            },
            {
                nameEn: "Rooms",
                nameAr: "القاعات",
                icon: "DoorOpen",
                to: "/sis/rooms",
            },
            {
                nameEn: "Enrollment Types",
                nameAr: "أنواع التسجيل",
                icon: "ClipboardList",
                to: "/sis/enrollment-types",
            },
            {
                nameEn: "Sections",
                nameAr: "الأقسام",
                icon: "LayoutGrid",
                to: "/sis/sections",
            },
            {
                nameEn: "Periods",
                nameAr: "الفترات",
                icon: "Clock",
                to: "/sis/periods",
            },
            {
                nameEn: "Course Categories",
                nameAr: "فئات المقررات",
                icon: "BookUser",
                to: "/sis/course-categories",
            },
        ],
    },
    {
        nameEn: "Structure",
        nameAr: "الهيكل",
        icon: "Building2",
        items: [
            {
                nameEn: "Hierarchy",
                nameAr: "التسلسل الهرمي",
                icon: "Building",
                to: "/structure/hierarchy",
            },
            {
                nameEn: "Personnel",
                nameAr: "الموظفين",
                icon: "Users",
                items: [
                    {
                        nameEn: "Person List",
                        nameAr: "قائمة الأشخاص",
                        icon: "List",
                        to: "/structure/hierarchy/person",
                    },
                    {
                        nameEn: "Add Person",
                        nameAr: "إضافة شخص",
                        icon: "UserPlus",
                        to: "/structure/hierarchy/person/add",
                    },
                ],
            },
        ],
    },
    {
        nameEn: "Security",
        nameAr: "الأمان",
        icon: "Shield",
        items: [
            {
                nameEn: "Users",
                nameAr: "المستخدمون",
                icon: "Users",
                to: "/sec/users",
            },
            {
                nameEn: "Groups",
                nameAr: "المجموعات",
                icon: "ShieldUser",
                to: "/sec/groups",
            },
            {
                nameEn: "Groups Management",
                nameAr: "إدارة المجموعات",
                icon: "UserCog",
                to: "/sec/groups-manage",
            },
            {
                nameEn: "Modules",
                nameAr: "الوحدات",
                icon: "LayoutGrid",
                to: "/sec/modules",
            },
            {
                nameEn: "Pages",
                nameAr: "الصفحات",
                icon: "FileText",
                to: "/sec/Pages",
            },
            {
                nameEn: "Page Permissions",
                nameAr: "صلاحيات الصفحات",
                icon: "FileLock",
                to: "/sec/PagesPermissions",
            },
            {
                nameEn: "Assign Services",
                nameAr: "تعيين الخدمات",
                icon: "FileCog",
                to: "/sec/assignServices",
            },
        ],
    },
    {
        nameEn: "Settings",
        nameAr: "الإعدادات",
        icon: "Settings",
        items: [
            {
                nameEn: "User Settings",
                nameAr: "إعدادات المستخدم",
                icon: "UserCog",
                to: "/user/settings",
            },
        ],
    },
]);
</script>

<template>
    <div class="app-sidebar-container">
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

                <!-- Anchor/Pin button -->
                <button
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

