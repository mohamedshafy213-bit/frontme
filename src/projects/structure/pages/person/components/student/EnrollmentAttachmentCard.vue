<template>
    <div class="enrollment-attachment-card">

        <!-- Loading State -->
        <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div v-for="i in 6" :key="i" class="h-48 rounded-2xl bg-surface-100 dark:bg-surface-800 animate-pulse">
            </div>
        </div>

        <!-- Attachment Type Cards Grid -->
        <div v-else-if="attachmentTypes.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div v-for="type in attachmentTypes" :key="type.id"
                class="attachment-type-card group relative flex flex-col h-full rounded-2xl transition-all duration-300 overflow-hidden"
                :class="getCardClass(type)">

                <!-- Uploaded State -->
                <template v-if="getAttachmentForType(type)">
                    <!-- Card Body -->
                    <div class="flex-1 p-5 flex flex-col items-center text-center gap-3">
                        <!-- Status Icon with Glow -->
                        <div class="relative group-hover:scale-105 transition-transform duration-300">
                            <div class="w-14 h-14 rounded-2xl shadow-lg flex items-center justify-center transition-all duration-300"
                                :class="getIconBgClass(type)">
                                <component :is="getDocIcon(type)" class="w-7 h-7 text-white" />
                            </div>
                            <!-- Success Checkmark -->
                            <div
                                class="absolute -top-1.5 -right-1.5 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center ring-2 ring-white dark:ring-surface-900 shadow-sm z-10">
                                <Check class="w-3.5 h-3.5 text-white stroke-[3]" />
                            </div>
                        </div>

                        <!-- Type Name -->
                        <div class="flex flex-col gap-1 w-full">
                            <span
                                class="text-sm font-semibold text-surface-900 dark:text-surface-100 line-clamp-2 leading-tight tracking-tight">
                                {{ locale === 'ar' ? type.nameAr : type.nameEn }}
                            </span>

                            <!-- Metadata Badge -->
                            <div class="flex justify-center mt-1">
                                <span
                                    class="bg-surface-100 dark:bg-surface-800 text-surface-500 dark:text-surface-400 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full tracking-wider border border-surface-200 dark:border-surface-700">
                                    {{ getAttachmentForType(type)?.extension?.replace('.', '') || 'FILE' }}
                                </span>
                            </div>
                        </div>
                    </div>

                    <!-- Permanent Action Bar (New UX) -->
                    <div
                        class="h-12 border-t border-surface-200 dark:border-surface-700/50 bg-surface-50 dark:bg-surface-800/50 flex divide-x divide-surface-200 dark:divide-surface-700/50 rtl:divide-x-reverse backdrop-blur-sm">

                        <!-- Preview Action -->
                        <button @click="previewAttachment(getAttachmentForType(type))"
                            class="flex-1 flex items-center justify-center hover:bg-white dark:hover:bg-surface-700 text-surface-600 dark:text-surface-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors focus-visible:outline-primary-500 group/btn relative"
                            :title="$t('structure.person.previewAttachment')">
                            <Eye class="w-4 h-4" />
                            <span class="sr-only">{{ $t('structure.person.previewAttachment') }}</span>
                        </button>

                        <!-- Download Action -->
                        <button @click="downloadFile(getAttachmentForType(type))"
                            class="flex-1 flex items-center justify-center hover:bg-white dark:hover:bg-surface-700 text-surface-600 dark:text-surface-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors focus-visible:outline-primary-500 group/btn relative"
                            :title="$t('structure.person.downloadAttachment')">
                            <Download class="w-4 h-4" />
                            <span class="sr-only">{{ $t('structure.person.downloadAttachment') }}</span>
                        </button>

                        <!-- Delete Action -->
                        <button v-if="!readOnly" @click="deleteFile(getAttachmentForType(type))"
                            class="flex-1 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-900/20 text-surface-600 dark:text-surface-400 hover:text-red-600 dark:hover:text-red-400 transition-colors focus-visible:outline-red-500 group/btn relative"
                            title="Delete" :aria-label="$t('structure.person.deleteAttachment')">
                            <Trash class="w-4 h-4" />
                        </button>
                    </div>
                </template>

                <!-- Empty State -->
                <template v-else>
                    <button
                        class="w-full h-full p-5 flex flex-col items-center justify-center text-center gap-3 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 rounded-2xl"
                        @click="!readOnly && triggerUpload(type)" :disabled="readOnly">

                        <!-- Placeholder Icon -->
                        <div
                            class="w-14 h-14 rounded-2xl border-2 border-dashed border-surface-300 dark:border-surface-600 flex items-center justify-center group-hover:border-primary-500 dark:group-hover:border-primary-400 group-hover:bg-primary-50 dark:group-hover:bg-primary-900/20 transition-all duration-300">
                            <Plus
                                class="w-6 h-6 text-surface-400 dark:text-surface-500 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors" />
                        </div>

                        <!-- Label -->
                        <div class="flex flex-col gap-1">
                            <span
                                class="text-sm font-medium text-surface-600 dark:text-surface-300 group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors line-clamp-2 leading-tight">
                                {{ locale === 'ar' ? type.nameAr : type.nameEn }}
                            </span>
                            <span v-if="!readOnly"
                                class="text-xs text-primary-600 dark:text-primary-400 font-semibold opacity-80 group-hover:opacity-100 transition-opacity">
                                {{ $t('structure.person.addAttachment') }}
                            </span>
                        </div>
                    </button>
                </template>
            </div>
        </div>

        <!-- No Types Configured -->
        <div v-else
            class="text-center py-12 bg-surface-50 dark:bg-surface-900/50 rounded-2xl border border-dashed border-surface-200 dark:border-surface-700">
            <div
                class="w-16 h-16 bg-surface-100 dark:bg-surface-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Paperclip class="w-8 h-8 text-surface-400 dark:text-surface-500" />
            </div>
            <p class="text-base font-medium text-surface-600 dark:text-surface-300">
                {{ $t('structure.person.noAttachmentTypes') }}
            </p>
        </div>

        <!-- Hidden File Input -->
        <input ref="fileInput" type="file" class="hidden"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.bmp,.webp,.svg" @change="handleFileSelect" />

        <!-- Preview Dialog -->
        <Dialog v-model:visible="previewVisible" :header="previewFile?.typeName || ''">
            <div class="flex items-center justify-center p-4" style="min-height: 500px;">
                <img v-if="previewFile && !previewFile.isPdf" :src="previewFile.fileUrl"
                    class="max-w-full max-h-[75vh] object-contain rounded-lg shadow-lg" />
                <iframe v-else-if="previewFile && previewFile.isPdf" :src="previewFile.fileUrl"
                    class="w-full h-[75vh] border-0 rounded-lg shadow-lg bg-white">
                </iframe>
                <div v-else class="flex flex-col items-center justify-center h-48 text-surface-500 gap-3">
                    <FileQuestion class="w-12 h-12 opacity-50" />
                    <span>{{ $t('structure.person.previewNotAvailable') }}</span>
                </div>
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { usePersonUniversityAttachmentStore } from "@/projects/structure/stores/personUniversityAttachmentStore";

