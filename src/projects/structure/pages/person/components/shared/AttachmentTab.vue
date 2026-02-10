<template>
    <div class="attachment-tab">
        <!-- Upload Section -->
        <div v-if="!readOnly" class="upload-section mb-6">
            <div @drop.prevent="handleDrop" @dragover.prevent="isDragging = true"
                @dragleave.prevent="isDragging = false" @click="$refs.fileInput.click()" :class="[
                    'upload-zone',
                    'relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer',
                    isDragging
                        ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-950/20 scale-[1.02]'
                        : 'border-surface-300 dark:border-surface-700 hover:border-primary-400 dark:hover:border-primary-600 hover:bg-surface-50 dark:hover:bg-surface-900/50'
                ]">
                <div class="p-8 text-center">
                    <div class="flex justify-center mb-4">
                        <div :class="[
                            'w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300',
                            isDragging
                                ? 'bg-primary-500 scale-110'
                                : 'bg-surface-100 dark:bg-surface-800'
                        ]">
                            <Upload
                                :class="['w-8 h-8 transition-colors', isDragging ? 'text-white' : 'text-surface-600 dark:text-surface-400']" />
                        </div>
                    </div>
                    <h3 class="text-lg font-semibold text-surface-900 dark:text-surface-100 mb-2">
                        {{ $t('structure.person.dragDropFiles') }}
                    </h3>
                    <p class="text-sm text-surface-600 dark:text-surface-400 mb-1">
                        {{ $t('structure.person.supportedFormats') }}
                    </p>
                    <p class="text-xs text-surface-500 dark:text-surface-500">
                        {{ $t('structure.person.maxFileSize', { size: '20' }) }}
                    </p>
                </div>
                <input ref="fileInput" type="file" class="hidden"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.bmp,.webp,.svg" @change="handleFileSelect"
                    multiple />
            </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading && attachments.length === 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div v-for="i in 3" :key="i"
                class="attachment-skeleton rounded-xl overflow-hidden bg-surface-100 dark:bg-surface-800 h-48 animate-pulse">
                <div class="h-32 bg-surface-200 dark:bg-surface-700"></div>
                <div class="p-4 space-y-2">
                    <div class="h-4 bg-surface-200 dark:bg-surface-700 rounded w-3/4"></div>
                    attach <div class="h-3 bg-surface-200 dark:bg-surface-700 rounded w-1/2"></div>
                </div>
            </div>
        </div>

        <!-- Attachments Grid -->
        <div v-else-if="attachments.length > 0"
            class="attachments-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div v-for="attachment in attachments" :key="attachment.id"
                class="attachment-card group relative rounded-xl overflow-hidden bg-surface-0 dark:bg-surface-900 border border-surface-200 dark:border-surface-800 hover:shadow-lg hover:shadow-surface-900/10 dark:hover:shadow-black/20 transition-all duration-300 hover:-translate-y-1">
                <!-- Preview/Icon -->
                <div
                    class="attachment-preview relative h-32 bg-gradient-to-br from-surface-100 to-surface-200 dark:from-surface-800 dark:to-surface-900 flex items-center justify-center overflow-hidden">
                    <img v-if="isImage(attachment)" :src="getAttachmentUrl(attachment.id)" :alt="attachment.fileName"
                        class="w-full h-full object-cover" @error="handleImageError" />
                    <component v-else :is="getFileIcon(attachment.fileName)"
                        class="w-16 h-16 text-surface-400 dark:text-surface-600" />

                    <!-- File Type Badge -->
                    <div
                        class="absolute top-2 right-2 px-2 py-1 rounded-md bg-surface-900/80 dark:bg-surface-950/80 backdrop-blur-sm">
                        <span class="text-xs font-medium text-white uppercase">{{ getFileExtension(attachment.fileName)
                        }}</span>
                    </div>
                </div>

                <!-- Info -->
                <div class="p-4">
                    <h4 class="font-medium text-surface-900 dark:text-surface-100 text-sm mb-1 truncate"
                        :title="attachment.fileName">
                        {{ attachment.fileName }}
                    </h4>
                    <div class="flex items-center justify-between text-xs text-surface-500 dark:text-surface-400">
                        <span>{{ formatFileSize(attachment.fileSize) }}</span>
                        <span>{{ formatDate(attachment.uploadDate) }}</span>
                    </div>
                </div>

                <!-- Actions -->
                <div
                    class="absolute inset-0 bg-surface-900/80 dark:bg-surface-950/90 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                    <!-- Preview Button -->
                    <button v-if="canPreview(attachment)" @click="previewAttachment(attachment)"
                        class="w-10 h-10 rounded-full bg-white dark:bg-surface-800 flex items-center justify-center hover:bg-primary-500 hover:text-white transition-colors shadow-lg"
                        :title="$t('structure.person.previewAttachment')">
                        <Eye class="w-5 h-5" />
                    </button>

                    <!-- Download Button -->
                    <button @click="downloadAttachment(attachment)"
                        class="w-10 h-10 rounded-full bg-white dark:bg-surface-800 flex items-center justify-center hover:bg-primary-500 hover:text-white transition-colors shadow-lg"
                        :title="$t('structure.person.downloadAttachment')">
                        <Download class="w-5 h-5" />
                    </button>

                    <!-- Delete Button -->
                    <button v-if="!readOnly" @click="confirmDelete(attachment)"
                        class="w-10 h-10 rounded-full bg-white dark:bg-surface-800 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors shadow-lg"
                        :title="$t('structure.person.deleteAttachment')">
                        <Trash class="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>

        <!-- Empty State -->
        <div v-else class="empty-state py-16 text-center">
            <div class="flex justify-center mb-6">
                <div class="w-24 h-24 rounded-full bg-surface-100 dark:bg-surface-800 flex items-center justify-center">
                    <Paperclip class="w-12 h-12 text-surface-400 dark:text-surface-600" />
                </div>
            </div>
            <h3 class="text-xl font-semibold text-surface-900 dark:text-surface-100 mb-2">
                {{ $t('structure.person.noAttachments') }}
            </h3>
            <p class="text-surface-600 dark:text-surface-400 mb-6">
                {{ $t('structure.person.noAttachmentsDescription') }}
            </p>
            <Button v-if="!readOnly" @click="$refs.fileInput.click()" size="small">
                <Upload class="w-4 h-4 me-2" />
                {{ $t('structure.person.uploadFile') }}
            </Button>
        </div>

        <!-- Preview Dialog -->
        <Dialog v-model:visible="previewDialogVisible" :header="previewFile?.fileName" modal
            :style="{ width: '90vw', maxWidth: '1200px' }">
            <div class="preview-container" style="min-height: 500px;">
                <img v-if="previewFile && isImage(previewFile)" :src="getAttachmentUrl(previewFile.id)"
                    :alt="previewFile.fileName" class="max-w-full max-h-[70vh] mx-auto" />
                <iframe v-else-if="previewFile && isPDF(previewFile)" :src="getAttachmentUrl(previewFile.id)"
                    class="w-full h-[70vh] border-0"></iframe>
                <div v-else class="flex items-center justify-center h-64 text-surface-500">
                    {{ $t('structure.person.previewNotAvailable') }}
                </div>
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { usePersonUniversityAttachmentStore } from "@/projects/structure/stores/personUniversityAttachmentStore";
import { formatDate } from "@/utilities/functions";

