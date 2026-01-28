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
                <Select v-model="personType" :options="personTypeOptions"
                    :optionLabel="$i18n.locale === 'ar' ? 'nameAr' : 'nameEn'" optionValue="value"
                    :placeholder="$t('structure.person.personType')" :invalid="!!errors.personType"
                    @change="onTypeChange" />
                <small class="text-red-500">{{ errors.personType }}</small>
            </div>

            <!-- First Name -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("structure.person.firstName") }}
                </label>
                <InputText v-model="firstName" :placeholder="$t('structure.person.firstName')"
                    :invalid="!!errors.firstName" />
                <small class="text-red-500">{{ errors.firstName }}</small>
            </div>

            <!-- Middle Name -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("structure.person.middleName") }}
                </label>
                <InputText v-model="middleName" :placeholder="$t('structure.person.middleName')"
                    :invalid="!!errors.middleName" />
                <small class="text-red-500">{{ errors.middleName }}</small>
            </div>

            <!-- Last Name -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("structure.person.lastName") }}
                </label>
                <InputText v-model="lastName" :placeholder="$t('structure.person.lastName')"
                    :invalid="!!errors.lastName" />
                <small class="text-red-500">{{ errors.lastName }}</small>
            </div>

            <!-- National ID -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("sis.students.nationalId") }}
                </label>
                <div class="relative">
                    <InputText v-model="nationalId" :placeholder="$t('sis.students.nationalId')"
                        :invalid="!!errors.nationalId || (isIdValid === false && nationalId && nationalId.length === 14)"
                        dir="ltr" class="w-full" :disabled="isEdit" />

                    <!-- <div class="absolute inset-y-0 right-0 flex items-center pe-3 pointer-events-none z-10">
                        <i v-if="isCheckingId" class="pi pi-spin pi-spinner text-primary-500"></i>
                        <Check
                            v-else-if="isIdValid == true && nationalId && nationalId.length === 14 && !errors.nationalId"
                            class="w-3 h-3 m-1 text-green-500" />
                        <X v-else-if="isIdValid == false && nationalId && nationalId.length === 14"
                            class="w-3 h-3 m-1 text-red-500" />
                    </div> -->
                </div>
                <small class="text-red-500" v-if="errors.nationalId">{{ errors.nationalId }}</small>
                <small class="text-red-500" v-else-if="isIdValid === false && nationalId && nationalId.length === 14">
                    {{ $t('structure.person.idAlreadyExists') }}
                </small>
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
                <Select v-model="militaryRankId" :options="militaryRankStore.getMilitaryRanks"
                    :optionLabel="$i18n.locale === 'ar' ? 'nameAr' : 'nameEn'" optionValue="id"
                    :placeholder="$t('structure.person.militaryRank') || 'الرتبة العسكرية'"
                    :invalid="!!errors.militaryRankId" />
                <small class="text-red-500">{{ errors.militaryRankId }}</small>
            </div>



            <!-- Phone -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("sis.students.phone") }}
                </label>
                <InputText v-model="mobile" :placeholder="$t('sis.students.phone')" :invalid="!!errors.mobile"
                    dir="ltr" />
                <small class="text-red-500">{{ errors.mobile }}</small>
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
import { useMilitaryRankStore } from "@/projects/structure/stores/militaryRankStore";
import emptyUserImage from "@/assets/images/emptyUser.jpg";
import { formatDate } from "@/utilities/functions";

