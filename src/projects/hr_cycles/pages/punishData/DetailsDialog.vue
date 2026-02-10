<template>
    <Dialog
        v-model:visible="dialogVisible"
        :header="'تفاصيل المخالفة'"
        :style="{ width: '50rem' }"
        :modal="true"
        @hide="handleClose"
    >
        <div class="flex flex-col gap-4 p-4" v-if="record">
            <div class="grid grid-cols-2 gap-4">
                <div class="field">
                    <label class="font-bold mb-2 block">اسم الطالب:</label>
                    <p class="text-lg">{{ record.empName }}</p>
                </div>
                <div class="field">
                    <label class="font-bold mb-2 block">رقم الطالب:</label>
                    <p class="text-lg">{{ record.emp_serial }}</p>
                </div>
                <div class="field">
                    <label class="font-bold mb-2 block">نوع المخالفة:</label>
                    <p class="text-lg">{{ record.crimeName }}</p>
                </div>
                <div class="field">
                    <label class="font-bold mb-2 block">رقم القرار:</label>
                    <p class="text-lg">{{ record.decisionNumber || '-' }}</p>
                </div>
            </div>
            
            <div class="field">
                <label class="font-bold mb-2 block">تفاصيل المخالفة:</label>
                <div class="p-3 bg-gray-50 rounded-lg">
                    <p class="text-lg leading-relaxed">{{ record.crimeTxt }}</p>
                </div>
            </div>
            
            <div class="field">
                <label class="font-bold mb-2 block">الإجراء المتخذ:</label>
                <div class="p-3 bg-blue-50 rounded-lg">
                    <p class="text-lg leading-relaxed">{{ record.actionTxt }}</p>
                </div>
            </div>
            
            <div class="grid grid-cols-2 gap-4">
                <div class="field">
                    <label class="font-bold mb-2 block">تاريخ الإجراء:</label>
                    <p class="text-lg">{{ formatDate(record.actionDate) }}</p>
                </div>
                <div class="field">
                    <label class="font-bold mb-2 block">الحالة:</label>
                    <span 
                        :class="getStatusClass(record)"
                        class="px-3 py-1 rounded-full text-sm font-medium"
                    >
                        {{ record.status}}
                    </span>
                </div>
            </div>
            
            <!-- Cancellation Details -->
            <div v-if="record.isCanceled" class="field">
                <label class="font-bold mb-2 block text-red-600">تفاصيل الرفع:</label>
                <div class="p-3 bg-red-50 rounded-lg">
                    <div class="grid grid-cols-2 gap-4">
                        <div v-if="record.cancelDate">
                            <label class="font-medium">تاريخ الرفع:</label>
                            <p>{{ formatDate(record.cancelDate) }}</p>
                        </div>
                        <div v-if="record.cancelKararNo">
                            <label class="font-medium">رقم قرار الرفع:</label>
                            <p>{{ record.cancelKararNo }}</p>
                        </div>
                        <div v-if="record.cancelKararDate">
                            <label class="font-medium">تاريخ قرار الرفع:</label>
                            <p>{{ formatDate(record.cancelKararDate) }}</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Settlement Details -->
            <div v-if="record.isSettled" class="field">
                <label class="font-bold mb-2 block text-green-600">تفاصيل التعديل:</label>
                <div class="p-3 bg-green-50 rounded-lg">
                    <div v-if="record.settledDate">
                        <label class="font-medium">تاريخ التعديل:</label>
                        <p>{{ formatDate(record.settledDate) }}</p>
                    </div>
                </div>
            </div>
        </div>
        <div class="flex justify-end">
            <Button
                label="إغلاق"
                @click="handleClose"
                severity="secondary"
            >
                <template #icon>
                    <X class="w-4 h-4" />
                </template>
            </Button>
        </div>
    </Dialog>
</template>

<script setup>
import { watch, ref } from 'vue';

const props = defineProps({
    visible: {
        type: Boolean,
        default: false
    },
    record: {
        type: Object,
        default: null
    }
});

const emit = defineEmits(['update:visible', 'close']);

const dialogVisible = ref(props.visible);

// Watch for prop changes
watch(() => props.visible, (newValue) => {
    dialogVisible.value = newValue;
});

// Utility functions
const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-EG');
};

const getStatusClass = (record) => {
    if (record.isCanceled) return 'bg-red-100 text-red-800';
    if (record.isSettled) return 'bg-green-100 text-green-800';
    return 'bg-blue-100 text-blue-800';
};

const handleClose = () => {
    dialogVisible.value = false;
    emit('close');
};
</script>
