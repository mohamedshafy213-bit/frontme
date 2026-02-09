<template>
    <div
        class="bg-surface-0 dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-4">
        <div class="flex flex-col md:flex-row gap-4 items-start">
            <!-- Photo Upload Section -->
            <div class="flex flex-col items-center gap-2 shrink-0">
                <ProfilePictureUpload v-model="profilePicture" />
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
import { Pencil } from 'lucide-vue-next';
import * as Yup from "yup";
import { useForm, useField } from "vee-validate";
import ProfilePictureUpload from "@/components/ProfilePictureUpload.vue";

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

const profilePicture = ref(null);

// Populate form from person data
const populateForm = () => {
    if (props.person && Object.keys(props.person).length > 0) {
        setValues({
            firstName: props.person.firstName,
            middleName: props.person.middleName,
            lastName: props.person.lastName,
        });
        profilePicture.value = props.person.imagePath || "";
    }
};

// Initial population on mount
onMounted(() => {
    populateForm();
});

// Populate when person ID changes (loading a different record)
watch(() => props.person?.id, (newId, oldId) => {
    if (newId !== oldId && newId !== undefined) {
        populateForm();
    }
});

const validate = async () => {
    const result = await formValidate();
    return Object.keys(result.errors).length;
};

const getData = () => {
    const data = {
        firstName: firstName.value,
        middleName: middleName.value,
        lastName: lastName.value,
    };

    if (profilePicture.value instanceof File) {
        data.imageFile = profilePicture.value;
    }

    return data;
};

const reset = () => {
    resetForm();
    profilePicture.value = null;
};

defineExpose({
    validate,
    getData,
    reset,
});
</script>
