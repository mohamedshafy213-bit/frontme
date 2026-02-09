<template>
    <div
        class="bg-surface-0 dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-4">
        <div class="flex flex-col md:flex-row gap-4 items-start">
            <!-- Photo Upload Section -->
            <div class="flex flex-col items-center gap-2 shrink-0">
                <div class="relative group">
                    <div
                        class="bg-surface-50 dark:bg-surface-800 rounded-full h-16 w-16 md:h-20 md:w-20 flex items-center justify-center border-2 border-dashed border-surface-300 dark:border-surface-600 overflow-hidden relative">
                        <img v-if="imagePath" :src="imagePath" alt="Photo" class="w-full h-full object-cover" />
                        <Camera v-else class="w-8 h-8 text-surface-400" />
                        <input accept="image/*" ref="fileInput"
                            class="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10" type="file"
                            @change="handleFileUpload" />
                    </div>
                    <div
                        class="absolute bottom-0 end-0 bg-primary-500 text-white rounded-full p-1 shadow-md border-2 border-white dark:border-surface-900">
                        <Pencil class="w-3 h-3" />
                    </div>
                </div>
                <span class="text-xs font-medium text-surface-500">{{ $t('structure.person.uploadPhoto') }}</span>
            </div>

            <!-- Name Fields -->
            <div class="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 w-full pt-1">
                <!-- First Name -->
                <div class="flex flex-col gap-1.5">
                    <label class="text-sm font-semibold text-surface-700 dark:text-surface-300 required">
                        {{ $t("structure.person.firstName") }}
                    </label>
                    <InputText v-model="firstName" :placeholder="$t('structure.person.firstName')"
                        :invalid="!!errors.firstName" class="w-full" />
                    <small class="text-red-500 text-xs">{{ errors.firstName }}</small>
                </div>
                <!-- Middle Name -->
                <div class="flex flex-col gap-1.5">
                    <label class="text-sm font-semibold text-surface-700 dark:text-surface-300 required">
                        {{ $t("structure.person.middleName") }}
                    </label>
                    <InputText v-model="middleName" :placeholder="$t('structure.person.middleName')"
                        :invalid="!!errors.middleName" class="w-full" />
                    <small class="text-red-500 text-xs">{{ errors.middleName }}</small>
                </div>
                <!-- Last Name -->
                <div class="flex flex-col gap-1.5">
                    <label class="text-sm font-semibold text-surface-700 dark:text-surface-300 required">
                        {{ $t("structure.person.lastName") }}
                    </label>
                    <InputText v-model="lastName" :placeholder="$t('structure.person.lastName')"
                        :invalid="!!errors.lastName" class="w-full" />
                    <small class="text-red-500 text-xs">{{ errors.lastName }}</small>
                </div>

                <!-- Action Buttons (if showActions is true) -->
                <div v-if="showActions"
                    class="md:col-span-3 flex justify-end gap-3 mt-2 pt-2 border-t border-surface-100 dark:border-surface-800">
                    <Button variant="text" size="small" @click="$emit('cancel')">{{ $t('cancel') }}</Button>
                    <Button size="small" @click="$emit('save')">{{ $t('save') }}</Button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { Camera, Pencil } from 'lucide-vue-next';
import * as Yup from "yup";
import { useForm, useField } from "vee-validate";

const props = defineProps({
    person: {
        type: Object,
        default: () => ({}),
    },
    showActions: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['save', 'cancel']);

const fileInput = ref(null);

// Validation Schema
const schema = Yup.object({
    firstName: Yup.string().required("الاسم الأول مطلوب").min(2, "الاسم يجب أن يكون على الأقل حرفين"),
    middleName: Yup.string().required("الاسم الأوسط مطلوب"),
    lastName: Yup.string().required("الاسم الأخير مطلوب"),
});

const { resetForm, errors, setValues, validate: formValidate } = useForm({
    validationSchema: schema,
});

const { value: firstName } = useField("firstName");
const { value: middleName } = useField("middleName");
const { value: lastName } = useField("lastName");
const imagePath = ref("");

const imageFile = ref(null);

// Watch for person prop
watch(() => props.person, (newPerson) => {
    if (newPerson && Object.keys(newPerson).length > 0) {
        setValues({
            firstName: newPerson.firstName,
            middleName: newPerson.middleName,
            lastName: newPerson.lastName,
        });
        imagePath.value = newPerson.imagePath || "";
        imageFile.value = null; // Reset file on new person load
    }
}, { immediate: true, deep: true });

// File upload
const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
        imageFile.value = file; // Store raw file
        const reader = new FileReader();
        reader.onload = (e) => {
            imagePath.value = e.target.result;
        };
        reader.readAsDataURL(file);
    }
};

const validate = async () => {
    const result = await formValidate();
    return Object.keys(result.errors).length;
};

const getData = () => {
    return {
        firstName: firstName.value,
        middleName: middleName.value,
        lastName: lastName.value,
        imagePath: imagePath.value,
        imageFile: imageFile.value, // Return raw file
    };
};

const reset = () => {
    resetForm();
    imagePath.value = "";
    imageFile.value = null;
};

defineExpose({
    validate,
    getData,
    reset,
});
</script>
