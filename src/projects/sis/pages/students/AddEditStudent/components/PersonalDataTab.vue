<template>
    <div class="bg-surface-0 dark:bg-surface-900 rounded-xl p-6">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <!-- Photo Section -->
            <div class="col-span-1 flex flex-col items-center gap-4">
                <div class="relative w-32 h-32 rounded-full bg-surface-200 dark:bg-surface-700 flex items-center justify-center overflow-hidden group cursor-pointer"
                    @click="triggerFileInput">
                    <img v-if="imageUrl" :src="imageUrl" alt="Student Photo" class="w-full h-full object-cover" />
                    <User v-else class="w-16 h-16 text-surface-400" />
                    <div
                        class="absolute inset-0 bg-primary-500/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Camera class="w-8 h-8 text-white" />
                    </div>
                </div>
                <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="handleFileUpload" />
            </div>

            <!-- Name Arabic -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.nameAr") }} <span class="text-red-500">*</span>
                </label>
                <InputText v-model="nameAr" :placeholder="$t('sis.students.nameAr')" :invalid="!!errors.nameAr" />
                <small class="text-red-500">{{ errors.nameAr }}</small>
            </div>

            <!-- Name English -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.nameEn") }}
                </label>
                <InputText v-model="nameEn" :placeholder="$t('sis.students.nameEn')" dir="ltr" />
            </div>

            <!-- National ID -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.nationalId") }} <span class="text-red-500">*</span>
                </label>
                <InputText v-model="nationalId" :placeholder="$t('sis.students.nationalId')"
                    :invalid="!!errors.nationalId" dir="ltr" />
                <small class="text-red-500">{{ errors.nationalId }}</small>
            </div>

            <!-- Birth Date -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.birthDate") }}
                </label>
                <DatePicker v-model="birthDate" :placeholder="$t('sis.students.birthDate')" dateFormat="yy/mm/dd"
                    showIcon />
            </div>

            <!-- Gender -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.gender") }} <span class="text-red-500">*</span>
                </label>
                <Select v-model="genderId" :options="studentsStore.genders" optionLabel="name" optionValue="id"
                    :placeholder="$t('sis.students.gender')" :invalid="!!errors.genderId" />
                <small class="text-red-500">{{ errors.genderId }}</small>
            </div>

            <!-- Nationality -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.nationality") }} <span class="text-red-500">*</span>
                </label>
                <Select v-model="nationalityId" :options="studentsStore.nationalities" optionLabel="name"
                    optionValue="id" :placeholder="$t('sis.students.nationality')" :invalid="!!errors.nationalityId"
                    filter />
                <small class="text-red-500">{{ errors.nationalityId }}</small>
            </div>

            <!-- Religion -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.religion") }}
                </label>
                <Select v-model="religionId" :options="studentsStore.religions" optionLabel="name" optionValue="id"
                    :placeholder="$t('sis.students.religion')" />
            </div>

            <!-- Blood Type -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.bloodType") }}
                </label>
                <Select v-model="bloodTypeId" :options="studentsStore.bloodTypes" optionLabel="name" optionValue="id"
                    :placeholder="$t('sis.students.bloodType')" />
            </div>

            <!-- Marital Status -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.maritalStatus") }}
                </label>
                <Select v-model="maritalStatusId" :options="studentsStore.maritalStatuses" optionLabel="name"
                    optionValue="id" :placeholder="$t('sis.students.maritalStatus')" />
            </div>

            <!-- Phone -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.phone") }} <span class="text-red-500">*</span>
                </label>
                <InputText v-model="phone" :placeholder="$t('sis.students.phone')" :invalid="!!errors.phone"
                    dir="ltr" />
                <small class="text-red-500">{{ errors.phone }}</small>
            </div>

            <!-- Email -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.email") }}
                </label>
                <InputText v-model="email" type="email" :placeholder="$t('sis.students.email')"
                    :invalid="!!errors.email" dir="ltr" />
                <small class="text-red-500">{{ errors.email }}</small>
            </div>

            <!-- Governorate -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.governorate") }}
                </label>
                <Select v-model="governorateId" :options="studentsStore.governorates" optionLabel="name"
                    optionValue="id" :placeholder="$t('sis.students.governorate')" filter />
            </div>

            <!-- Address -->
            <div class="col-span-1 md:col-span-2 flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.address") }}
                </label>
                <Textarea v-model="address" :placeholder="$t('sis.students.address')" rows="2" />
            </div>
        </div>
    </div>