const props = defineProps({
    personId: {
        type: Number,
        required: true,
    },
    readOnly: {
        type: Boolean,
        default: false,
    },
});

const { t } = useI18n();
const toast = useToast();
const attachmentStore = usePersonUniversityAttachmentStore();

// Icons
const Upload = resolveComponent("Upload");
const Download = resolveComponent("Download");
const Trash = resolveComponent("Trash2");
const Eye = resolveComponent("Eye");
const Paperclip = resolveComponent("Paperclip");
const FileText = resolveComponent("FileText");
const FileImage = resolveComponent("FileImage");
const File = resolveComponent("File");

// State
const attachments = computed(() => attachmentStore.attachments);
const loading = computed(() => attachmentStore.loading);
const isDragging = ref(false);
const previewDialogVisible = ref(false);
const previewFile = ref(null);

// File handling
const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    uploadFiles(files);
    event.target.value = ""; // Reset input
};

const handleDrop = (event) => {
    isDragging.value = false;
    const files = Array.from(event.dataTransfer.files);
    uploadFiles(files);
};

const uploadFiles = async (files) => {
    const maxSize = 20 * 1024 * 1024; // 20MB in bytes

    for (const file of files) {
        // Validate file size
        if (file.size > maxSize) {
            toast.add({
                severity: "error",
                summary: t("error"),
                detail: t("structure.person.fileTooLarge", { name: file.name }),
                life: 5000,
            });
            continue;
        }

        // Validate file type
        const allowedTypes = [
            "image/jpeg", "image/jpg", "image/png", "image/gif", "image/bmp", "image/webp", "image/svg+xml",
            "application/pdf",
            "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        ];

        if (!allowedTypes.includes(file.type)) {
            toast.add({
                severity: "error",
                summary: t("error"),
                detail: t("structure.person.unsupportedFileType", { name: file.name }),
                life: 5000,
            });
            continue;
        }

        try {
            await attachmentStore.uploadAttachment(props.personId, file);
        } catch (error) {
            toast.add({
                severity: "error",
                summary: t("error"),
                detail: t("structure.person.attachmentError"),
                life: 3000,
            });
        }
    }
};

const downloadAttachment = async (attachment) => {
    try {
        await attachmentStore.downloadAttachment(attachment.id, attachment.fileName);
    } catch (error) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("structure.person.downloadError"),
            life: 3000,
        });
    }
};

