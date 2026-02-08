<template>
    <Dialog v-model:visible="visible" :title="isEdit
        ? t('structure.room.editRoom')
        : t('structure.room.addRoom')
        " :subtitle="isEdit
            ? t('structure.room.editRoomSubtitle')
            : t('structure.room.addRoomSubtitle')
            " icon="Scale">
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="code">{{ t("structure.room.code") }}</label>
                <InputTextValid name="code" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="title">{{ t("structure.room.title") }}</label>
                <InputTextValid name="title" />
            </div>

            <div class="flex flex-col gap-1 w-full">
                <label for="capacity">{{ t("structure.room.capacity") }}</label>
                <InputTextValid name="capacity" />
            </div>
            <div class="flex flex-row gap-2 w-full items-center">
                <CheckboxValid name="isActive" />
                <label for="isActive">{{ t("structure.room.isActive") }}</label>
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
    title: yup.string().required().min(1),
    capacity: yup.number(),
    isActive: yup.boolean(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        code: "",
        capacity: "",
        title: "",
        isActive: true,
    },
});

const onSubmit = handleSubmit(
    async (values) => {
        const payload = {
            floorId: props.floorId,
            code: values.code,
            title: values.title,
            capacity: values.capacity,
            isActive: values.isActive,
        };

        try {
            if (editData.value != null) {
                payload.id = editData.value.id;
                await buildingStore.updateRoom(payload);
            } else {
                await buildingStore.createRoom(payload);
            }
            emit("saved", props.floorId);
            
            visible.value = false;
        } catch (error) {
            console.error("Error saving Room", error);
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