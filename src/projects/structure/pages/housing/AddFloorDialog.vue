<template>
    <Dialog v-model:visible="visible" :title="isEdit
        ? t('structure.floor.editfloor')
        : t('structure.Floor.addFloor')
        " :subtitle="isEdit
            ? t('structure.Floor.editFloorSubtitle')
            : t('structure.Floor.addFloorSubtitle')
            " icon="Scale">
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="code">{{ t("structure.Floor.code") }}</label>
                <TextareaValid name="code" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="nameAr">{{ t("structure.Floor.nameAr") }}</label>
                <InputTextValid name="nameAr" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="nameEn">{{ t("structure.Floor.nameEn") }}</label>
                <InputTextValid name="nameEn" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="description">{{ t("structure.Floor.description") }}</label>
                <TextareaValid name="description" />
            </div>
            <div class="flex flex-row gap-2 w-full items-center">
                <CheckboxValid name="isActive" />
                <label for="isActive">{{ t("structure.Floor.isActive") }}</label>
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
    floorId: {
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
                await buildingStore.updateFloor(payload);
            } else {
                await buildingStore.createFloor(payload);
            }
            emit("saved", props.floorId);
            visible.value = false;
        } catch (error) {
            console.error("Error saving floor", error);
        }
    },
    (errors) => {
        console.log(errors);
    }
);

watch(visible, (newVisible) => {
    if (newVisible && isEdit.value) {
        setValues({
            code: editData.value.code,
        });
    } else if (newVisible) {
        resetForm();
    } else {
        editData.value = null;
    }
});
</script>
