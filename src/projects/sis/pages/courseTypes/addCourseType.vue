<template>
    <Dialog
        v-model:visible="visible"
        :title="
            isEdit
                ? t('sis.courseType.editCourseType')
                : t('sis.courseType.addCourseType')
        "
        :subtitle="
            isEdit
                ? t('sis.courseType.editCourseTypeSubtitle')
                : t('sis.courseType.addCourseTypeSubtitle')
        "
        icon="BookOpen"
    >
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="name" class="required">{{ t("name") }}</label>
                <InputTextValid name="name" />
            </div>
            <div class="flex flex-row gap-2 w-full items-center">
                <CheckboxValid name="showInCalendar" />
                <label for="showInCalendar">{{ t("sis.courseType.showInCalendar") }}</label>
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
import { useCourseTypeStore } from "../../stores/courseTypeStore";
import * as yup from "yup";

const courseTypeStore = useCourseTypeStore();
const { t } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    name: yup.string().required().max(100),
    showInCalendar: yup.boolean().nullable(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        name: "",
        showInCalendar: true,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            name: values.name,
            showInCalendar: values.showInCalendar ?? true,
        };

        if (editData.value != null) {
            payload.id = editData.value.id;
            courseTypeStore.updateCourseType(payload);
        } else {
            courseTypeStore.createCourseType(payload);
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
            name: editData.value.name,
            showInCalendar: editData.value.showInCalendar ?? true,
        });
    } else if (newValue) {
        resetForm({
            values: {
                name: "",
                showInCalendar: true,
            },
        });
    } else {
        editData.value = null;
    }
});
</script>

