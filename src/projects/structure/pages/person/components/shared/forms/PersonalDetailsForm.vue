<template>
    <div class="flex flex-col gap-5">
        <!-- National ID -->
        <div class="flex flex-col gap-1.5">
            <label class="text-xs font-bold uppercase tracking-wide text-surface-500 dark:text-surface-400 required">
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
        <!-- Birth Date -->
        <div class="flex flex-col gap-1.5">
            <label class="text-xs font-bold uppercase tracking-wide text-surface-500 dark:text-surface-400 required">
                {{ $t("sis.students.birthDate") }}
            </label>
            <DatePicker v-model="birthDate" :placeholder="$t('sis.students.birthDate')" dateFormat="yy/mm/dd" showIcon
                :invalid="!!errors.birthDate" :disabled="isBirthDateDerived || isEdit" />
            <small class="text-red-500 text-xs">{{ errors.birthDate }}</small>
        </div>
        <!-- Gender -->
        <div class="flex flex-col gap-1.5">
            <label class="text-xs font-bold uppercase tracking-wide text-surface-500 dark:text-surface-400 required">
                {{ $t("sis.students.gender") }}
            </label>
            <Select v-model="genderId" :options="personStore.genders" optionLabel="name" optionValue="id"
                :placeholder="$t('sis.students.gender')" :invalid="!!errors.genderId"
                :disabled="isGenderDerived || isEdit" />
            <small class="text-red-500 text-xs">{{ errors.genderId }}</small>

        </div>

        <!-- Blood Type -->
        <div class="flex flex-col gap-1.5">
            <label class="text-xs font-bold uppercase tracking-wide text-surface-500 dark:text-surface-400">
                {{ $t("structure.bloodType.bloodType") }}
            </label>
            <Select v-model="bloodTypeId" :options="bloodTypeStore.bloodTypes"
                :optionLabel="$i18n.locale === 'ar' ? 'nameAr' : 'nameEn'" optionValue="id"
                :placeholder="$t('structure.bloodType.bloodType')" :filter="true" :loading="bloodTypeStore.loading"
                class="w-full" />
        </div>



    </div>
</template>

<script setup>
import * as Yup from "yup";

import { useForm, useField } from "vee-validate";
import { usePersonStore } from "@/projects/structure/stores/personStore";
import { useBloodTypeStore } from "@/projects/structure/stores/useBloodTypeStore";

import { extractBirthDateFromNationalId, extractGenderFromNationalId } from "@/utilities/functions";

const props = defineProps({
    person: {
        type: Object,
        default: () => ({}),
    },
    isEdit: {
        type: Boolean,
        default: false,
    },
});

const personStore = usePersonStore();
const bloodTypeStore = useBloodTypeStore();



const schema = Yup.object({
    nationalId: Yup.string()
        .required("الرقم القومي مطلوب")
        .matches(/^[23][0-9]{13}$/, "الرقم القومي يجب أن يكون 14 رقم ويبدأ بـ 2 أو 3"),
    birthDate: Yup.date().required("تاريخ الميلاد مطلوب").nullable(),
    genderId: Yup.number().required("النوع مطلوب"),
    bloodTypeId: Yup.number().nullable(),
});

const { resetForm, errors, setValues, validate: formValidate } = useForm({
    validationSchema: schema,
});

const { value: nationalId } = useField("nationalId");
const { value: birthDate } = useField("birthDate");
const { value: genderId } = useField("genderId");
const { value: bloodTypeId } = useField("bloodTypeId");


// National ID Logic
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

    const derivedDate = extractBirthDateFromNationalId(newVal);
    if (derivedDate) {
        birthDate.value = derivedDate;
        isBirthDateDerived.value = true;
    }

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

// Populate form from person data
const populateForm = () => {
    if (props.person && Object.keys(props.person).length > 0) {
        setValues({
            nationalId: props.person.nationalId,
            genderId: props.person.gender || props.person.genderId,
            bloodTypeId: props.person.bloodTypeId,
        });
        const bDate = props.person.birthdate || props.person.birthDate;
        birthDate.value = bDate ? new Date(bDate) : null;
    }
};

// Initial population on mount  
onMounted(() => {
    if (bloodTypeStore.bloodTypes.length === 0) bloodTypeStore.getBloodTypes();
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
    return {
        nationalId: nationalId.value,
        birthDate: birthDate.value ? (() => {
            const d = new Date(birthDate.value);
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        })() : null,
        genderId: genderId.value,
        genderName: personStore.genders.find(g => g.id === genderId.value)?.name,
        bloodTypeId: bloodTypeId.value,

    };
};

const reset = () => {
    resetForm();
    birthDate.value = null;
    isBirthDateDerived.value = false;

    isGenderDerived.value = false;
    bloodTypeId.value = null;
};

defineExpose({
    validate,
    getData,
    reset,
});
</script>
