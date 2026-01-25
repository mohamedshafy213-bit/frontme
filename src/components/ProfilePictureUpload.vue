<template>
    <div class="flex flex-col items-center gap-2">
        <div
            class="relative w-24 h-24 rounded-full border-2 border-dashed border-gray-300 dark:border-gray-600 cursor-pointer hover:border-primary hover:bg-primary-50 dark:hover:bg-primary-950 transition-all duration-200 group overflow-hidden"
            @click="triggerFileInput"
        >
            <input
                ref="fileInput"
                type="file"
                class="hidden"
                accept="image/*"
                @change="handleFileSelect"
            />

            <!-- Profile Picture or Placeholder -->
            <div v-if="profilePicture" class="w-full h-full">
                <img
                    :src="profilePictureUrl"
                    alt="Profile Picture"
                    class="w-full h-full object-cover rounded-full"
                />
                <!-- Overlay on hover -->
                <div
                    class="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center"
                >
                    <Camera class="w-6 h-6 text-white" />
                </div>
            </div>

            <!-- Default placeholder -->
            <div v-else class="w-full h-full flex items-center justify-center">
                <component :is="placeholderIcon"
                    class="w-8 h-8 text-gray-400 group-hover:text-primary transition-colors duration-200"
                />
            </div>
        </div>

        <!-- Upload text -->
        <!-- <span class="text-xs text-gray-500 dark:text-gray-400 text-center">
            {{
                profilePicture
                    ? t("profilePicture.change")
                    : t("profilePicture.upload")
            }}
        </span> -->

        <!-- Remove button (only show if there's a picture) -->
        <Button
            v-if="profilePicture"
            variant="text"
            size="small"
            @click="removePicture"
            class="text-red-500 hover:text-red-700 text-xs"
        >
            <X class="w-3 h-3" />
            {{ t("remove") }}
        </Button>
    </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useI18n } from "vue-i18n";

const emit = defineEmits(["update:modelValue"]);

const modelValue = defineModel("modelValue");
const props = defineProps({
    disabled: {
        type: Boolean,
        default: false,
    },
    placeholderIcon: {
        type: String,
        default: "User",
    },
});
const { t } = useI18n();
const fileInput = ref(null);
const profilePicture = ref(modelValue.value);

const profilePictureUrl = computed(() => {
    if (profilePicture.value) {
        return URL.createObjectURL(profilePicture.value);
    }
    return null;
});

const triggerFileInput = () => {
    if (props.disabled) {
        return;
    }
    fileInput.value?.click();
};

const handleFileSelect = (event) => {
    if (props.disabled) {
        return;
    }
    const file = event.target.files[0];
    if (file) {
        // Validate file type
        if (!file.type.startsWith("image/")) {
            // Handle error - not an image
            return;
        }

        // Validate file size (max 5MB)
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
            // Handle error - file too large
            return;
        }
        profilePicture.value = file;
        emit("update:modelValue", file);
    }
};

const removePicture = () => {
    if (props.disabled) {
        return;
    }
    profilePicture.value = null;
    emit("update:modelValue", null);
    // Reset file input
    if (fileInput.value) {
        fileInput.value.value = "";
    }
};

// Watch for external changes to modelValue
watch(
    () => modelValue.value,
    (newValue) => {
        profilePicture.value = newValue;
    },
    { immediate: true }
);
</script>
