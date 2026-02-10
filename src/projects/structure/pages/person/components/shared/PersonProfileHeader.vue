<template>
    <div
        class="bg-surface-0 dark:bg-surface-900 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 border border-surface-200 dark:border-surface-700 p-4 group">
        <div class="flex flex-col gap-4 md:flex-row md:justify-between md:items-center">
            <!-- Left: Avatar + Info -->
            <div class="flex gap-4 items-center">
                <Button
                class="size-12 min-h-max shrink-0 text-surface-900! dark:text-surface-0! bg-surface-0! dark:bg-surface-900! rounded-xl! shadow-sm border border-surface-200 dark:border-surface-700!"
                @click="goBack" v-tooltip.top="$t('structure.person.back')">
                <ArrowLeft class="rtl:rotate-180 w-5 h-5" />
                </Button>
                <!-- Avatar -->
                <div
                    class="relative bg-center bg-no-repeat aspect-square bg-cover rounded-full h-16 w-16 md:h-20 md:w-20 border-2 border-surface-0 dark:border-surface-800 shadow-sm shrink-0 overflow-hidden ring-1 ring-surface-200 dark:ring-surface-700">
                    <img v-if="person.imagePath" :src="person.imagePath" :alt="personName"
                        class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    <img v-else :src="emptyUserImg" :alt="personName"
                        class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                </div>
                <!-- Name & Info -->
                <div class="flex flex-col justify-center gap-1">
                    <h1
                        class="text-surface-900 dark:text-surface-0 text-xl md:text-2xl font-bold leading-tight tracking-tight">
                        {{ personName }}
                    </h1>
                    <div class="flex flex-wrap items-center gap-2">
                        <div
                            class="flex items-center gap-1.5 text-surface-500 text-xs md:text-sm font-normal leading-normal px-1.5 py-0.5 rounded-md bg-surface-50 dark:bg-surface-800/50">
                            <span>{{ $t('structure.person.nationalId') }}:</span>
                            <span class="text-primary-600 dark:text-primary-400 font-mono font-medium tracking-wide">{{
                                person.nationalId || person.code }}</span>
                        </div>


                    </div>
                </div>
            </div>
            <!-- Right: Action Buttons -->
            <div class="flex flex-col sm:flex-row w-full md:w-auto gap-2">
                <Button v-if="showEditButton" @click="$emit('edit')" outlined severity="secondary" size="small"
                    class="!px-3 !py-1.5 !rounded-lg hover:!bg-surface-100 dark:hover:!bg-surface-800 !border-surface-300 dark:!border-surface-600 text-sm">
                    <Pencil class="w-3.5 h-3.5 me-1.5" />
                    {{ $t('edit') }}
                </Button>
            </div>
        </div>
    </div>
</template>

<script setup>
import emptyUserImg from '@/assets/images/emptyUser.jpg';
const router = useRouter();
const route = useRoute();

const goBack = () => {
    // Get the current path and remove the last two segments (e.g., /view/123 or /edit/123)
    const pathSegments = route.path.split('/').filter(Boolean);
    // Remove the last two segments (action and id)
    const basePath = '/' + pathSegments.slice(0, -2).join('/');
    router.push(basePath);
};

const props = defineProps({
    person: {
        type: Object,
        required: true,
    },
    showEditButton: {
        type: Boolean,
        default: true,
    },
    showContactButton: {
        type: Boolean,
        default: true,
    },
    contactLabel: {
        type: String,
        default: null,
    },
    status: {
        type: String,
        default: 'active', // 'active', 'inactive', 'pending', 'enrolled', 'graduated'
    },
    statusLabel: {
        type: String,
        default: null,
    },
});

defineEmits(['edit', 'contact']);

const { t } = useI18n();

const personName = computed(() => {
    if (props.person.nameAr) return props.person.nameAr;
    const parts = [props.person.firstName, props.person.middleName, props.person.lastName].filter(Boolean);
    return parts.join(' ') || t('structure.person.person');
});

const statusBadgeClasses = computed(() => {
    const baseClasses = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset';
    const statusStyles = {
        active: 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-900/20 dark:text-green-400 dark:ring-green-400/30',
        enrolled: 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-900/20 dark:text-green-400 dark:ring-green-400/30',
        inactive: 'bg-surface-50 text-surface-600 ring-surface-500/20 dark:bg-surface-800 dark:text-surface-400 dark:ring-surface-400/30',
        pending: 'bg-yellow-50 text-yellow-700 ring-yellow-600/20 dark:bg-yellow-900/20 dark:text-yellow-400 dark:ring-yellow-400/30',
        graduated: 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-900/20 dark:text-blue-400 dark:ring-blue-400/30',
        suspended: 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-900/20 dark:text-red-400 dark:ring-red-400/30',
    };
    return `${baseClasses} ${statusStyles[props.status] || statusStyles.active}`;
});
</script>
