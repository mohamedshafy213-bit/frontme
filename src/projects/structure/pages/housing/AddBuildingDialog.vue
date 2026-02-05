<template>
    <Dialog v-model:visible="visible" :title="isEdit
        ? t('structure.housing.editBuilding')
        : t('structure.housing.addBuilding')
        " :subtitle="isEdit
            ? t('structure.housing.editBuildingSubtitle')
            : t('structure.housing.addBuildingSubtitle')
            " icon="Scale">
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="code">{{ t("structure.housing.code") }}</label>
                <TextareaValid name="code" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="nameAr">{{ t("structure.housing.nameAr") }}</label>
                <InputTextValid name="nameAr" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="nameEn">{{ t("structure.housing.nameEn") }}</label>
                <InputTextValid name="nameEn" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="description">{{ t("structure.housing.description") }}</label>
                <TextareaValid name="description" />
            </div>
            <div class="flex flex-row gap-2 w-full items-center">
                <CheckboxValid name="isActive" />
                <label for="isActive">{{ t("structure.housing.isActive") }}</label>
            </div>
            <div class="flex flex-row items-center justify-center gap-3 w-full">
                <Button @click="onSubmit()" class="w-full max-w-40">{{
                    isEdit ? t("edit") : t("add")
                    }}</Button>
                <SecondaryButton @click="visible = false" class="w-full max-w-40">{{ t("cancel") }}</SecondaryButton>
            </div>
        </div>
    </Dialog>
</template>
<script setup>
import { useI18n } from "vue-i18n";
import { useBuildingStore } from "../../stores/housingStore";
import * as yup from "yup";

const props = defineProps({
    BuildingId: {
        type: Number,
        default: null,
    },
});

const emit = defineEmits(["saved"]);

const buildingStore = useBuildingStore();
const { t } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    title: yup.number().required().min(1)
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        code: 1,

    },
});

const onSubmit = handleSubmit(
    async (values) => {
        const payload = {
            BuildingId: props.BuildingId,
            code: values.code,
        };

        try {
            if (editData.value != null) {
                payload.id = editData.value.id;
                await buildingStore.updateBuilding(payload);
            } else {
                await buildingStore.createBuilding(payload);
            }
            emit("saved", props.BuildingId);
            visible.value = false;
        } catch (error) {
            console.error("Error saving building", error);
        }
    },
    (errors) => {
        console.log(errors);
    }
);

watch(visible, (newVisible) => {
    if (newVisible && isEdit.value) {
        setValues({
            title: editData.value.code,
        });
    } else if (newVisible) {
        resetForm();
    } else {
        editData.value = null;
    }
});
</script>
