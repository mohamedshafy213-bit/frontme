<template>
    <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-5">
        <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-lg text-surface-900 dark:text-surface-0">{{ t("sis.auditDashboard.charts.integrityAlerts") }}</h3>
        </div>
        
        <div class="space-y-4">
            <div v-for="(alert, index) in alerts" :key="index" 
                class="p-4 rounded-lg border-l-4 flex items-start gap-4"
                :class="getAlertClass(alert.severity)"
            >
                <div class="mt-1">
                    <AlertTriangle v-if="alert.severity === 'Critical'" class="w-5 h-5 text-red-500" />
                    <AlertCircle v-else-if="alert.severity === 'Warning'" class="w-5 h-5 text-orange-500" />
                    <Info v-else class="w-5 h-5 text-blue-500" />
                </div>
                <div class="flex-1">
                    <div class="flex items-center justify-between mb-1">
                        <h4 class="font-bold text-surface-900 dark:text-surface-0">{{ alert.alertType }}</h4>
                         <span class="text-xs font-bold px-2 py-1 rounded bg-white dark:bg-surface-800 shadow-sm">
                            {{ alert.count }}
                        </span>
                    </div>
                    <p class="text-sm text-surface-600 dark:text-surface-300">{{ alert.description }}</p>
                </div>
            </div>
            
            <div v-if="!alerts.length" class="text-center py-8 text-surface-500">
                {{ t("sis.auditDashboard.noAlerts") }}
            </div>
        </div>
    </div>
</template>

<script setup>
const props = defineProps({
    alerts: {
        type: Array,
        default: () => []
    }
});

const { t } = useI18n();

const getAlertClass = (severity) => {
    switch(severity) {
        case 'Critical': return 'bg-red-50 dark:bg-red-900/10 border-red-500';
        case 'Warning': return 'bg-orange-50 dark:bg-orange-900/10 border-orange-500';
        default: return 'bg-blue-50 dark:bg-blue-900/10 border-blue-500';
    }
};
</script>
