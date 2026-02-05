<template>
    <Dialog
        v-model:visible="visible"
        :title="
            isEdit
                ? t('sis.room.editRoom')
                : t('sis.room.addRoom')
        "
        :subtitle="
            isEdit
                ? t('sis.room.editRoomSubtitle')
                : t('sis.room.addRoomSubtitle')
        "
        icon="DoorOpen"
    >
        <div class="flex flex-col gap-4">
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="code" class="required">{{ t("sis.room.code") }}</label>
                    <InputTextValid name="code" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="title" class="required">{{ t("name") }}</label>
                    <InputTextValid name="title" />
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="capacity">{{ t("sis.room.capacity") }}</label>
                    <InputTextValid name="capacity" type="number" />
                </div>
                <div v-if="isEdit" class="flex flex-row gap-2 w-full items-center pt-6">
                    <CheckboxValid name="isActive" />
                    <label for="isActive">{{ t("sis.room.isActive") }}</label>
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
import { useRoomStore } from "../../stores/roomStore";
import * as yup from "yup";

const roomStore = useRoomStore();
const { t } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    code: yup.string().required().max(30),
    title: yup.string().required().max(100),
    capacity: yup.number().nullable().min(0),
    isActive: yup.boolean().nullable(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        code: "",
        title: "",
        capacity: 0,
        isActive: true,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            code: values.code,
            title: values.title,
            capacity: values.capacity ? Number(values.capacity) : 0,
            universityId: 2,
            isActive: values.isActive ?? true,
        };

        if (editData.value != null) {
            payload.id = editData.value.id;
            roomStore.updateRoom(payload);
        } else {
            roomStore.createRoom(payload);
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
            title: editData.value.title,
            capacity: editData.value.capacity,
            isActive: editData.value.isActive,
        });
    } else if (newValue) {
        resetForm();
    } else {
        editData.value = null;
    }
});
</script>
