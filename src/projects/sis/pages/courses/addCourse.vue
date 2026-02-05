<template>
    <Dialog
        v-model:visible="visible"
        :title="
            isEdit
                ? t('sis.course.editCourse')
                : t('sis.course.addCourse')
        "
        :subtitle="
            isEdit
                ? t('sis.course.editCourseSubtitle')
                : t('sis.course.addCourseSubtitle')
        "
        icon="GraduationCap"
    >
        <div class="flex flex-col gap-4">
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="code" class="required">{{ t("sis.course.code") }}</label>
                    <InputTextValid name="code" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="title" class="required">{{ t("sis.course.title") }}</label>
                    <InputTextValid name="title" />
                </div>
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="description">{{ t("sis.course.description") }}</label>
                <TextareaValid name="description" />
            </div>
            <div class="flex flex-col gap-1 w-full mb-2">
                    <label for="gradeScaleId" class="required">{{ t("sis.course.gradeScale") }}</label>
                    <SelectValid
                        name="gradeScaleId"
                        :options="gradeScaleStore.gradeScales"
                        optionLabel="title"
                        optionValue="id"
                        :placeholder="t('sis.course.selectGradeScale')"
                    />
                </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full mb-2">
                    <label for="courseCategoryId" class="required">{{ t("sis.course.courseCategory") }}</label>
                    <SelectValid
                        name="courseCategoryId"
                        :options="courseCategoryStore.courseCategories"
                        optionLabel="title"
                        optionValue="id"
                        :placeholder="t('sis.course.selectCourseCategory')"
                    />
                </div>
                <div class="flex flex-col gap-1 w-full mb-2">
                    <label for="courseTypeId" class="required">{{ t("sis.course.courseType") }}</label>
                    <SelectValid
                        name="courseTypeId"
                        :options="courseTypeStore.courseTypes"
                        optionLabel="name"
                        optionValue="id"
                        :placeholder="t('sis.course.selectCourseType')"
                    />
                </div>

                <div class="flex flex-col gap-1 w-full mb-2">
                    <label for="creditHours" class="required">{{ t("sis.course.creditHours") }}</label>
                    <InputNumberValid name="creditHours" :min="0" />
                </div>
                <div class="flex flex-col gap-1 w-full mb-2">
                    <label for="maximumDegree" class="required">{{ t("sis.course.maximumDegree") }}</label>
                    <InputNumberValid name="maximumDegree" :min="0" />
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4 w-full">
                <div class="flex flex-row gap-3 w-full items-center p-3 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700">
                    <CheckboxValid name="isActive" />
                    <div class="flex flex-col">
                        <label for="isActive" class="font-medium">{{ t("sis.course.isActive") }}</label>
                    </div>
                </div>
                <div class="flex flex-row gap-3 w-full items-center p-3 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700">
                    <CheckboxValid name="isYearFail" />
                    <div class="flex flex-col">
                        <label for="isYearFail" class="font-medium">{{ t("sis.course.isYearFail") }}</label>
                    </div>
                </div>
                <div class="flex flex-row gap-3 w-full items-center p-3 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700">
                    <CheckboxValid name="isGraduationRequired" />
                    <div class="flex flex-col">
                        <label for="isGraduationRequired" class="font-medium">{{ t("sis.course.isGraduationRequired") }}</label>
                    </div>
                </div>
                <div class="flex flex-row gap-3 w-full items-center p-3 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700">
                    <CheckboxValid name="includeInGpa" />
                    <div class="flex flex-col">
                        <label for="includeInGpa" class="font-medium">{{ t("sis.course.includeInGpa") }}</label>
                    </div>
                </div>
            </div>
            <div class="flex flex-row items-center justify-center gap-3 w-full">
                <Button @click="onSubmit()" class="w-full max-w-40">{{
                    isEdit ? t("edit") : t("add")
                }}</Button>
                <SecondaryButton
                    @click="visible = false"
                    class="w-full max-w-40"
                    >{{ t("cancel") }}</SecondaryButton
                >
            </div>
        </div>
    </Dialog>
</template>
<script setup>
import { useI18n } from "vue-i18n";
import { useCourseStore } from "../../stores/courseStore";
import { useCourseCategoryStore } from "../../stores/courseCategoryStore";
import { useCourseTypeStore } from "../../stores/courseTypeStore";
import { useGradeScaleStore } from "../../stores/gradeScaleStore";
import * as yup from "yup";

const courseStore = useCourseStore();
const courseCategoryStore = useCourseCategoryStore();
const courseTypeStore = useCourseTypeStore();
const gradeScaleStore = useGradeScaleStore();
const { t } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    code: yup.string().required().max(30),
    title: yup.string().required().max(100),
    description: yup.string().nullable().max(500),
    courseCategoryId: yup.number().required(),
    courseTypeId: yup.number().required(),
    gradeScaleId: yup.number().required(),
    creditHours: yup.number().required().min(0),
    maximumDegree: yup.number().required().min(0),
    isActive: yup.boolean().nullable(),
    isYearFail: yup.boolean().nullable(),
    isGraduationRequired: yup.boolean().nullable(),
    includeInGpa: yup.boolean().nullable(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        code: "",
        title: "",
        description: "",
        courseCategoryId: null,
        courseTypeId: null,
        gradeScaleId: null,
        creditHours: 0,
        maximumDegree: 0,
        isActive: true,
        isYearFail: false,
        isGraduationRequired: false,
        includeInGpa: true,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            title: values.title,
            code: values.code,
            description: values.description || "",
            universityId: 2,
            courseCategoryId: values.courseCategoryId,
            courseTypeId: values.courseTypeId,
            gradeScaleId: values.gradeScaleId,
            isActive: values.isActive ?? true,
            creditHours: values.creditHours || 0,
            isYearFail: values.isYearFail ?? false,
            isGraduationRequired: values.isGraduationRequired ?? false,
            includeInGpa: values.includeInGpa ?? true,
            maximumDegree: values.maximumDegree || 0,
        };

        if (editData.value != null) {
            payload.id = editData.value.id;
            courseStore.updateCourse(payload);
        } else {
            courseStore.createCourse(payload);
        }
        visible.value = false;
    },
    (errors) => {
        console.log(errors);
    }
);

watch(visible, (newValue) => {
    if (newValue) {
        courseCategoryStore.getCourseCategories();
        courseTypeStore.getCourseTypes();
        gradeScaleStore.getGradeScales();
    }
    if (newValue && isEdit.value) {
        setValues({
            code: editData.value.code,
            title: editData.value.title,
            description: editData.value.description,
            courseCategoryId: editData.value.courseCategoryId,
            courseTypeId: editData.value.courseTypeId,
            gradeScaleId: editData.value.gradeScaleId,
            creditHours: editData.value.creditHours || 0,
            maximumDegree: editData.value.maximumDegree || 0,
            isActive: editData.value.isActive ?? true,
            isYearFail: editData.value.isYearFail ?? false,
            isGraduationRequired: editData.value.isGraduationRequired ?? false,
            includeInGpa: editData.value.includeInGpa ?? true,
        });
    } else if (newValue) {
        resetForm();
    } else {
        editData.value = null;
    }
});
</script>