const confirmDelete = (attachment) => {
    const confirmed = window.confirm(
        t("structure.person.deleteAttachmentConfirm", { name: attachment.fileName })
    );

    if (confirmed) {
        deleteAttachment(attachment);
    }
};

const deleteAttachment = async (attachment) => {
    try {
        await attachmentStore.deleteAttachment(attachment.id, props.personId);
    } catch (error) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("structure.person.deleteError"),
            life: 3000,
        });
    }
};

const previewAttachment = (attachment) => {
    previewFile.value = attachment;
    previewDialogVisible.value = true;
};

// Helpers
const getFileExtension = (fileName) => {
    return fileName.split(".").pop().toUpperCase();
};

const formatFileSize = (bytes) => {
    if (!bytes) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
};

const isImage = (attachment) => {
    const imageExtensions = ["jpg", "jpeg", "png", "gif", "bmp", "webp", "svg"];
    const ext = getFileExtension(attachment.fileName).toLowerCase();
    return imageExtensions.includes(ext);
};

const isPDF = (attachment) => {
    return getFileExtension(attachment.fileName).toLowerCase() === "pdf";
};

const canPreview = (attachment) => {
    return isImage(attachment) || isPDF(attachment);
};

const getFileIcon = (fileName) => {
    const ext = getFileExtension(fileName).toLowerCase();

    if (["jpg", "jpeg", "png", "gif", "bmp", "webp", "svg"].includes(ext)) {
        return FileImage;
    } else if (["pdf", "doc", "docx", "xls", "xlsx"].includes(ext)) {
        return FileText;
    }
    return File;
};

const getAttachmentUrl = (attachmentId) => {
    return `${import.meta.env.VITE_ROOT_URL}/PersonUniversityAttachment/${attachmentId}/download`;
};

const handleImageError = (event) => {
    event.target.style.display = "none";
};

// Lifecycle
onMounted(async () => {
    await attachmentStore.fetchAttachmentTypes();
    await attachmentStore.fetchAttachmentsByPersonId(props.personId);
});

onUnmounted(() => {
    attachmentStore.clearAttachments();
});
</script>

<style scoped>
.upload-zone {
    min-height: 160px;
}

.attachment-card {
    will-change: transform;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.attachments-grid>* {
    animation: fadeIn 0.3s ease-out forwards;
}

.attachments-grid>*:nth-child(1) {
    animation-delay: 0.05s;
}

.attachments-grid>*:nth-child(2) {
    animation-delay: 0.1s;
}

.attachments-grid>*:nth-child(3) {
    animation-delay: 0.15s;
}
</style>
