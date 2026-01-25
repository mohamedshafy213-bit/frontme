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
            <div class="flex flex-col gap-1 w-full">
                <label for="universityId">{{ t("sis.room.university") }}</label>
                <SelectValid
                    name="universityId"
                    :options="roomStore.universities"
                    optionLabel="name"
                    optionValue="id"
                    :placeholder="t('sis.room.selectUniversity')"
                />
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="code">{{ t("sis.room.code") }}</label>
                    <InputTextValid name="code" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="title">{{ t("sis.room.title") }}</label>
                    <InputTextValid name="title" />
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="building">{{ t("sis.room.building") }}</label>
                    <InputTextValid name="building" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="floor">{{ t("sis.room.floor") }}</label>
                    <InputTextValid name="floor" />
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="capacity">{{ t("sis.room.capacity") }}</label>
                    <InputTextValid name="capacity" type="number" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="roomType">{{ t("sis.room.roomType") }}</label>
                    <SelectValid
                        name="roomType"
                        :options="roomTypeOptions"
                        optionLabel="name"
                        optionValue="id"
                        :placeholder="t('sis.room.selectRoomType')"
                    />
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-row gap-2 w-full items-center">
                    <CheckboxValid name="hasProjector" />
                    <label for="hasProjector">{{ t("sis.room.hasProjector") }}</label>
                </div>
                <div class="flex flex-row gap-2 w-full items-center">
                    <CheckboxValid name="hasComputer" />
                    <label for="hasComputer">{{ t("sis.room.hasComputer") }}</label>
                </div>
            </div>
            <div v-if="isEdit" class="flex flex-row gap-2 w-full items-center">
                <CheckboxValid name="isActive" />
                <label for="isActive">{{ t("sis.room.isActive") }}</label>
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
const { t, locale } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

// Computed room type options based on locale
const roomTypeOptions = computed(() => {
    return roomStore.roomTypes.map(type => ({
        id: type.id,
        name: locale.value === 'ar' ? type.nameAr : type.name,
    }));
});

const schema = yup.object().shape({
    universityId: yup.number().required(),
    code: yup.string().nullable().max(30),
    title: yup.string().nullable().max(100),
    building: yup.string().nullable().max(100),
    floor: yup.string().nullable().max(20),
    capacity: yup.number().nullable().min(0),
    roomType: yup.number().required().min(0).max(5),
    hasProjector: yup.boolean(),
    hasComputer: yup.boolean(),
    isActive: yup.boolean().nullable(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        hasProjector: false,
        hasComputer: false,
        isActive: true,
        roomType: 0,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            universityId: values.universityId,
            code: values.code || null,
            title: values.title || null,
            building: values.building || null,
            floor: values.floor || null,
            capacity: values.capacity ? Number(values.capacity) : null,
            roomType: values.roomType,
            hasProjector: values.hasProjector,
            hasComputer: values.hasComputer,
        };

        if (editData.value != null) {
            payload.id = editData.value.id;
            payload.isActive = values.isActive;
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

watchEffect(() => {
    if (visible.value && editData.value != null) {
        setValues({
            universityId: editData.value.universityId,
            code: editData.value.code,
            title: editData.value.title,
            building: editData.value.building,
            floor: editData.value.floor,
            capacity: editData.value.capacity,
            roomType: editData.value.roomType,
            hasProjector: editData.value.hasProjector,
            hasComputer: editData.value.hasComputer,
            isActive: editData.value.isActive,
        });
    } else if (visible.value) {
        resetForm();
    } else {
        editData.value = null;
    }
});
</script>
