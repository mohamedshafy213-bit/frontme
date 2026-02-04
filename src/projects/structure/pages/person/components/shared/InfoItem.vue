<template>
    <div class="flex flex-col gap-1">
        <!-- Label -->
        <label class="text-surface-500 dark:text-surface-400 text-xs font-medium uppercase tracking-wide">
            {{ label }}
        </label>
        <!-- Value -->
        <div v-if="href" class="flex items-center gap-2 group cursor-pointer" @click="handleClick">
            <component :is="valueIcon" v-if="valueIcon"
                class="w-4 h-4 text-surface-400 group-hover:text-primary-500 transition-colors" />
            <a :href="href"
                class="text-surface-900 dark:text-surface-200 text-base font-normal hover:text-primary-500 transition-colors underline decoration-dashed decoration-surface-300 underline-offset-4">
                {{ value }}
            </a>
        </div>
        <p v-else-if="isBold" class="text-surface-900 dark:text-surface-200 text-base font-bold">
            {{ value }}
        </p>
        <p v-else-if="isLarge" class="text-surface-900 dark:text-surface-100 text-2xl font-bold">
            {{ value }}
        </p>
        <p v-else class="text-surface-900 dark:text-surface-200 text-base font-normal">
            {{ displayValue }}
        </p>
        <!-- Badge slot -->
        <slot name="badge"></slot>
        <!-- Progress bar -->
        <div v-if="showProgress" class="mt-1">
            <div class="w-full bg-surface-100 dark:bg-surface-700 rounded-full h-2.5">
                <div class="bg-primary-500 h-2.5 rounded-full transition-all" :style="{ width: progressPercent + '%' }">
                </div>
            </div>
            <div class="flex justify-between mt-1">
                <span class="text-xs text-surface-500">{{ progressCurrent }} {{ progressLabel }}</span>
                <span class="text-xs text-surface-500">{{ progressTotal }} {{ progressTotalLabel }}</span>
            </div>
        </div>
    </div>
</template>

<script setup>
const props = defineProps({
    label: {
        type: String,
        required: true,
    },
    value: {
        type: [String, Number],
        default: '',
    },
    href: {
        type: String,
        default: null,
    },
    valueIcon: {
        type: [String, Object, Function],
        default: null,
    },
    isBold: {
        type: Boolean,
        default: false,
    },
    isLarge: {
        type: Boolean,
        default: false,
    },
    isMasked: {
        type: Boolean,
        default: false,
    },
    maskChar: {
        type: String,
        default: '•',
    },
    showProgress: {
        type: Boolean,
        default: false,
    },
    progressCurrent: {
        type: Number,
        default: 0,
    },
    progressTotal: {
        type: Number,
        default: 100,
    },
    progressLabel: {
        type: String,
        default: '',
    },
    progressTotalLabel: {
        type: String,
        default: '',
    },
});

const displayValue = computed(() => {
    if (props.isMasked && props.value) {
        const str = String(props.value);
        const visibleChars = str.slice(-4);
        const maskedPart = props.maskChar.repeat(Math.max(0, str.length - 4));
        return maskedPart + visibleChars;
    }
    return props.value;
});

const progressPercent = computed(() => {
    if (props.progressTotal === 0) return 0;
    return Math.min(100, (props.progressCurrent / props.progressTotal) * 100);
});

const handleClick = (e) => {
    if (props.href && !props.href.startsWith('mailto:') && !props.href.startsWith('tel:')) {
        e.preventDefault();
    }
};
</script>
