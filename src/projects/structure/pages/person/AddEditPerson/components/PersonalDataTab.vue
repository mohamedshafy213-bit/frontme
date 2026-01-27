<template>
    <div class="bg-surface-0 dark:bg-surface-900 rounded-xl p-6">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <!-- Photo Section -->
            <!-- Photo Section (Disabled) -->
            <!-- Photo Section -->
            <div class="col-span-1 row-span-2 flex flex-col items-center justify-start pt-4">
                <div
                    class="relative w-40 h-40 rounded-full border-2 border-surface-200 dark:border-surface-700 bg-surface-100 dark:bg-surface-800 flex items-center justify-center overflow-hidden group">
                    <img :src="imageUrl || emptyUserImage" alt="Student Photo" class="w-full h-full object-cover" />

                    <!-- Overlay for Edit -->
                    <div @click="triggerFileInput"
                        class="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer z-10">
                        <Pencil class="w-8 h-8 text-white" />
                        <input type="file" ref="fileInput" class="hidden" @change="handleFileUpload" accept="image/*" />
                    </div>
                </div>
            </div>

            <!-- Person Type -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("structure.person.personType") }}
                </label>
                <Select v-model="personTypeId" :options="personTypeOptions" optionLabel="label" optionValue="value"
                    :placeholder="$t('structure.person.personType')" :invalid="!!errors.personTypeId"
                    @change="onTypeChange" />
                <small class="text-red-500">{{ errors.personTypeId }}</small>
            </div>

            <!-- Name Arabic -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("sis.students.nameAr") }}
                </label>
                <InputText v-model="nameAr" :placeholder="$t('sis.students.nameAr')" :invalid="!!errors.nameAr" />
                <small class="text-red-500">{{ errors.nameAr }}</small>
            </div>

            <!-- Name English -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.nameEn") }}
                </label>
                <InputText v-model="nameEn" :placeholder="$t('sis.students.nameEn')" dir="ltr" disabled />
            </div>

            <!-- National ID -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("sis.students.nationalId") }}
                </label>
                <InputText v-model="nationalId" :placeholder="$t('sis.students.nationalId')"
                    :invalid="!!errors.nationalId" dir="ltr" />
                <small class="text-red-500">{{ errors.nationalId }}</small>
            </div>

            <!-- Birth Date -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("sis.students.birthDate") }}
                </label>
                <DatePicker v-model="birthDate" :placeholder="$t('sis.students.birthDate')" dateFormat="yy/mm/dd"
                    showIcon :invalid="!!errors.birthDate" />
                <small class="text-red-500">{{ errors.birthDate }}</small>
            </div>

            <!-- Gender -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("sis.students.gender") }}
                </label>
                <Select v-model="genderId" :options="personStore.genders" optionLabel="name" optionValue="id"
                    :placeholder="$t('sis.students.gender')" :invalid="!!errors.genderId" />
                <small class="text-red-500">{{ errors.genderId }}</small>
            </div>

            <!-- Military Rank -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("structure.person.militaryRank") || 'الرتبة العسكرية' }}
                </label>
                <Select v-model="militaryRankId" :options="personStore.militaryRanks" optionLabel="name"
                    optionValue="id" :placeholder="$t('structure.person.militaryRank') || 'الرتبة العسكرية'"
                    :invalid="!!errors.militaryRankId" />
                <small class="text-red-500">{{ errors.militaryRankId }}</small>
            </div>

            <!-- Nationality -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.nationality") }}
                </label>
                <Select v-model="nationalityId" :options="personStore.nationalities" optionLabel="name" optionValue="id"
                    :placeholder="$t('sis.students.nationality')" disabled />
            </div>

            <!-- Religion -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.religion") }}
                </label>
                <Select v-model="religionId" :options="personStore.religions" optionLabel="name" optionValue="id"
                    :placeholder="$t('sis.students.religion')" disabled />
            </div>

            <!-- Blood Type -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.bloodType") }}
                </label>
                <Select v-model="bloodTypeId" :options="personStore.bloodTypes" optionLabel="name" optionValue="id"
                    :placeholder="$t('sis.students.bloodType')" disabled />
            </div>

            <!-- Marital Status -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.maritalStatus") }}
                </label>
                <Select v-model="maritalStatusId" :options="personStore.maritalStatuses" optionLabel="name"
                    optionValue="id" :placeholder="$t('sis.students.maritalStatus')" disabled />
            </div>

            <!-- Phone -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("sis.students.phone") }}
                </label>
                <InputText v-model="phone" :placeholder="$t('sis.students.phone')" :invalid="!!errors.phone"
                    dir="ltr" />
                <small class="text-red-500">{{ errors.phone }}</small>
            </div>

            <!-- Email -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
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
                <Select v-model="governorateId" :options="personStore.governorates" optionLabel="name" optionValue="id"
                    :placeholder="$t('sis.students.governorate')" disabled />
            </div>

            <!-- Address -->
            <div class="col-span-1 md:col-span-2 flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("sis.students.address") }}
                </label>
                <Textarea v-model="address" :placeholder="$t('sis.students.address')" rows="2"
                    :invalid="!!errors.address" />
                <small class="text-red-500">{{ errors.address }}</small>
            </div>
        </div>
    </div>
