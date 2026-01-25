<template>
    <div class="sidebar-wrapper">
        <VueAwesomeSideBar
            v-model:miniMenu="miniMenu"
            v-model:collapsed="collapsed"
            :menu="menuItems"
            :menuType="'simple'"
            :width="'280px'"
            :widthMiniMenu="'65px'"
            :rtl="true"
            :dark="isDarkMode"
            :vueRouterEnabel="true"
            :ChildrenOpenActiveRoute="true"
            :checkButtonActive="true"
            :childrenOpenAnimation="true"
            :keepChildrenOpen="false"
            :BottomMiniMenuBtn="true"
            :closeOnClickOutSide="false"
            :position="'relative'"
            @item-click="onItemClick"
        >
            <template #header>
                <div class="w-full flex flex-row justify-center items-center py-4">
                    <div 
                        class="transition-all duration-300 ease-in-out font-bold text-lg"
                        :class="[collapsed ? 'text-sm' : 'text-xl']"
                    >
                        <span v-if="!collapsed && !miniMenu" class="text-primary-500">SIS</span>
                        <span v-else class="text-primary-500">S</span>
                    </div>
                </div>
            </template>

            <template #itemPrepandIcon="{ icon, isChildrenMenuOpen, active, miniActive }">
                <component 
                    :is="icon?.text || 'CircleOff'" 
                    :size="20" 
                    :class="[
                        'transition-all duration-200',
                        active || miniActive ? 'text-primary-600 dark:text-primary-400' : 'text-surface-600 dark:text-surface-400'
                    ]"
                />
            </template>
            
            <template #footer>
                <div class="flex flex-col gap-2 p-2">
                    <div 
                        @click="navigateToSettings"
                        class="flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all duration-200 hover:bg-surface-100 dark:hover:bg-surface-800"
                    >
                        <Settings :size="20" class="text-surface-600 dark:text-surface-400" />
                        <span v-if="!collapsed && !miniMenu">{{ currentLocale === 'ar' ? 'الإعدادات' : 'Settings' }}</span>
                    </div>
                    <div 
                        @click="logout"
                        class="flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all duration-200 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500"
                    >
                        <LogOut :size="20" />
                        <span v-if="!collapsed && !miniMenu">{{ currentLocale === 'ar' ? 'تسجيل الخروج' : 'Logout' }}</span>
                    </div>
                </div>
            </template>
        </VueAwesomeSideBar>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useBaseStore } from "@/stores/baseStore";
import { getCurrentLocale } from "@/i18n";

const router = useRouter();
const store = useBaseStore();
const currentLocale = computed(() => getCurrentLocale());

const collapsed = ref(false);
const miniMenu = ref(false);

// Check if dark mode is enabled
const isDarkMode = computed(() => {
    return document.documentElement.classList.contains('dark');
});

// Recursive function to map Pages_tree structure to vue-awesome-sidebar format
const mapPagesTreeRecursively = (items) => {
    if (!items || !Array.isArray(items)) return [];
    
    return items.map((item) => {
        // Support both uppercase (API) and lowercase (hardcoded) property names
        const title = item.Title || item.title;
        const icon = item.Icon || item.icon;
        const href = item.Href || item.href;
        const children = item.Children || item.child;
        
        const mappedItem = {
            name: title,
            href: children?.length > 0 ? undefined : href || undefined,
            icon: { 
                text: getIconText(icon), 
                class: '' 
            },
        };

        // Recursively map children if they exist
        if (children && Array.isArray(children) && children.length > 0) {
            mappedItem.children = mapPagesTreeRecursively(children);
        }

        return mappedItem;
    });
};

// Helper function to get icon name from various formats
const getIconText = (icon) => {
    if (!icon) return 'CircleOff';
    if (typeof icon === 'string') return icon;
    return 'CircleOff';
};

const menuItems = computed(() => {
    if (store.pageTree && store.pageTree !== "{}") {
        const mappedModules = mapPagesTreeRecursively(store.pageTree);
        console.log('Mapped menu items:', mappedModules);
        return mappedModules;
    }
    return [];
});

const emit = defineEmits(['toggle-collapse']);

const onItemClick = (item) => {
    console.log('Menu item clicked:', item);
    if (item.href) {
        router.push(item.href);
    }
};

const navigateToSettings = () => {
    router.push('/user/settings');
};

