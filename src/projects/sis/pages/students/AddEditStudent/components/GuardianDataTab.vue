<template>
    <div class="bg-surface-0 dark:bg-surface-900 rounded-xl p-6">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <!-- Guardian Name -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.guardianName") }} <span class="text-red-500">*</span>
                </label>
                <InputText
                    v-model="guardianName"
                    :placeholder="$t('sis.students.guardianName')"
                    :invalid="!!errors.guardianName"
                />
                <small class="text-red-500">{{ errors.guardianName }}</small>
            </div>

            <!-- Relationship -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.guardianRelationship") }} <span class="text-red-500">*</span>
                </label>
                <Select
                    v-model="guardianRelationshipId"
                    :options="studentsStore.relationships"
                    optionLabel="name"
                    optionValue="id"
                    :placeholder="$t('sis.students.guardianRelationship')"
                    :invalid="!!errors.guardianRelationshipId"
                />
                <small class="text-red-500">{{ errors.guardianRelationshipId }}</small>
            </div>

            <!-- Guardian Phone -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.guardianPhone") }} <span class="text-red-500">*</span>
                </label>
                <InputText
                    v-model="guardianPhone"
                    :placeholder="$t('sis.students.guardianPhone')"
                    :invalid="!!errors.guardianPhone"
                    dir="ltr"
                />
                <small class="text-red-500">{{ errors.guardianPhone }}</small>
            </div>

            <!-- Guardian National ID -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.guardianNationalId") }}
                </label>
                <InputText
                    v-model="guardianNationalId"
                    :placeholder="$t('sis.students.guardianNationalId')"
                    dir="ltr"
                />
            </div>

            <!-- Emergency Contact -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.emergencyContact") }}
                </label>
                <InputText
                    v-model="emergencyContact"
                    :placeholder="$t('sis.students.emergencyContact')"
                    dir="ltr"
                />
            </div>

            <!-- Guardian Address -->
            <div class="col-span-1 md:col-span-2 lg:col-span-3 flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.guardianAddress") }}
                </label>
                <Textarea
                    v-model="guardianAddress"
                    :placeholder="$t('sis.students.guardianAddress')"
                    rows="2"
                />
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

// Validation Schema
const schema = Yup.object({
    guardianName: Yup.string().required("اسم ولي الأمر مطلوب").min(3, "الاسم يجب أن يكون على الأقل 3 أحرف"),
    guardianRelationshipId: Yup.number().required("صلة القرابة مطلوبة"),
    guardianPhone: Yup.string()
        .required("رقم هاتف ولي الأمر مطلوب")
        .matches(/^(010|011|012|015)[0-9]{8}$/, "رقم الهاتف غير صحيح"),
});

const { resetForm, errors, setValues, validate: formValidate } = useForm({
    validationSchema: schema,
});

// Form fields
const { value: guardianName } = useField("guardianName");
const { value: guardianRelationshipId } = useField("guardianRelationshipId");
const { value: guardianPhone } = useField("guardianPhone");

// Non-validated fields
const guardianNationalId = ref("");
const guardianAddress = ref("");
const emergencyContact = ref("");

// Watch for errors
watch(errors, () => {
    emit("errors", Object.keys(errors.value).length);
}, { immediate: true });

// Watch for student prop changes
watch(() => props.student, (newStudent) => {
    if (newStudent && Object.keys(newStudent).length > 0) {
        setValues({
            guardianName: newStudent.guardianName,
            guardianRelationshipId: newStudent.guardianRelationshipId,
            guardianPhone: newStudent.guardianPhone,
        });
        guardianNationalId.value = newStudent.guardianNationalId || "";
        guardianAddress.value = newStudent.guardianAddress || "";
        emergencyContact.value = newStudent.emergencyContact || "";
    }
}, { immediate: true, deep: true });

// Validate
const validate = async () => {
    const result = await formValidate();
    return Object.keys(result.errors).length;
};

// Get data
const getData = () => {
    return {
        guardianName: guardianName.value,
        guardianRelationshipId: guardianRelationshipId.value,
        guardianRelationshipName: studentsStore.relationships.find(r => r.id === guardianRelationshipId.value)?.name,
        guardianPhone: guardianPhone.value,
        guardianNationalId: guardianNationalId.value,
        guardianAddress: guardianAddress.value,
        emergencyContact: emergencyContact.value,
    };
};

// Reset
const reset = () => {
    resetForm();
    guardianNationalId.value = "";
    guardianAddress.value = "";
    emergencyContact.value = "";
};

defineExpose({
    validate,
    getData,
    reset,
});
</script>
