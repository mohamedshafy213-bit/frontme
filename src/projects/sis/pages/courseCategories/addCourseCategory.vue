<template>
    <Dialog
        v-model:visible="visible"
        :title="
            isEdit
                ? t('sis.courseCategory.editCourseCategory')
                : t('sis.courseCategory.addCourseCategory')
        "
        :subtitle="
            isEdit
                ? t('sis.courseCategory.editCourseCategorySubtitle')
                : t('sis.courseCategory.addCourseCategorySubtitle')
        "
        icon="Layers2"
    >
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="code" class="required">{{ t("code") }}</label>
                <InputTextValid name="code" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="title" class="required">{{ t("title") }}</label>
                <InputTextValid name="title" />
            </div>
            <div v-if="isEdit" class="flex flex-row gap-2 w-full items-center">
                <CheckboxValid name="isActive" />
                <label for="isActive">{{ t("isActive") }}</label>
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
import { useCourseCategoryStore } from "../../stores/courseCategoryStore";
import * as yup from "yup";

const courseCategoryStore = useCourseCategoryStore();
const { t } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    code: yup.string().required().max(50),
    title: yup.string().required().max(100),
    isActive: yup.boolean().nullable(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        code: "",
        title: "",
        isActive: true,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            code: values.code,
            title: values.title,
            universityId: 1,
            isActive: values.isActive,
        };

        if (editData.value != null) {
            payload.id = editData.value.id;
            courseCategoryStore.updateCourseCategory(payload);
        } else {
            courseCategoryStore.createCourseCategory(payload);
        }
        visible.value = false;
    },
    (errors) => {
        console.log(errors);
    }
);

watch(visible, (newValue) => {
    if (newValue && isEdit.value) {
        setValues({
            code: editData.value.code,
            title: editData.value.title,
            isActive: editData.value.isActive,
        });
    } else if (newValue) {
        resetForm({
            values: {
                code: "",
                title: "",
                isActive: true,
            },
        });
    } else {
        editData.value = null;
    }
});
</script>