const logout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("useTotp");
    localStorage.removeItem("user");
    router.push("/login");
};

// Watch for collapse changes and emit event
watch([collapsed, miniMenu], () => {
    emit('toggle-collapse', collapsed.value || miniMenu.value);
});

// Emit initial state on mount
onMounted(() => {
    emit('toggle-collapse', collapsed.value);
});
</script>

<style>
.sidebar-wrapper {
    height: 100vh;
    position: sticky;
    top: 0;
    z-index: 1000;
}

/* Custom styling for vue-awesome-sidebar */
.vas-menu {
    background-color: var(--surface-0) !important;
    border-radius: 1rem;
    box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
}

.dark .vas-menu {
    background-color: var(--surface-900) !important;
}

/* Menu item styling */
.vas-menu .menu-item-base .label {
    border-radius: 0.5rem;
    margin: 2px 8px;
    transition: all 0.2s ease;
}

.vas-menu .menu-item-base .label:hover {
    background-color: var(--surface-100) !important;
}

.dark .vas-menu .menu-item-base .label:hover {
    background-color: var(--surface-800) !important;
}

/* Active item styling */
.vas-menu .activeClass {
    background-color: var(--primary-100) !important;
    color: var(--primary-600) !important;
}

.dark .vas-menu .activeClass {
    background-color: var(--primary-900) !important;
    color: var(--primary-400) !important;
}

/* Icon styling */
.vas-menu .menu-icond {
    color: var(--surface-600);
    transition: all 0.2s ease;
}

.dark .vas-menu .menu-icond {
    color: var(--surface-400);
}

.vas-menu .activeClass .menu-icond {
    color: var(--primary-600) !important;
}

.dark .vas-menu .activeClass .menu-icond {
    color: var(--primary-400) !important;
}

/* Label text styling */
.vas-menu .labelName {
    color: var(--surface-700);
    font-size: 0.9rem;
}

.dark .vas-menu .labelName {
    color: var(--surface-300);
}

.vas-menu .activeClass .labelName {
    color: var(--primary-600) !important;
    font-weight: 600;
}

.dark .vas-menu .activeClass .labelName {
    color: var(--primary-400) !important;
}

/* Header styling */
.vas-menu .vas-header {
    border-bottom: 1px solid var(--surface-200);
    margin-bottom: 0.5rem;
}

.dark .vas-menu .vas-header {
    border-bottom-color: var(--surface-700);
}

/* Footer styling */
.vas-menu .vas-footer {
    border-top: 1px solid var(--surface-200);
    margin-top: auto;
}

.dark .vas-menu .vas-footer {
    border-top-color: var(--surface-700);
}

/* Bottom mini menu button */
.vas-menu .bottomBtn {
    background-color: var(--surface-100) !important;
    border-top: 1px solid var(--surface-200);
}

.dark .vas-menu .bottomBtn {
    background-color: var(--surface-800) !important;
    border-top-color: var(--surface-700);
}

/* Scrollbar styling */
.vas-menu .menu-wraper::-webkit-scrollbar {
    width: 6px;
}

.vas-menu .menu-wraper::-webkit-scrollbar-track {
    background: transparent;
}

.vas-menu .menu-wraper::-webkit-scrollbar-thumb {
    background-color: var(--surface-300);
    border-radius: 3px;
}

.dark .vas-menu .menu-wraper::-webkit-scrollbar-thumb {
    background-color: var(--surface-600);
}

/* RTL adjustments */
.vas-menu[dir="rtl"] .label {
    flex-direction: row-reverse;
}

/* Children/submenu styling */
.vas-menu .items-container {
    background-color: var(--surface-50);
    border-radius: 0.5rem;
    margin: 4px 8px;
}

.dark .vas-menu .items-container {
    background-color: var(--surface-800);
}

/* Mini menu active indicator */
.vas-menu .miniActiveClass {
    position: relative;
}

.vas-menu .miniActiveClass::before {
    content: '';
    position: absolute;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 3px;
    height: 60%;
    background-color: var(--primary-500);
    border-radius: 3px 0 0 3px;
}

/* Transition animations */
.vas-menu .menu-item-base {
    transition: all 0.2s ease;
}

.vas-menu .menuExpanded > .items-container {
    animation: slideDown 0.2s ease;
}

@keyframes slideDown {
    from {
        opacity: 0;
        transform: translateY(-10px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>
