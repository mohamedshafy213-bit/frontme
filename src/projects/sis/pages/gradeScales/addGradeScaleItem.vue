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
            <div class="flex flex-col gap-1 w-full">
                <label for="title" class="required">{{ t("sis.gradeScaleItem.title") }}</label>
                <InputTextValid name="title" :placeholder="t('sis.gradeScaleItem.titlePlaceholder')" />
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="minPercent" class="required">{{ t("sis.gradeScaleItem.minPercent") }}</label>
                    <InputTextValid name="minPercent" type="number" step="0.1" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="maxPercent" class="required">{{ t("sis.gradeScaleItem.maxPercent") }}</label>
                    <InputTextValid name="maxPercent" type="number" step="0.1" />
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
    title: yup.string().required().min(1).max(50),
    minPercent: yup.number().required().min(0).max(100),
    maxPercent: yup.number().required().min(0).max(100),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        minPercent: 0,
        maxPercent: 100,
    },
});

const onSubmit = handleSubmit(
    async (values) => {
        const payload = {
            gradeScaleId: props.gradeScaleId,
            title: values.title,
            minPercent: Number(values.minPercent),
            maxPercent: Number(values.maxPercent),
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

watch(visible, (newVisible) => {
    if (newVisible && isEdit.value) {
        setValues({
            title: editData.value.title,
            minPercent: editData.value.minPercent,
            maxPercent: editData.value.maxPercent,
        });
    } else if (newVisible) {
        resetForm();
    } else {
        editData.value = null;
    }
});
</script>

