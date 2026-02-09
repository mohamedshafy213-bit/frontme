<template>
    <div class="enrollment-attachment-card">

        <!-- Loading State -->
        <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div v-for="i in 6" :key="i"
                class="h-36 rounded-xl bg-surface-100 dark:bg-surface-800 animate-pulse">
            </div>
        </div>

        <!-- Attachment Type Cards Grid -->
        <div v-else-if="attachmentTypes.length > 0"
            class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div v-for="type in attachmentTypes" :key="type.id"
                class="attachment-type-card group relative rounded-xl transition-all duration-200"
                :class="getCardClass(type)">

                <!-- Uploaded State -->
                <template v-if="getAttachmentForType(type)">
                    <div class="p-4 flex flex-col items-center text-center gap-2">
                        <!-- Status Icon -->
                        <div class="relative">
                            <div
                                class="w-12 h-12 rounded-xl flex items-center justify-center"
                                :class="getIconBgClass(type)">
                                <component :is="getDocIcon(type)" class="w-6 h-6 text-white" />
                            </div>
                            <div
                                class="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center ring-2 ring-white dark:ring-surface-900">
                                <Check class="w-3 h-3 text-white" />
                            </div>
                        </div>

                        <!-- Type Name -->
                        <span class="text-xs font-medium text-surface-700 dark:text-surface-300 line-clamp-2 leading-snug">
                            {{ locale === 'ar' ? type.nameAr : type.nameEn }}
                        </span>

                        <!-- Extension Badge -->
                        <span
                            class="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-surface-100 dark:bg-surface-800 text-surface-500">
                            {{ getAttachmentForType(type)?.extension?.replace('.', '') || '—' }}
                        </span>
                    </div>

                    <!-- Hover Actions -->
                    <div
                        class="absolute inset-0 rounded-xl bg-surface-900/80 dark:bg-surface-950/85 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center gap-2">
                        <button @click="previewAttachment(getAttachmentForType(type))"
                            class="w-8 h-8 rounded-lg bg-white/90 dark:bg-surface-700 flex items-center justify-center hover:bg-primary-500 hover:text-white transition-colors"
                            :title="$t('structure.person.previewAttachment')">
                            <Eye class="w-4 h-4" />
                        </button>
                        <button @click="downloadFile(getAttachmentForType(type))"
                            class="w-8 h-8 rounded-lg bg-white/90 dark:bg-surface-700 flex items-center justify-center hover:bg-primary-500 hover:text-white transition-colors"
                            :title="$t('structure.person.downloadAttachment')">
                            <Download class="w-4 h-4" />
                        </button>
                        <button v-if="!readOnly" @click="deleteFile(getAttachmentForType(type))"
                            class="w-8 h-8 rounded-lg bg-white/90 dark:bg-surface-700 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors"
                            :title="$t('structure.person.deleteAttachment')">
                            <Trash class="w-4 h-4" />
                        </button>
                    </div>
                </template>

                <!-- Empty State -->
                <template v-else>
                    <div class="p-4 flex flex-col items-center text-center gap-2 cursor-pointer"
                        @click="!readOnly && triggerUpload(type)">
                        <!-- Placeholder Icon -->
                        <div
                            class="w-12 h-12 rounded-xl border-2 border-dashed border-surface-300 dark:border-surface-600 flex items-center justify-center group-hover:border-primary-400 dark:group-hover:border-primary-500 transition-colors">
                            <Plus
                                class="w-5 h-5 text-surface-400 dark:text-surface-500 group-hover:text-primary-500 transition-colors" />
                        </div>

                        <!-- Type Name -->
                        <span class="text-xs font-medium text-surface-500 dark:text-surface-400 line-clamp-2 leading-snug">
                            {{ locale === 'ar' ? type.nameAr : type.nameEn }}
                        </span>

                        <!-- Upload hint -->
                        <span v-if="!readOnly"
                            class="text-[10px] text-primary-500 dark:text-primary-400 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                            {{ $t('structure.person.addAttachment') }}
                        </span>
                    </div>
                </template>
            </div>
        </div>

        <!-- No Types Configured -->
        <div v-else class="text-center py-8">
            <Paperclip class="w-10 h-10 text-surface-300 dark:text-surface-600 mx-auto mb-3" />
            <p class="text-sm text-surface-500 dark:text-surface-400">
                {{ $t('structure.person.noAttachmentTypes') }}
            </p>
        </div>

        <!-- Hidden File Input -->
        <input ref="fileInput" type="file" class="hidden"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.bmp,.webp,.svg"
            @change="handleFileSelect" />

        <!-- Preview Dialog -->
        <Dialog v-model:visible="previewVisible" :header="previewFile?.typeName || ''" modal
            :style="{ width: '90vw', maxWidth: '1000px' }">
            <div class="preview-container" style="min-height: 400px;">
                <img v-if="previewFile && !previewFile.isPdf"
                    :src="getFileUrl(previewFile.id)"
                    class="max-w-full max-h-[65vh] mx-auto rounded-lg" />
                <iframe v-else-if="previewFile && previewFile.isPdf"
                    :src="getFileUrl(previewFile.id)"
                    class="w-full h-[65vh] border-0 rounded-lg">
                </iframe>
                <div v-else class="flex items-center justify-center h-48 text-surface-500">
                    {{ $t('structure.person.previewNotAvailable') }}
                </div>
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { usePersonUniversityAttachmentStore } from "@/projects/structure/stores/personUniversityAttachmentStore";

const props = defineProps({
    enrollmentId: {
        type: Number,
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
        return 'border border-green-200 dark:border-green-800/40 bg-green-50/50 dark:bg-green-900/10 hover:shadow-md';
    }
    return 'border border-dashed border-surface-200 dark:border-surface-700 bg-surface-0 dark:bg-surface-900 hover:border-primary-300 dark:hover:border-primary-600 hover:bg-primary-50/30 dark:hover:bg-primary-900/10';
};

const triggerUpload = (type) => {
    selectedType.value = type;
    fileInput.value?.click();
};

const handleFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file || !selectedType.value || !props.enrollmentId) return;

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
            props.enrollmentId,
            file,
            selectedType.value.id
        );
        toast.add({
            severity: "success",
            summary: t("success"),
            detail: t("structure.person.attachmentUploaded"),
            life: 3000,
        });
    } catch (error) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("structure.person.attachmentError"),
            life: 3000,
        });
    } finally {
        event.target.value = "";
        selectedType.value = null;
    }
};

const downloadFile = async (attachment) => {
    try {
        await attachmentStore.downloadAttachment(attachment.id, attachment.fileName || `attachment${attachment.extension}`);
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
        await attachmentStore.deleteAttachment(attachment.id, props.enrollmentId);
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
    if (props.enrollmentId) {
        await attachmentStore.fetchAttachmentsByPersonId(props.enrollmentId);
    }
};

watch(() => props.enrollmentId, async (newId) => {
    if (newId) {
        await attachmentStore.fetchAttachmentsByPersonId(newId);
    } else {
        attachmentStore.clearAttachments();
    }
});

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

.attachment-type-card:nth-child(1) { animation-delay: 0.03s; }
.attachment-type-card:nth-child(2) { animation-delay: 0.06s; }
.attachment-type-card:nth-child(3) { animation-delay: 0.09s; }
.attachment-type-card:nth-child(4) { animation-delay: 0.12s; }
.attachment-type-card:nth-child(5) { animation-delay: 0.15s; }
.attachment-type-card:nth-child(6) { animation-delay: 0.18s; }

.line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
</style>
