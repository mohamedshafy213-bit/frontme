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
                <InputTextValid name="description" />
            </div>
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
            <div v-if="isEdit" class="flex flex-row gap-2 w-full items-center">
                <CheckboxValid name="isActive" />
                <label for="isActive">{{ t("sis.course.isActive") }}</label>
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
import * as yup from "yup";

const courseStore = useCourseStore();
const courseCategoryStore = useCourseCategoryStore();
const { t } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    code: yup.string().required().max(30),
    title: yup.string().required().max(100),
    description: yup.string().nullable().max(500),
    courseCategoryId: yup.number().required(),
    isActive: yup.boolean().nullable(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        code: "",
        title: "",
        description: "",
        courseCategoryId: null,
        isActive: true,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            code: values.code,
            title: values.title,
            description: values.description || "",
            universityId: 2,
            courseCategoryId: values.courseCategoryId,
            isActive: values.isActive ?? true,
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
    }
    if (newValue && isEdit.value) {
        setValues({
            code: editData.value.code,
            title: editData.value.title,
            description: editData.value.description,
            courseCategoryId: editData.value.courseCategoryId,
            isActive: editData.value.isActive,
        });
    } else if (newValue) {
        resetForm();
    } else {
        editData.value = null;
    }
});
</script>

