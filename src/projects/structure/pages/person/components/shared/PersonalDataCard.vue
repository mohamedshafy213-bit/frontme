<template>
    <div class="space-y-6">
        <!-- Top Section: Photo + Basic Information -->
        <div
            class="bg-surface-0 dark:bg-surface-900 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 p-6">
            <div class="flex flex-col md:flex-row gap-8 items-start">
                <!-- Photo Upload Section -->
                <div class="flex flex-col items-center gap-3 shrink-0">
                    <div class="relative group">
                        <div
                            class="bg-surface-100 dark:bg-surface-700 rounded-full h-32 w-32 flex items-center justify-center border-2 border-dashed border-surface-300 dark:border-surface-600 overflow-hidden">
                            <img v-if="imagePath" :src="imagePath" alt="Photo" class="w-full h-full object-cover" />
                            <Camera v-else class="w-10 h-10 text-surface-400" />
                            <input accept="image/*" ref="fileInput"
                                class="absolute inset-0 opacity-0 cursor-pointer w-full h-full" type="file"
                                @change="handleFileUpload" />
                        </div>
                        <div
                            class="absolute bottom-0 end-0 bg-primary-500 text-white rounded-full p-1.5 shadow-md border-2 border-white dark:border-surface-900">
                            <Pencil class="w-4 h-4" />
                        </div>
                    </div>
                    <span class="text-sm font-medium text-surface-500">{{ $t('structure.person.uploadPhoto') }}</span>
                </div>

                <!-- Basic Info Fields -->
                <div class="flex-1 grid grid-cols-1 md:grid-cols-2 gap-5 w-full">
                    <div class="col-span-1 md:col-span-2">
                        <h3 class="text-lg font-bold text-surface-900 dark:text-surface-100 mb-4">
                            {{ $t('structure.person.basicInfo') }}
                        </h3>
                    </div>
                    <!-- First Name -->
                    <div class="flex flex-col gap-1.5">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-300 required">
                            {{ $t("structure.person.firstName") }}
                        </label>
                        <InputText v-model="firstName" :placeholder="$t('structure.person.firstName')"
                            :invalid="!!errors.firstName" class="w-full" />
                        <small class="text-red-500 text-xs">{{ errors.firstName }}</small>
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
                    <!-- Middle Name -->
                    <div class="flex flex-col gap-1.5">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-300 required">
                            {{ $t("structure.person.middleName") }}
                        </label>
                        <InputText v-model="middleName" :placeholder="$t('structure.person.middleName')"
                            :invalid="!!errors.middleName" class="w-full" />
                        <small class="text-red-500 text-xs">{{ errors.middleName }}</small>
                    </div>
                    <!-- National ID -->
                    <div class="flex flex-col gap-1.5">
                        <label class="text-sm font-semibold text-surface-500">
                            {{ $t('structure.person.nationalId') }}
                        </label>
                        <InputText v-model="nationalId" :placeholder="$t('structure.person.nationalId')"
                            :invalid="!!errors.nationalId || (isIdValid === false && nationalId && nationalId.length === 14)"
                            dir="ltr" class="w-full" :disabled="isEdit" />
                        <small class="text-red-500 text-xs" v-if="errors.nationalId">{{ errors.nationalId }}</small>
                        <small class="text-red-500 text-xs"
                            v-else-if="isIdValid === false && nationalId && nationalId.length === 14">
                            {{ $t('structure.person.idAlreadyExists') }}
                        </small>
                    </div>
                </div>
            </div>
        </div>

        <!-- 3-Column Cards Section -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Personal Data Card -->
            <FormCard :title="$t('structure.person.personalData')" :icon="User">
                <!-- Birth Date -->
                <div class="flex flex-col gap-1.5">
                    <label
                        class="text-xs font-bold uppercase tracking-wide text-surface-500 dark:text-surface-400 required">
                        {{ $t("sis.students.birthDate") }}
                    </label>
                    <DatePicker v-model="birthDate" :placeholder="$t('sis.students.birthDate')" dateFormat="yy/mm/dd"
                        showIcon :invalid="!!errors.birthDate" :disabled="isBirthDateDerived || isEdit" />
                    <small class="text-red-500 text-xs">{{ errors.birthDate }}</small>
                </div>
                <!-- Gender -->
                <div class="flex flex-col gap-1.5">
                    <label
                        class="text-xs font-bold uppercase tracking-wide text-surface-500 dark:text-surface-400 required">
                        {{ $t("sis.students.gender") }}
                    </label>
                    <Select v-model="genderId" :options="personStore.genders" optionLabel="name" optionValue="id"
                        :placeholder="$t('sis.students.gender')" :invalid="!!errors.genderId"
                        :disabled="isGenderDerived || isEdit" />
                    <small class="text-red-500 text-xs">{{ errors.genderId }}</small>
                </div>
                <!-- Military Rank -->
                <div class="flex flex-col gap-1.5">
                    <label
                        class="text-xs font-bold uppercase tracking-wide text-surface-500 dark:text-surface-400 required">
                        {{ $t("structure.person.militaryRank") }}
                    </label>
                    <Select v-model="militaryRankId" :options="militaryRankStore.getMilitaryRanks"
                        :optionLabel="$i18n.locale === 'ar' ? 'nameAr' : 'nameEn'" optionValue="id"
                        :placeholder="$t('structure.person.militaryRank')" :invalid="!!errors.militaryRankId" />
                    <small class="text-red-500 text-xs">{{ errors.militaryRankId }}</small>
                </div>
            </FormCard>

            <!-- Contact Information Card -->
            <FormCard :title="$t('structure.student.contactDetails')" :icon="Phone">
                <!-- Phone -->
                <div class="flex flex-col gap-1.5">
                    <label
                        class="text-xs font-bold uppercase tracking-wide text-surface-500 dark:text-surface-400 required">
                        {{ $t("sis.students.phone") }}
                    </label>
                    <InputText v-model="mobile" :placeholder="$t('sis.students.phone')" :invalid="!!errors.mobile"
                        dir="ltr" />
                    <small class="text-red-500 text-xs">{{ errors.mobile }}</small>
                </div>
                <!-- Email -->
                <div class="flex flex-col gap-1.5">
                    <label
                        class="text-xs font-bold uppercase tracking-wide text-surface-500 dark:text-surface-400 required">
                        {{ $t("sis.students.email") }}
                    </label>
                    <InputText v-model="email" type="email" :placeholder="$t('sis.students.email')"
                        :invalid="!!errors.email" dir="ltr" />
                    <small class="text-red-500 text-xs">{{ errors.email }}</small>
                </div>
                <!-- Address -->
                <div class="flex flex-col gap-1.5">
                    <label class="text-xs font-bold uppercase tracking-wide text-surface-500 dark:text-surface-400">
                        {{ $t("sis.students.address") }}
                    </label>
                    <Textarea v-model="address" :placeholder="$t('sis.students.address')" rows="3"
                        :invalid="!!errors.address" />
                    <small class="text-red-500 text-xs">{{ errors.address }}</small>
                </div>
            </FormCard>

            <!-- Slot for Additional Card (Academic/Job depending on person type) -->
            <slot name="additionalCard"></slot>
        </div>
    </div>
