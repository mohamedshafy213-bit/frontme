<template>
    <Dialog v-model:visible="visible" :title="isEdit
            ? t('structure.job.editJob')
            : t('structure.job.addJob')
        " :modal="true" :style="{ width: '30vw' }">
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="name" class="required">{{ t("structure.job.name") }}</label>
                <InputTextValid name="name" />
            </div>

            <div class="flex flex-row items-center justify-center gap-3 w-full mt-4">
                <Button @click="onSubmit()" class="w-full max-w-40">{{
                    isEdit ? t("common.save") : t("common.add")
                    }}</Button>
                <SecondaryButton @click="visible = false" class="w-full max-w-40">{{ t("common.cancel") }}
                </SecondaryButton>
            </div>
        </div>
    </Dialog>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { useForm } from "vee-validate";
import { useJobStore } from "../../stores/jobStore";
import * as yup from "yup";

const jobStore = useJobStore();
const { t } = useI18n();

const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    name: yup.string().required().min(1).max(100),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
});

const onSubmit = handleSubmit(
    async (values) => {
        const payload = {
            name: values.name,
            universityId: 1,
        };

        if (editData.value != null) {
            payload.id = editData.value.id;
            await jobStore.updateJob(payload);
        } else {
            await jobStore.createJob(payload);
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
            name: editData.value.name,
        });
    } else if (newValue) {
        resetForm({
            values: {
                name: "",
            },
        });
    } else {
        editData.value = null;
    }
});
</script>
