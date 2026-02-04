<template>
    <Dialog
        v-model:visible="visible"
        :title="
            isEdit
                ? t('sis.degreeDivision.editDegreeDivision')
                : t('sis.degreeDivision.addDegreeDivision')
        "
        :subtitle="
            isEdit
                ? t('sis.degreeDivision.editDegreeDivisionSubtitle')
                : t('sis.degreeDivision.addDegreeDivisionSubtitle')
        "
        icon="CirclePercent"
    >
        <div class="flex flex-col gap-4">
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="nameAr" class="required">{{ t("sis.degreeDivision.nameAr") }}</label>
                    <InputTextValid name="nameAr" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="nameEn" class="required">{{ t("sis.degreeDivision.nameEn") }}</label>
                    <InputTextValid name="nameEn" />
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="code" class="required">{{ t("code") }}</label>
                    <InputTextValid name="code" :disabled="isEdit" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="sortOrder">{{ t("sis.degreeDivision.sortOrder") }}</label>
                    <InputTextValid name="sortOrder" type="number" />
                </div>
            </div>
            <div v-if="isEdit" class="flex flex-row gap-3 w-full items-center p-3 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700">
                <CheckboxValid name="isActive" />
                <div class="flex flex-col">
                    <label for="isActive" class="font-medium">{{ t("sis.degreeDivision.isActive") }}</label>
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
import { useDegreeDivisionStore } from "../../stores/degreeDivisionStore";
import * as yup from "yup";

const degreeDivisionStore = useDegreeDivisionStore();
const { t } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    code: yup.string().required().max(50),
    nameAr: yup.string().required().max(100),
    nameEn: yup.string().required().max(100),
    sortOrder: yup.number().nullable(),
    isActive: yup.boolean().nullable(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        code: "",
        nameAr: "",
        nameEn: "",
        sortOrder: 0,
        isActive: true,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            code: values.code,
            nameAr: values.nameAr,
            nameEn: values.nameEn,
            sortOrder: values.sortOrder ?? 0,
            isActive: values.isActive ?? true,
        };

        if (editData.value != null) {
            payload.id = editData.value.id;
            degreeDivisionStore.updateDegreeDivision(payload);
        } else {
            degreeDivisionStore.createDegreeDivision(payload);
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
            nameAr: editData.value.nameAr,
            nameEn: editData.value.nameEn,
            sortOrder: editData.value.sortOrder ?? 0,
            isActive: editData.value.isActive ?? true,
        });
    } else if (newValue) {
        resetForm({
            values: {
                code: "",
                nameAr: "",
                nameEn: "",
                sortOrder: 0,
                isActive: true,
            },
        });
    } else {
        editData.value = null;
    }
});
</script>