</template>

<script setup>
import * as Yup from "yup";
import { useForm, useField } from "vee-validate";
import { useStudentsStore } from "@/projects/sis/stores/studentsStore";

const props = defineProps({
    student: {
        type: Object,
        default: () => ({}),
    },
});

const emit = defineEmits(["errors"]);
const studentsStore = useStudentsStore();
const fileInput = ref(null);

// Validation Schema
const schema = Yup.object({
    nameAr: Yup.string().required("الاسم بالعربية مطلوب").min(3, "الاسم يجب أن يكون على الأقل 3 أحرف"),
    nameEn: Yup.string().nullable(),
    nationalId: Yup.string()
        .required("الرقم القومي مطلوب")
        .matches(/^[23][0-9]{13}$/, "الرقم القومي يجب أن يكون 14 رقم ويبدأ بـ 2 أو 3"),
    genderId: Yup.number().required("النوع مطلوب"),
    nationalityId: Yup.number().required("الجنسية مطلوبة"),
    phone: Yup.string()
        .required("رقم الهاتف مطلوب")
        .matches(/^(010|011|012|015)[0-9]{8}$/, "رقم الهاتف غير صحيح"),
    email: Yup.string().email("البريد الإلكتروني غير صحيح").nullable(),
});

const { handleSubmit, resetForm, errors, setValues, validate: formValidate } = useForm({
    validationSchema: schema,
});

// Form fields
const { value: nameAr } = useField("nameAr");
const { value: nameEn } = useField("nameEn");
const { value: nationalId } = useField("nationalId");
const { value: genderId } = useField("genderId");
const { value: nationalityId } = useField("nationalityId");
const { value: phone } = useField("phone");
const { value: email } = useField("email");

// Non-validated fields
const birthDate = ref(null);
const religionId = ref(null);
const bloodTypeId = ref(null);
const maritalStatusId = ref(null);
const governorateId = ref(null);
const address = ref("");
const imageUrl = ref("");

// Watch for errors to emit count
watch(errors, () => {
    emit("errors", Object.keys(errors.value).length);
}, { immediate: true });

// Watch for student prop changes to populate form
watch(() => props.student, (newStudent) => {
    if (newStudent && Object.keys(newStudent).length > 0) {
        setValues({
            nameAr: newStudent.nameAr,
            nameEn: newStudent.nameEn,
            nationalId: newStudent.nationalId,
            genderId: newStudent.genderId,
            nationalityId: newStudent.nationalityId,
            phone: newStudent.phone,
            email: newStudent.email,
        });
        birthDate.value = newStudent.birthDate ? new Date(newStudent.birthDate) : null;
        religionId.value = newStudent.religionId;
        bloodTypeId.value = newStudent.bloodTypeId;
        maritalStatusId.value = newStudent.maritalStatusId;
        governorateId.value = newStudent.governorateId;
        address.value = newStudent.address || "";
        imageUrl.value = newStudent.imageUrl || "";
    }
}, { immediate: true, deep: true });

// File upload
const triggerFileInput = () => {
    fileInput.value?.click();
};

const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            imageUrl.value = e.target.result;
        };
        reader.readAsDataURL(file);
    }
};

// Validate and return error count
const validate = async () => {
    const result = await formValidate();
    return Object.keys(result.errors).length;
};

// Get form data
const getData = () => {
    return {
        nameAr: nameAr.value,
        nameEn: nameEn.value,
        nationalId: nationalId.value,
        birthDate: birthDate.value,
        genderId: genderId.value,
        genderName: studentsStore.genders.find(g => g.id === genderId.value)?.name,
        nationalityId: nationalityId.value,
        nationalityName: studentsStore.nationalities.find(n => n.id === nationalityId.value)?.name,
        religionId: religionId.value,
        bloodTypeId: bloodTypeId.value,
        maritalStatusId: maritalStatusId.value,
        phone: phone.value,
        email: email.value,
        governorateId: governorateId.value,
        governorateName: studentsStore.governorates.find(g => g.id === governorateId.value)?.name,
        address: address.value,
        imageUrl: imageUrl.value,
    };
};

// Reset form
const reset = () => {
    resetForm();
    birthDate.value = null;
    religionId.value = null;
    bloodTypeId.value = null;
    maritalStatusId.value = null;
    governorateId.value = null;
    address.value = "";
    imageUrl.value = "";
};

defineExpose({
    validate,
    getData,
    reset,
});
</script>
