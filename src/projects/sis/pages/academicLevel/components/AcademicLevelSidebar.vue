<template>
    <div class="flex flex-col gap-4 w-full h-full border-e border-surface-200 dark:border-surface-700 pe-4">
        <!-- Search -->
        <SearchField v-model="internalSearch" :placeholder="$t('sis.academicLevelResult.filters.search')" />

        <!-- Tree -->
        <div class="grow overflow-y-auto">
            <Tree
                v-model:expandedKeys="internalExpandedKeys"
                v-model:selectionKeys="internalSelectionKeys"
                :value="filteredLevels"
                @node-select="onNodeSelect"
                @node-unselect="onNodeUnselect"
                selectionMode="single"
                class="w-full !border-none !p-0"
            >
                <template #default="slotProps">
                    <div class="flex items-center gap-2 py-1">
                        <GraduationCap 
                            class="w-4 h-4" 
                            :class="internalSelectionKeys[slotProps.node.key] ? 'text-white' : 'text-surface-500'" 
                        />
                        <span 
                            class="text-sm"
                            :class="internalSelectionKeys[slotProps.node.key] ? 'font-semibold text-white' : 'text-surface-700 dark:text-surface-200'"
                        >
                            {{ slotProps.node.label }}
                        </span>
                    </div>
                </template>
            </Tree>
        </div>

        <!-- Add Main Level Button -->
        <Button 
            class="w-full justify-center gap-2" 
            text  
            @click="$emit('add-main-level')"
        >
            <Plus class="w-4 h-4" />
            <span>{{ $t("sis.academicLevel.addMainLevel") }}</span>
        </Button>
    </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';

const props = defineProps({
    academicLevels: {
        type: Array,
        required: true,
        default: () => []
    },
    selectedKey: {
        type: [String, Number],
        default: null
    }
});

const emit = defineEmits(['node-select', 'node-unselect', 'add-main-level', 'search-change']);

const internalSearch = ref("");
const internalExpandedKeys = ref({});
const internalSelectionKeys = ref({});

// Watch for selection prop changes to update tree selection
watch(() => props.selectedKey, (newKey) => {
    if (newKey) {
        internalSelectionKeys.value = { [newKey]: true };
        // Auto-expand parent logic could go here if we had parent linkage
    } else {
        internalSelectionKeys.value = {};
    }
}, { immediate: true });

// Filter logic
const filteredLevels = computed(() => {
    const searchTerm = internalSearch.value.toLowerCase().trim();
    if (!searchTerm) {
        return props.academicLevels;
    }

    const filterNodes = (nodes) => {
        return nodes
            .map((node) => {
                const matchesSearch = node.label.toLowerCase().includes(searchTerm);
                const filteredChildren = node.children ? filterNodes(node.children) : [];

                if (matchesSearch || filteredChildren.length > 0) {
                    return {
                        ...node,
                        children: filteredChildren,
                        expanded: true // Expand on search match
                    };
                }
                return null;
            })
            .filter(Boolean);
    };

    return filterNodes(props.academicLevels);
});

// Sync expanded keys when searching to ensure matches are visible
watch(filteredLevels, (newVal) => {
    if (internalSearch.value) {
        // Recursively collect all keys to expand
        const collectKeys = (nodes) => {
            let keys = {};
            nodes.forEach(node => {
                keys[node.key] = true;
                if (node.children) {
                    Object.assign(keys, collectKeys(node.children));
                }
            });
            return keys;
        };
        internalExpandedKeys.value = collectKeys(newVal);
    }
});

const onNodeSelect = (node) => {
    emit('node-select', node);
};

const onNodeUnselect = (node) => {
    emit('node-unselect', node);
};
</script>
