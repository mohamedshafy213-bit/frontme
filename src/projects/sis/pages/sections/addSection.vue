<template>
    <Dialog
        v-model:visible="visible"
        :title="
            isEdit
                ? t('sis.section.editSection')
                : t('sis.section.addSection')
        "
        :subtitle="
            isEdit
                ? t('sis.section.editSectionSubtitle')
                : t('sis.section.addSectionSubtitle')
        "
        icon="LayoutGrid"
    >
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="name">{{ t("name") }}</label>
                <InputTextValid name="name" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="universityId">{{ t("sis.section.university") }}</label>
                <SelectValid
                    name="universityId"
                    :options="sectionStore.universities"
                    optionLabel="name"
                    optionValue="id"
                    :placeholder="t('sis.section.selectUniversity')"
                />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="academicYearId">{{ t("sis.section.academicYear") }}</label>
                <SelectValid
                    name="academicYearId"
                    :options="sectionStore.academicYears"
                    optionLabel="name"
                    optionValue="id"
                    :placeholder="t('sis.section.selectAcademicYear')"
                />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="academicLevelId">{{ t("sis.section.academicLevel") }}</label>
                <SelectValid
                    name="academicLevelId"
                    :options="sectionStore.academicLevels"
                    optionLabel="name"
                    optionValue="id"
                    :placeholder="t('sis.section.selectAcademicLevel')"
                    showClear
                />
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="capacity">{{ t("sis.section.capacity") }}</label>
                    <InputTextValid name="capacity" type="number" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="sortOrder">{{ t("sis.section.sortOrder") }}</label>
                    <InputTextValid name="sortOrder" type="number" />
                </div>
            </div>
            <div class="flex flex-row gap-2 w-full">
                <label for="isActive">{{ t("sis.section.isActive") }}</label>
                <CheckboxValid name="isActive" />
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
import { useSectionStore } from "../../stores/sectionStore";
import * as yup from "yup";

const sectionStore = useSectionStore();
const { t } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    name: yup.string().required().min(1).max(50),
    universityId: yup.number().required(),
    academicYearId: yup.number().required(),
    academicLevelId: yup.number().nullable(),
    capacity: yup.number().nullable().min(0),
    sortOrder: yup.number().required().min(0),
    isActive: yup.boolean().required(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        isActive: true,
        sortOrder: 0,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            name: values.name,
            universityId: values.universityId,
            academicYearId: values.academicYearId,
            academicLevelId: values.academicLevelId || null,
            capacity: values.capacity ? Number(values.capacity) : null,
            sortOrder: Number(values.sortOrder),
            isActive: values.isActive,
        };

        if (editData.value != null) {
            payload.id = editData.value.id;
            sectionStore.updateSection(payload);
        } else {
            sectionStore.createSection(payload);
        }
        visible.value = false;
    },
    (errors) => {
        console.log(errors);
    }
);

watchEffect(() => {
    if (visible.value && editData.value != null) {
        setValues({
            name: editData.value.name,
            universityId: editData.value.universityId,
            academicYearId: editData.value.academicYearId,
            academicLevelId: editData.value.academicLevelId,
            capacity: editData.value.capacity,
            sortOrder: editData.value.sortOrder,
            isActive: editData.value.isActive,
        });
    } else if (visible.value) {
        resetForm();
    } else {
        editData.value = null;
    }
});
</script>