const props = defineProps({
    student: {
        type: Object,
        default: null,
    },
    readOnly: {
        type: Boolean,
        default: false,
    },
});

const { t, locale } = useI18n();
const toast = useToast();
const attachmentStore = usePersonUniversityAttachmentStore();

const fileInput = ref(null);
const selectedType = ref(null);
const previewVisible = ref(false);
const previewFile = ref(null);

const attachmentTypes = computed(() => attachmentStore.attachmentTypes);
const attachments = computed(() => attachmentStore.attachments);
const loading = computed(() => attachmentStore.loading || attachmentStore.typesLoading);

const uploadedCount = computed(() => {
    return attachmentTypes.value.filter(type => getAttachmentForType(type)).length;
});

const getAttachmentForType = (type) => {
    return attachments.value.find(a => a.attachmentId === type.id);
};

const iconColors = [
    'bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500',
    'bg-rose-500', 'bg-cyan-500', 'bg-indigo-500', 'bg-teal-500',
    'bg-orange-500', 'bg-pink-500',
];

const getIconBgClass = (type) => {
    const idx = attachmentTypes.value.indexOf(type) % iconColors.length;
    return iconColors[idx];
};

const getDocIcon = (type) => {
    const code = type.code?.toLowerCase();
    if (code?.includes('id') || code?.includes('national')) return 'FileDigit';
    if (code?.includes('passport')) return 'BookOpen';
    if (code?.includes('cert') || code?.includes('degree')) return 'Award';
    if (code?.includes('cv') || code?.includes('resume')) return 'UserCheck';
    if (code?.includes('military')) return 'Shield';
    return 'FileText';
};

