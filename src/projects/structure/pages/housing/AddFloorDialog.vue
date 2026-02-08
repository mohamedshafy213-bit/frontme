<template>
    <Dialog v-model:visible="visible" :title="isEdit
        ? t('structure.Floor.editfloor')
        : t('structure.Floor.addFloor')
        " :subtitle="isEdit
            ? t('structure.Floor.editFloorSubtitle')
            : t('structure.Floor.addFloorSubtitle')
            " icon="Scale">
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="code">{{ t("structure.Floor.code") }}</label>
                <InputTextValid name="code" />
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
                <label for="isActive">{{ t("structure.Floor.Activity") }}</label>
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
    buildingId: {
        type: Number,
        default: null,
    },
    floorId: {
        type: Number,
        default: null,
    }
});

const emit = defineEmits(["saved"]);

const buildingStore = useBuildingStore();
const { t } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    code: yup.string().required().min(1),
    nameAr: yup.string().required().min(1),
    nameEn: yup.string().required().min(1),
    description: yup.string().nullable(),
    isActive: yup.boolean(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        code: "",
        nameAr: "",
        nameEn: "",
        description: "",
        isActive: true,
    },
});

const onSubmit = handleSubmit(
    async (values) => {
        debugger
        const payload = {
            BuildingId: props.buildingId,
            code: values.code,
            nameAr: values.nameAr,
            nameEn: values.nameEn,
            description: values.description || null,
            isActive: values.isActive,
        };

        try {
            var response;
            if (editData.value != null) {
                response = payload.id = editData.value.id;
                await buildingStore.updateFloor(payload);
            } else {
                response = await buildingStore.createFloor(payload);
            }
            emit("saved", {
                buildingId: props.buildingId,
                floorId: response.singleObject.id,
            });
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
