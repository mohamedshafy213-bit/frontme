<template>
    <div 
        v-if="selectedLevel"
        class="flex flex-col gap-4 w-full bg-white dark:bg-surface-900 p-6 border-b border-surface-200 dark:border-surface-700"
    >
        <div class="flex items-start justify-between">
            <div class="flex flex-col gap-1">
                <div class="flex items-center gap-3">
                    <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-50">
                        {{ selectedLevel.label }}
                    </h1>
                    <span 
                        class="px-2 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                    >
                        {{ $t(selectedLevel.data?.isActive ? 'sis.gradeScaleItem.active' : 'sis.gradeScaleItem.inactive') }}
                    </span>
                </div>
                
                <div class="flex items-center gap-2 text-surface-500 dark:text-surface-400 text-sm">
                    <span v-if="selectedLevel.data?.shortName" class="font-mono bg-surface-100 dark:bg-surface-800 px-1.5 py-0.5 rounded">
                        {{ selectedLevel.data.shortName }}
                    </span>
                    <span v-if="selectedLevel.data?.code">
                        • {{ selectedLevel.data.code }}
                    </span>
                </div>
            </div>

            <div class="flex items-center gap-2">
                <!-- Primary Action: Add Iteration -->
                <Button 
                    class="bg-primary-600 hover:bg-primary-700 border-none text-white font-medium px-4 py-2 gap-2 shadow-sm hover:shadow-md transition-all"
                    @click="$emit('add-iteration')"
                >
                    <Plus class="w-4 h-4" />
                    <span>{{ $t("sis.academicLevel.addIteration") }}</span>
                </Button>

                <!-- Actions Menu -->
                <Button 
                    type="button" 
                    icon="EllipsisVertical" 
                    text 
                    severity="secondary" 
                    @click="toggleMenu" 
                    aria-haspopup="true" 
                    aria-controls="level_menu"
                />
                <Menu ref="menu" id="level_menu" :model="menuItems" :popup="true" />
            </div>
        </div>

        <!-- Stats Row -->
        <div class="flex items-center gap-6 pt-2 border-t border-surface-100 dark:border-surface-800 mt-2">
            <div class="flex items-center gap-2">
                <Calendar class="w-4 h-4 text-surface-400" />
                <span class="text-sm font-medium text-surface-600 dark:text-surface-300">
                    {{ iterationsStats }}
                </span>
            </div>
            
            <div v-if="academicYear" class="flex items-center gap-2">
                <div class="w-1 h-1 rounded-full bg-surface-300 dark:bg-surface-600"></div>
                <span class="text-sm font-medium text-surface-500 dark:text-surface-400">
                    {{ $t('sis.academicLevelResult.academicYear') }}: {{ academicYearLabel }}
                </span>
            </div>
            <!-- Placeholder for Student Count if available in store later -->
            <!-- <div class="flex items-center gap-2">
                <Users class="w-4 h-4 text-surface-400" />
                <span class="text-sm font-medium text-surface-600 dark:text-surface-300">
                    {{ studentsCount }}
                </span>
            </div> -->
        </div>
    </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
    selectedLevel: {
        type: Object,
        default: null
    },
    iterationsCount: {
        type: Number,
        default: 0
    },
    academicYear: {
        type: Object,
        default: null
    }
});

const emit = defineEmits(['add-iteration', 'action-command']);
const { t } = useI18n();
const menu = ref();

const iterationsStats = computed(() => {
    return `${props.iterationsCount} ${t('sis.academicLevel.iterations')}`;
});

const academicYearLabel = computed(() => {
    if (!props.academicYear) return '';
    // Use title if available, otherwise construct from dates or fallback
    if (props.academicYear.title) return props.academicYear.title;
    
    // Fallback logic if title isn't direct property (based on user screenshot showing dates)
    const start = props.academicYear.startDate ? new Date(props.academicYear.startDate).toLocaleDateString() : '';
    const end = props.academicYear.endDate ? new Date(props.academicYear.endDate).toLocaleDateString() : '';
    
    if (start && end) {
        return `${start} - ${end}`;
    }
    
    return props.academicYear.name || '';
});

const menuItems = computed(() => [
    {
        label: t('sis.academicLevel.addSubLevel'),
        icon: 'Layers',
        command: () => emit('action-command', 'add-sub')
    },
    {
        label: t('sis.academicLevel.configureLevel'),
        icon: 'Settings',
        command: () => emit('action-command', 'configure')
    },
    {
        separator: true
    },
    {
        label: t('sis.item.editItem'),
        icon: 'Pencil',
        command: () => emit('action-command', 'edit')
    },
    {
        label: props.selectedLevel?.data?.isActive ? t('sis.academicLevel.deactivateLevel') : t('sis.academicLevel.activateLevel'),
        icon: props.selectedLevel?.data?.isActive ? 'CircleOff' : 'CheckCircle',
        command: () => emit('action-command', 'toggle-status'),
        class: props.selectedLevel?.data?.isActive ? 'text-orange-600' : 'text-green-600'
    },
    {
        separator: true
    },
    {
        label: t('sis.academicLevel.deleteLevel'),
        icon: 'Trash2',
        class: 'text-red-600',
        command: () => emit('action-command', 'delete')
    }
]);

const toggleMenu = (event) => {
    menu.value.toggle(event);
};
</script>
