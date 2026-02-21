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
            <div class="flex flex-col gap-2 w-full">
                <div class="flex flex-row gap-2 items-center">
                    <CheckboxValid name="showInCalendar" />
                    <label for="showInCalendar">{{ t("sis.courseType.showInCalendar") }}</label>
                </div>
                <div class="flex flex-wrap gap-x-6 gap-y-2">
                    <div class="flex flex-row gap-2 items-center">
                        <CheckboxValid name="isDiscipline" />
                        <label for="isDiscipline">{{ t("sis.courseType.isDiscipline") }}</label>
                    </div>
                    <div class="flex flex-row gap-2 items-center">
                        <CheckboxValid name="isBonus" />
                        <label for="isBonus">{{ t("sis.courseType.isBonus") }}</label>
                    </div>
                    <div class="flex flex-row gap-2 items-center">
                        <CheckboxValid name="isAttendance" />
                        <label for="isAttendance">{{ t("sis.courseType.isAttendance") }}</label>
                    </div>
                    <div class="flex flex-row gap-2 items-center">
                        <CheckboxValid name="isScientific" />
                        <label for="isScientific">{{ t("sis.courseType.isScientific") }}</label>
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
    isDiscipline: yup.boolean().nullable(),
    isBonus: yup.boolean().nullable(),
    isAttendance: yup.boolean().nullable(),
    isScientific: yup.boolean().nullable(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        name: "",
        showInCalendar: true,
        isDiscipline: false,
        isBonus: false,
        isAttendance: false,
        isScientific: false,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            name: values.name,
            showInCalendar: values.showInCalendar ?? true,
            isDiscipline: values.isDiscipline ?? false,
            isBonus: values.isBonus ?? false,
            isAttendance: values.isAttendance ?? false,
            isScientific: values.isScientific ?? false,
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
            isDiscipline: editData.value.isDiscipline ?? false,
            isBonus: editData.value.isBonus ?? false,
            isAttendance: editData.value.isAttendance ?? false,
            isScientific: editData.value.isScientific ?? false,
        });
    } else if (newValue) {
        resetForm({
            values: {
                name: "",
                showInCalendar: true,
                isDiscipline: false,
                isBonus: false,
                isAttendance: false,
                isScientific: false,
            },
        });
    } else {
        editData.value = null;
    }
});
</script>

