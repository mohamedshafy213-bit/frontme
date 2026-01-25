<template>
    <Dialog
        v-model:visible="visible"
        :title="t('auth.user.changePassword')"
        :subtitle="t('auth.user.changePasswordSubtitle')"
        icon="Key"
    >
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="oldPassword">{{
                    t("auth.user.oldPassword")
                }}</label>
                <InputTextValid name="oldPassword" type="password" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="password">{{ t("password") }}</label>
                <InputTextValid name="password" type="password" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="passwordConfirmation">{{
                    t("passwordConfirmation")
                }}</label>
                <InputTextValid name="passwordConfirmation" type="password" />
            </div>
            <div class="flex flex-row items-center justify-center gap-3 w-full">
                <SecondaryButton
                    @click="visible = false"
                    class="w-full max-w-40"
                    >{{ t("cancel") }}</SecondaryButton
                >
                <Button @click="onSubmit()" class="w-full max-w-40">{{
                    t("auth.user.changePassword")
                }}</Button>
            </div>
        </div>
    </Dialog>
</template>
<script setup>
import { useI18n } from "vue-i18n";
import { useUserSettingsStore } from "../../stores/userSettingsStore.js";
import * as yup from "yup";

const userSettingsStore = useUserSettingsStore();
const { t } = useI18n();
const visible = defineModel("visible");
const props = defineProps({
    isEdit: Boolean,
    isMainDepartment: Boolean,
});
const isEdit = computed(() => props.isEdit);
const schema = yup.object().shape({
    oldPassword: validatePassword(),
    password: validatePassword(),
    passwordConfirmation: validatePasswordConfirmation(),
});
const { handleSubmit, defineField } = useForm({
    validationSchema: schema,
});

const onSubmit = handleSubmit(
    (values) => {
        userSettingsStore.changePassword(values);
        visible.value = false;
    },
    (errors) => {
        console.log(errors);
    }
);
</script>