</template>

<script setup>
import * as Yup from "yup";
import { useForm, useField } from "vee-validate";
import { usePersonStore } from "@/projects/structure/stores/personStore";
import emptyUserImage from "@/assets/images/emptyUser.jpg";

const props = defineProps({
    student: {
        type: Object,
        default: () => ({}),
    },
});

const emit = defineEmits(["errors", "type-change"]);
const personStore = usePersonStore();
const fileInput = ref(null);
const { t } = useI18n();

const personTypeOptions = [
    { label: t('enums.personType.employee'), value: 1 },
    { label: t('enums.personType.student'), value: 2 },
    { label: t('enums.personType.instructor'), value: 3 }
];

// Validation Schema
const schema = Yup.object({
    personTypeId: Yup.number().required("نوع الشخص مطلوب"),
    nameAr: Yup.string().required("الاسم بالعربية مطلوب").min(3, "الاسم يجب أن يكون على الأقل 3 أحرف"),
    nameEn: Yup.string().nullable(),
    nationalId: Yup.string()
        .required("الرقم القومي مطلوب")
        .matches(/^[23][0-9]{13}$/, "الرقم القومي يجب أن يكون 14 رقم ويبدأ بـ 2 أو 3"),
    genderId: Yup.number().required("النوع مطلوب"),
    nationalityId: Yup.number().nullable(),
    birthDate: Yup.date().required("تاريخ الميلاد مطلوب").nullable(),
    phone: Yup.string()
        .required("رقم الهاتف مطلوب")
        .matches(/^(010|011|012|015)[0-9]{8}$/, "رقم الهاتف غير صحيح"),
    email: Yup.string().required("البريد الإلكتروني مطلوب").email("البريد الإلكتروني غير صحيح"),
    address: Yup.string().required("العنوان مطلوب"),
    militaryRankId: Yup.number().required("الرتبة العسكرية مطلوبة"),
});

const { handleSubmit, resetForm, errors, setValues, validate: formValidate } = useForm({
    validationSchema: schema,
});

// Form fields
const { value: personTypeId } = useField("personTypeId");
const { value: nameAr } = useField("nameAr");
const { value: nameEn } = useField("nameEn");
const { value: nationalId } = useField("nationalId");
const { value: genderId } = useField("genderId");
const { value: nationalityId } = useField("nationalityId");
const { value: birthDate } = useField("birthDate");
const { value: phone } = useField("phone");
const { value: email } = useField("email");
const { value: address } = useField("address");
const { value: militaryRankId } = useField("militaryRankId");

// Non-validated fields (disabled)
const religionId = ref(null);
const bloodTypeId = ref(null);
const maritalStatusId = ref(null);
const governorateId = ref(null);
const imageUrl = ref("");

// Watch for errors to emit count
watch(errors, () => {
    emit("errors", Object.keys(errors.value).length);
}, { immediate: true });

// Watch for student prop changes to populate form
watch(() => props.student, (newStudent) => {
    if (newStudent && Object.keys(newStudent).length > 0) {
        setValues({
            personTypeId: newStudent.personTypeId,
            nameAr: newStudent.nameAr,
            nameEn: newStudent.nameEn,
            nationalId: newStudent.nationalId,
            genderId: newStudent.genderId,
            nationalityId: newStudent.nationalityId,
            phone: newStudent.phone,
            email: newStudent.email,
            militaryRankId: newStudent.militaryRankId,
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

const onTypeChange = () => {
    emit("type-change", personTypeId.value);
};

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
        personTypeId: personTypeId.value,
        nameAr: nameAr.value,
        nameEn: nameEn.value,
        nationalId: nationalId.value,
        birthDate: birthDate.value,
        genderId: genderId.value,
        genderName: personStore.genders.find(g => g.id === genderId.value)?.name,
        nationalityId: nationalityId.value,
        nationalityName: personStore.nationalities.find(n => n.id === nationalityId.value)?.name,
        religionId: religionId.value,
        bloodTypeId: bloodTypeId.value,
        maritalStatusId: maritalStatusId.value,
        phone: phone.value,
        email: email.value,
        governorateId: governorateId.value,
        governorateName: personStore.governorates.find(g => g.id === governorateId.value)?.name,
        militaryRankId: militaryRankId.value,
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
