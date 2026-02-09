<template>
    <div 
        class="bg-white dark:bg-surface-900 rounded-xl border transition-all duration-300 overflow-hidden group"
        :class="[
            isExpanded ? 'border-primary-200 dark:border-primary-800 shadow-md ring-1 ring-primary-100 dark:ring-primary-900' : 'border-surface-200 dark:border-surface-700 shadow-sm hover:shadow hover:border-surface-300 dark:hover:border-surface-600'
        ]"
    >
        <!-- Card Header (Always Visible) -->
        <div 
            class="p-3 flex items-center justify-between cursor-pointer select-none"
            @click="toggleExpand"
        >
            <div class="flex items-center gap-4">
                <!-- Status Icon/Badge -->
                <div 
                    class="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                    :class="getStatusColorClasses(iteration)"
                >
                    <Calendar class="w-5 h-5" />
                </div>
                
                <div class="flex flex-col gap-0.5">
                    <div class="flex items-center gap-2">
                        <h3 class="font-semibold text-surface-900 dark:text-surface-100 text-lg leading-tight">
                            {{ iteration.name }}
                        </h3>
                        <!-- Optional: Active badge next to title -->
                        <span v-if="isActiveIteration(iteration)" class="w-2 h-2 rounded-full bg-green-500"></span>
                    </div>
                    <div class="flex items-center gap-2 text-sm text-surface-500 dark:text-surface-400">
                        <span>{{ iteration.startDate || 'No start date' }}</span>
                        <ArrowRight class="w-3 h-3 opacity-50" />
                        <span>{{ iteration.endDate || 'No end date' }}</span>
                    </div>
                </div>
            </div>

            <div class="flex items-center gap-3">
                <!-- Status Badge (Text) -->
                <span 
                    class="px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider"
                    :class="getStatusBadgeClasses(iteration)"
                >
                    {{ getStatusLabel(iteration) }}
                </span>

                <!-- Expand Chevron -->
                <button 
                    class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-100 dark:hover:bg-surface-800 transition-transform duration-200"
                    :class="{'rotate-180': isExpanded}"
                >
                    <ChevronDown class="w-5 h-5 text-surface-400" />
                </button>
            </div>
        </div>

        <!-- Expanded Content -->
        <div 
            v-if="isExpanded"
            class="border-t border-surface-100 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-950/30"
        >
            <!-- Content Header/Tabs -->
            <div class="px-5 py-3 flex items-center justify-between border-b border-surface-100 dark:border-surface-800">
                <div class="flex items-center gap-1 bg-surface-200/50 dark:bg-surface-800/50 p-1 rounded-lg">
                    <button 
                        v-for="tab in tabs" 
                        :key="tab.value"
                        class="px-4 py-1.5 rounded-md text-sm font-medium transition-all"
                        :class="activeTab === tab.value ? 'bg-white dark:bg-surface-900 text-primary-700 dark:text-primary-400 shadow-sm' : 'text-surface-500 hover:text-surface-700 dark:hover:text-surface-300'"
                        @click="activeTab = tab.value"
                    >
                        {{ tab.label }}
                    </button>
                </div>

                <div class="flex items-center gap-2">
                     <Button 
                        v-if="activeTab === 'semesters'"
                        size="small" 
                        severity="secondary" 
                        outlined 
                        class="gap-2 h-8"
                        @click="$emit('add-semester', iteration)"
                    >
                        <Plus class="w-3 h-3" />
                        <span>{{ $t("sis.academicLevel.addSemester") }}</span>
                    </Button>
                    <Button 
                        v-if="activeTab === 'sections'"
                        size="small" 
                        severity="secondary" 
                        outlined 
                        class="gap-2 h-8"
                        @click="$emit('add-section', iteration)"
                    >
                        <Plus class="w-3 h-3" />
                        <span>{{ $t("sis.academicLevel.addSection") }}</span>
                    </Button>
                </div>
            </div>

            <!-- Tab Content Area -->
            <div class="p-5">
                <slot name="content" :activeTab="activeTab"></slot>
                
                <!-- Action Footer -->
                <div class="mt-6 flex justify-end items-center gap-2 pt-4 border-t border-surface-200 dark:border-surface-700 border-dashed">
                     <Button 
                        text
                        severity="secondary"
                        size="small"
                        @click.stop="$emit('edit', iteration)"
                    >
                        <span class="text-blue-500">{{ $t('sis.academicLevel.editIteration') }}</span>
                        <Pencil class="w-4 h-4 mr-2" />
                    </Button>
                     <Button 
                        text
                        severity="danger"
                        size="small"
                        @click.stop="$emit('delete', iteration)"
                    >
                        <span class="text-red-500">{{ $t('sis.academicLevel.deleteIteration') }}</span>
                        <Trash class="w-4 h-4 mr-2 text-red-500" />
                    </Button>
                    <div class="w-px h-4 bg-surface-300 dark:bg-surface-700 mx-1"></div>
                    <Button 
                        class="bg-blue-600 hover:bg-blue-700 border-none text-white font-medium shadow-sm hover:shadow"
                        size="small"
                        @click.stop="$emit('enroll', iteration)"
                    >
                        <UserPlus class="w-4 h-4 mr-2" />
                        {{ $t("sis.academicLevel.enrollStudents") }}
                        <span class="ml-1 opacity-80 text-xs bg-white/20 px-1.5 rounded-full" v-if="studentCount(iteration)">{{ studentCount(iteration) }}</span>
                    </Button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed, ref, toRef } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
    iteration: {
        type: Object,
        required: true
    },
    isExpanded: {
        type: Boolean,
        default: false
    }
});

const emit = defineEmits(['toggle-expand', 'edit', 'delete', 'enroll', 'add-semester', 'add-section']);
const { t } = useI18n();

const activeTab = ref('semesters');

const tabs = computed(() => [
    { label: t('sis.academicLevel.semesters'), value: 'semesters' },
    { label: t('sis.academicLevel.sections'), value: 'sections' }
]);

const toggleExpand = () => {
    emit('toggle-expand', props.iteration.id);
};

const isActiveIteration = (iter) => {
    // Simple logic: if current date is within range
    // Real logic might depend on backend flags
    return true; 
};

// Helpers for styling
const getStatusColorClasses = (iter) => {
    if (isActiveIteration(iter)) return 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400';
    return 'bg-surface-100 text-surface-500 dark:bg-surface-800 dark:text-surface-400';
};

const getStatusBadgeClasses = (iter) => {
    if (isActiveIteration(iter)) return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
    return 'bg-surface-100 text-surface-600 dark:bg-surface-800 dark:text-surface-400';
};

const getStatusLabel = (iter) => {
    return isActiveIteration(iter) ? t('sis.gradeScaleItem.active') : t('sis.gradeScaleItem.inactive');
};

const studentCount = (iter) => {
    // This prop might not exist on iteration object directly yet, placeholder
    return null;
}
</script>
