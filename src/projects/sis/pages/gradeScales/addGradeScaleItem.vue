<template>
    <Dialog
        v-model:visible="visible"
        :title="
            isEdit
                ? t('sis.gradeScaleItem.editItem')
                : t('sis.gradeScaleItem.addItem')
        "
        :subtitle="
            isEdit
                ? t('sis.gradeScaleItem.editItemSubtitle')
                : t('sis.gradeScaleItem.addItemSubtitle')
        "
        icon="ListOrdered"
    >
        <div class="flex flex-col gap-4">
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="title">{{ t("sis.gradeScaleItem.title") }}</label>
                    <InputTextValid name="title" :placeholder="t('sis.gradeScaleItem.titlePlaceholder')" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="gpaValue">{{ t("sis.gradeScaleItem.gpaValue") }}</label>
                    <InputTextValid name="gpaValue" type="number" step="0.01" />
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="minPercent">{{ t("sis.gradeScaleItem.minPercent") }}</label>
                    <InputTextValid name="minPercent" type="number" step="0.1" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="maxPercent">{{ t("sis.gradeScaleItem.maxPercent") }}</label>
                    <InputTextValid name="maxPercent" type="number" step="0.1" />
                </div>
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="description">{{ t("description") }}</label>
                <InputTextValid name="description" :placeholder="t('sis.gradeScaleItem.descriptionPlaceholder')" />
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="sortOrder">{{ t("sis.gradeScaleItem.sortOrder") }}</label>
                    <InputTextValid name="sortOrder" type="number" />
                </div>
                <div class="flex flex-row gap-2 w-full items-center pt-6">
                    <CheckboxValid name="isPassing" />
                    <label for="isPassing">{{ t("sis.gradeScaleItem.isPassing") }}</label>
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
import { useGradeScaleStore } from "../../stores/gradeScaleStore";
import * as yup from "yup";

const props = defineProps({
    gradeScaleId: {
        type: Number,
        default: null,
    },
});

const emit = defineEmits(["saved"]);

const gradeScaleStore = useGradeScaleStore();
const { t } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    title: yup.string().required().min(1).max(10),
    gpaValue: yup.number().required().min(0),
    minPercent: yup.number().required().min(0).max(100),
    maxPercent: yup.number().required().min(0).max(100),
    description: yup.string().nullable().max(50),
    sortOrder: yup.number().required().min(0),
    isPassing: yup.boolean(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        isPassing: true,
        sortOrder: 0,
        gpaValue: 0,
        minPercent: 0,
        maxPercent: 100,
    },
});

const onSubmit = handleSubmit(
    async (values) => {
        const payload = {
            gradeScaleId: props.gradeScaleId,
            title: values.title,
            gpaValue: Number(values.gpaValue),
            minPercent: Number(values.minPercent),
            maxPercent: Number(values.maxPercent),
            description: values.description || null,
            sortOrder: Number(values.sortOrder),
            isPassing: values.isPassing,
        };

        try {
            if (editData.value != null) {
                payload.id = editData.value.id;
                await gradeScaleStore.updateGradeScaleItem(payload);
            } else {
                await gradeScaleStore.createGradeScaleItem(payload);
            }
            emit("saved", props.gradeScaleId);
            visible.value = false;
        } catch (error) {
            console.error("Error saving grade scale item:", error);
        }
    },
    (errors) => {
        console.log(errors);
    }
);

watchEffect(() => {
    if (visible.value && editData.value != null) {
        setValues({
            title: editData.value.title,
            gpaValue: editData.value.gpaValue,
            minPercent: editData.value.minPercent,
            maxPercent: editData.value.maxPercent,
            description: editData.value.description,
            sortOrder: editData.value.sortOrder,
            isPassing: editData.value.isPassing,
        });
    } else if (visible.value) {
        resetForm();
    } else {
        editData.value = null;
    }
});
</script>