const getCardClass = (type) => {
    const hasFile = !!getAttachmentForType(type);
    if (hasFile) {
        return 'bg-surface-0 dark:bg-surface-900 shadow-sm border border-surface-200 dark:border-surface-700 hover:shadow-md hover:border-surface-300 dark:hover:border-surface-600';
    }
    return 'bg-transparent border-2 border-dashed border-surface-200 dark:border-surface-700/50 hover:border-primary-400 dark:hover:border-primary-600 hover:bg-surface-0 dark:hover:bg-surface-800/50';
};

const triggerUpload = (type) => {
    selectedType.value = type;
    fileInput.value?.click();
};

const handleFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file || !selectedType.value) return;

    const maxSize = 20 * 1024 * 1024;
    if (file.size > maxSize) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("structure.person.fileTooLarge", { name: file.name }),
            life: 5000,
        });
        event.target.value = "";
        return;
    }

    try {
        await attachmentStore.uploadAttachment(
            props.student.id,
            file,
            selectedType.value.id
        );

    } catch (error) {
        console.log(error);
    } finally {
        event.target.value = "";
        selectedType.value = null;
    }
};

const downloadFile = async (attachment) => {
    try {
        await attachmentStore.downloadAttachment(attachment);
    } catch (error) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("structure.person.downloadError"),
            life: 3000,
        });
    }
};

const deleteFile = async (attachment) => {
    const confirmed = window.confirm(t("structure.person.deleteAttachmentConfirm", { name: locale.value === 'ar' ? getTypeNameForAttachment(attachment) : getTypeNameForAttachment(attachment) }));
    if (!confirmed) return;

    try {
        await attachmentStore.deleteAttachment(attachment.id, props.student.id);
        toast.add({
            severity: "success",
            summary: t("success"),
            detail: t("structure.person.attachmentDeleted"),
            life: 3000,
        });
    } catch (error) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("structure.person.deleteError"),
            life: 3000,
        });
    }
};

const getTypeNameForAttachment = (attachment) => {
    const type = attachmentTypes.value.find(t => t.id === attachment.attachmentId);
    return type ? (locale.value === 'ar' ? type.nameAr : type.nameEn) : '';
};

const previewAttachment = (attachment) => {
    previewFile.value = {
        ...attachment,
        typeName: getTypeNameForAttachment(attachment),
    };
    previewVisible.value = true;
};

const getFileUrl = (attachmentId) => {
    return `${import.meta.env.VITE_ROOT_URL}/sis_api/PersonUniversityAttachment/${attachmentId}/download`;
};

const loadData = async () => {
    await attachmentStore.fetchAttachmentTypes();
    await attachmentStore.fetchAttachmentsByPersonId(props.student.id);

};


onMounted(() => {
    loadData();
});

onUnmounted(() => {
    attachmentStore.clearAttachments();
});
</script>

<style scoped>
.attachment-type-card {
    will-change: transform;
    min-height: 120px;
}

@keyframes cardFadeIn {
    from {
        opacity: 0;
        transform: translateY(8px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.attachment-type-card {
    animation: cardFadeIn 0.25s ease-out forwards;
}

.attachment-type-card:nth-child(1) {
    animation-delay: 0.03s;
}

.attachment-type-card:nth-child(2) {
    animation-delay: 0.06s;
}

.attachment-type-card:nth-child(3) {
    animation-delay: 0.09s;
}

.attachment-type-card:nth-child(4) {
    animation-delay: 0.12s;
}

.attachment-type-card:nth-child(5) {
    animation-delay: 0.15s;
}

.attachment-type-card:nth-child(6) {
    animation-delay: 0.18s;
}

.line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
</style>