</template>

<script setup>
import * as Yup from "yup";
import { useForm, useField } from "vee-validate";
import { usePersonStore } from "@/projects/structure/stores/personStore";
import { useMilitaryRankStore } from "@/projects/structure/stores/militaryRankStore";
import { extractBirthDateFromNationalId, extractGenderFromNationalId } from "@/utilities/functions";
import FormCard from "./FormCard.vue";

const props = defineProps({
    person: {
        type: Object,
        default: () => ({}),
    },
    isEdit: {
        type: Boolean,
        default: false,
    },
    personType: {
        type: Number,
        required: true,
    },
});

const emit = defineEmits(["errors"]);
const personStore = usePersonStore();
const militaryRankStore = useMilitaryRankStore();
const fileInput = ref(null);

onMounted(() => {
    militaryRankStore.fetchMilitaryRanks();
});

// Validation Schema
const schema = Yup.object({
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
    address: Yup.string().nullable(),
    militaryRankId: Yup.number().required("الرتبة العسكرية مطلوبة"),
});

const { resetForm, errors, setValues, validate: formValidate } = useForm({
    validationSchema: schema,
});

// Form fields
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
const isIdValid = ref(null);
const isBirthDateDerived = ref(false);
const isGenderDerived = ref(false);

let debounceTimer = null;
watch(nationalId, (newVal) => {
    isIdValid.value = null;
    if (debounceTimer) clearTimeout(debounceTimer);

    if (!newVal || newVal.length !== 14 || props.isEdit) {
        isBirthDateDerived.value = false;
        isGenderDerived.value = false;
        return;
    }

    // Extract Birth Date
    const derivedDate = extractBirthDateFromNationalId(newVal);
    if (derivedDate) {
        birthDate.value = derivedDate;
        isBirthDateDerived.value = true;
    }

    // Extract Gender
    const derivedGenderId = extractGenderFromNationalId(newVal);
    if (derivedGenderId) {
        genderId.value = derivedGenderId;
        isGenderDerived.value = true;
    }

    debounceTimer = setTimeout(async () => {
        isCheckingId.value = true;
        try {
            const isValid = await personStore.checkNationalId(newVal);
            isIdValid.value = isValid;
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
const imagePath = ref("");

// Watch for errors to emit count
watch(errors, () => {
    emit("errors", Object.keys(errors.value).length);
}, { immediate: true });

// Watch for person prop changes to populate form
watch(() => props.person, (newPerson) => {
    if (newPerson && Object.keys(newPerson).length > 0) {
        setValues({
            firstName: newPerson.firstName,
            middleName: newPerson.middleName,
            lastName: newPerson.lastName,
            nationalId: newPerson.nationalId,
            genderId: newPerson.gender || newPerson.genderId,
            nationalityId: newPerson.nationalityId,
            mobile: newPerson.mobile,
            email: newPerson.email,
            militaryRankId: newPerson.militaryRankId,
        });
        const bDate = newPerson.birthdate || newPerson.birthDate;
        birthDate.value = bDate ? new Date(bDate) : null;
        religionId.value = newPerson.religionId;
        bloodTypeId.value = newPerson.bloodTypeId;
        maritalStatusId.value = newPerson.maritalStatusId;
        governorateId.value = newPerson.governorateId;
        address.value = newPerson.address || "";
        imagePath.value = newPerson.imagePath || "";
    }
}, { immediate: true, deep: true });

// File upload
const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            imagePath.value = e.target.result;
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
        personType: props.personType,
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
        imagePath: imagePath.value,
    };
};

// Reset form
const reset = () => {
    resetForm();
    birthDate.value = null;
    isBirthDateDerived.value = false;
    isGenderDerived.value = false;
    religionId.value = null;
    bloodTypeId.value = null;
    maritalStatusId.value = null;
    governorateId.value = null;
    address.value = "";
    imagePath.value = "";
};

defineExpose({
    validate,
    getData,
    reset,
});
</script>