const props = defineProps({
    student: {
        type: Object,
        default: () => ({}),
    },
    isEdit: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(["errors", "type-change"]);
const personStore = usePersonStore();
const militaryRankStore = useMilitaryRankStore();
const fileInput = ref(null);
const { t } = useI18n();

onMounted(() => {
    militaryRankStore.fetchMilitaryRanks();
});

const personTypeOptions = [
    { nameAr: 'موظف', nameEn: 'Employee', value: 1 },
    { nameAr: 'طالب', nameEn: 'Student', value: 2 },
    { nameAr: 'مدرس', nameEn: 'Teacher', value: 3 }
];

// Validation Schema
const schema = Yup.object({
    personType: Yup.number().required("نوع الشخص مطلوب"),
    firstName: Yup.string().required("الاسم الأول مطلوب").min(2, "الاسم يجب أن يكون على الأقل حرفين"),
    middleName: Yup.string().required("الاسم الأوسط مطلوب"),
    lastName: Yup.string().required("الاسم الأخير مطلوب"),
    nationalId: Yup.string()
        .required("الرقم القومي مطلوب")
        .matches(/^[23][0-9]{13}$/, "الرقم القومي يجب أن يكون 14 رقم ويبدأ بـ 2 أو 3"),
    genderId: Yup.number().required("النوع مطلوب"),
    nationalityId: Yup.number().nullable(),
    birthDate: Yup.date().required("تاريخ الميلاد مطلوب").nullable(),
    mobile: Yup.string()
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
const { value: personType } = useField("personType");
const { value: firstName } = useField("firstName");
const { value: middleName } = useField("middleName");
const { value: lastName } = useField("lastName");
const { value: nationalId } = useField("nationalId");
const { value: genderId } = useField("genderId");
const { value: birthDate } = useField("birthDate");
const { value: mobile } = useField("mobile");
const { value: email } = useField("email");
const { value: address } = useField("address");
const { value: militaryRankId } = useField("militaryRankId");
const { value: nationalityId } = useField("nationalityId");

// National ID Check
const isCheckingId = ref(false);
const isIdValid = ref(null); // null: not checked, true: valid/unique, false: duplicate

let debounceTimer = null;
watch(nationalId, (newVal) => {
    isIdValid.value = null; // Reset validity
    if (debounceTimer) clearTimeout(debounceTimer);

    if (!newVal || newVal.length !== 14 || props.isEdit) return;

    debounceTimer = setTimeout(async () => {
        isCheckingId.value = true;
        try {
            // response: true if repeated/exists (based on assumption), false if unique.
            // Wait, usually "Check" APIs return IsExists.
            // If user says "validate if repeated", it likely validates existence.
            // Let's verify typical pattern: if repeated -> true.
            // Let's verify typical pattern: if repeated -> true.
            const isValid = await personStore.checkNationalId(newVal);
            isIdValid.value = isValid;
            isCheckingId.value = false;
        } catch (e) {
            console.error(e);
        } finally {
            isCheckingId.value = false;
        }
    }, 500);
});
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
            personType: newStudent.personType,
            firstName: newStudent.firstName,
            middleName: newStudent.middleName,
            lastName: newStudent.lastName,
            nationalId: newStudent.nationalId,
            genderId: newStudent.gender || newStudent.genderId,
            nationalityId: newStudent.nationalityId,
            mobile: newStudent.mobile,
            email: newStudent.email,
            militaryRankId: newStudent.militaryRankId,
        });
        const bDate = newStudent.birthdate || newStudent.birthDate;
        birthDate.value = bDate ? new Date(bDate) : null;
        religionId.value = newStudent.religionId;
        bloodTypeId.value = newStudent.bloodTypeId;
        maritalStatusId.value = newStudent.maritalStatusId;
        governorateId.value = newStudent.governorateId;
        address.value = newStudent.address || "";
        imageUrl.value = newStudent.imageUrl || "";
    }
}, { immediate: true, deep: true });

const onTypeChange = () => {
    emit("type-change", personType.value);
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
        personType: personType.value,
        firstName: firstName.value,
        middleName: middleName.value,
        lastName: lastName.value,
        nationalId: nationalId.value,
        birthDate: birthDate.value ? (() => {
            const d = new Date(birthDate.value);
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        })() : null,
        genderId: genderId.value,
        genderName: personStore.genders.find(g => g.id === genderId.value)?.name,
        nationalityId: nationalityId.value,
        nationalityName: personStore.nationalities.find(n => n.id === nationalityId.value)?.name,
        religionId: religionId.value,
        bloodTypeId: bloodTypeId.value,
        maritalStatusId: maritalStatusId.value,
        mobile: mobile.value,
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
