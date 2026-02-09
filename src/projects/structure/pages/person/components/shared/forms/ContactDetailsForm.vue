<template>
    <div class="flex flex-col gap-5">
        <!-- Phone -->
        <div class="flex flex-col gap-1.5">
            <label class="text-xs font-bold uppercase tracking-wide text-surface-500 dark:text-surface-400 required">
                {{ $t("sis.students.phone") }}
            </label>
            <InputText v-model="mobile" :placeholder="$t('sis.students.phone')" :invalid="!!errors.mobile" dir="ltr" />
            <small class="text-red-500 text-xs">{{ errors.mobile }}</small>
        </div>
        <!-- Email -->
        <div class="flex flex-col gap-1.5">
            <label class="text-xs font-bold uppercase tracking-wide text-surface-500 dark:text-surface-400 required">
                {{ $t("sis.students.email") }}
            </label>
            <InputText v-model="email" type="email" :placeholder="$t('sis.students.email')" :invalid="!!errors.email"
                dir="ltr" />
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
    </div>
</template>

<script setup>
import * as Yup from "yup";
import { useForm, useField } from "vee-validate";

const props = defineProps({
    person: {
        type: Object,
        default: () => ({}),
    },
});

const schema = Yup.object({
    mobile: Yup.string()
        .required("رقم الهاتف مطلوب")
        .matches(/^(010|011|012|015)[0-9]{8}$/, "رقم الهاتف غير صحيح"),
    email: Yup.string().required("البريد الإلكتروني مطلوب").email("البريد الإلكتروني غير صحيح"),
    address: Yup.string().nullable(),
});

const { resetForm, errors, setValues, validate: formValidate } = useForm({
    validationSchema: schema,
});

const { value: mobile } = useField("mobile");
const { value: email } = useField("email");
const { value: address } = useField("address");

// Populate form from person data
const populateForm = () => {
    if (props.person && Object.keys(props.person).length > 0) {
        setValues({
            mobile: props.person.mobile,
            email: props.person.email,
            address: props.person.address || "",
        });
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
    return {
        mobile: mobile.value,
        email: email.value,
        address: address.value,
    };
};

const reset = () => {
    resetForm();
    address.value = "";
};

defineExpose({
    validate,
    getData,
    reset,
});
</script>
