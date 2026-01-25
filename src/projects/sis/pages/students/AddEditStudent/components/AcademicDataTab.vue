<template>
    <div class="bg-surface-0 dark:bg-surface-900 rounded-xl p-6">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <!-- Student Code -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.studentCode") }}
                </label>
                <InputText
                    v-model="studentCode"
                    :placeholder="$t('sis.students.studentCode')"
                    dir="ltr"
                    disabled
                    class="bg-surface-100 dark:bg-surface-800"
                />
                <small class="text-surface-500">{{ $t("sis.students.studentCode") }} سيتم توليده تلقائياً</small>
            </div>

            <!-- Enrollment Date -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.enrollmentDate") }} <span class="text-red-500">*</span>
                </label>
                <DatePicker
                    v-model="enrollmentDate"
                    :placeholder="$t('sis.students.enrollmentDate')"
                    dateFormat="yy/mm/dd"
                    showIcon
                    :invalid="!!errors.enrollmentDate"
                />
                <small class="text-red-500">{{ errors.enrollmentDate }}</small>
            </div>

            <!-- Department -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.department") }} <span class="text-red-500">*</span>
                </label>
                <Select
                    v-model="departmentId"
                    :options="studentsStore.departments"
                    optionLabel="name"
                    optionValue="id"
                    :placeholder="$t('sis.students.department')"
                    :invalid="!!errors.departmentId"
                    filter
                />
                <small class="text-red-500">{{ errors.departmentId }}</small>
            </div>

            <!-- Academic Level -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.academicLevel") }} <span class="text-red-500">*</span>
                </label>
                <Select
                    v-model="academicLevelId"
                    :options="studentsStore.academicLevels"
                    optionLabel="name"
                    optionValue="id"
                    :placeholder="$t('sis.students.academicLevel')"
                    :invalid="!!errors.academicLevelId"
                />
                <small class="text-red-500">{{ errors.academicLevelId }}</small>
            </div>

            <!-- GPA -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.gpa") }}
                </label>
                <InputText
                    v-model="gpa"
                    type="number"
                    step="0.01"
                    min="0"
                    max="4"
                    :placeholder="$t('sis.students.gpa')"
                    dir="ltr"
                />
            </div>

            <!-- Academic Status -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                    {{ $t("sis.students.academicStatus") }} <span class="text-red-500">*</span>
                </label>
                <Select
                    v-model="academicStatusId"
                    :options="studentsStore.academicStatuses"
                    optionLabel="name"
                    optionValue="id"
                    :placeholder="$t('sis.students.academicStatus')"
                    :invalid="!!errors.academicStatusId"
                />
                <small class="text-red-500">{{ errors.academicStatusId }}</small>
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
    enrollmentDate: Yup.date().required("تاريخ الالتحاق مطلوب"),
    departmentId: Yup.number().required("القسم مطلوب"),
    academicLevelId: Yup.number().required("المستوى الدراسي مطلوب"),
    academicStatusId: Yup.number().required("الحالة الأكاديمية مطلوبة"),
});

const { resetForm, errors, setValues, validate: formValidate } = useForm({
    validationSchema: schema,
});

// Form fields
const { value: enrollmentDate } = useField("enrollmentDate");
const { value: departmentId } = useField("departmentId");
const { value: academicLevelId } = useField("academicLevelId");
const { value: academicStatusId } = useField("academicStatusId");

// Non-validated fields
const studentCode = ref("");
const gpa = ref(null);

// Watch for errors
watch(errors, () => {
    emit("errors", Object.keys(errors.value).length);
}, { immediate: true });

// Watch for student prop changes
watch(() => props.student, (newStudent) => {
    if (newStudent && Object.keys(newStudent).length > 0) {
        studentCode.value = newStudent.studentCode || "";
        setValues({
            enrollmentDate: newStudent.enrollmentDate ? new Date(newStudent.enrollmentDate) : null,
            departmentId: newStudent.departmentId,
            academicLevelId: newStudent.academicLevelId,
            academicStatusId: newStudent.academicStatusId,
        });
        gpa.value = newStudent.gpa;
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
        studentCode: studentCode.value,
        enrollmentDate: enrollmentDate.value,
        departmentId: departmentId.value,
        departmentName: studentsStore.departments.find(d => d.id === departmentId.value)?.name,
        academicLevelId: academicLevelId.value,
        academicLevelName: studentsStore.academicLevels.find(l => l.id === academicLevelId.value)?.name,
        gpa: gpa.value ? parseFloat(gpa.value) : null,
        academicStatusId: academicStatusId.value,
        academicStatusName: studentsStore.academicStatuses.find(s => s.id === academicStatusId.value)?.name,
    };
};

// Reset
const reset = () => {
    resetForm();
    studentCode.value = "";
    gpa.value = null;
};

defineExpose({
    validate,
    getData,
    reset,
});
</script>
