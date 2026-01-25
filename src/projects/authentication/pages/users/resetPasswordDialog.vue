<template>
    <Dialog
        v-model:visible="visible"
        :title="t('auth.user.resetPassword')"
        :subtitle="t('auth.user.resetPasswordSubtitle')"
        icon="Key"
    >
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="newPassword">{{ t("password") }}</label>
                <InputTextValid name="newPassword" type="password" />
            </div>

            <div class="flex flex-row items-center justify-center gap-3 w-full">
                <SecondaryButton
                    @click="visible = false"
                    class="w-full max-w-40"
                    >{{ t("cancel") }}</SecondaryButton
                >
                <Button @click="onSubmit()" class="w-full max-w-40">{{
                    t("auth.user.resetPassword")
                }}</Button>
            </div>
        </div>
    </Dialog>
</template>
<script setup>
import { useI18n } from "vue-i18n";
import { useUserStore } from "../../stores/userStore.js";
import * as yup from "yup";

const userStore = useUserStore();
const { t } = useI18n();
const visible = defineModel("visible");
const props = defineProps({
    userId: String,
});
const schema = yup.object().shape({
    newPassword: validatePassword(),
});
const { handleSubmit, defineField } = useForm({
    validationSchema: schema,
});

const onSubmit = handleSubmit(
    (values) => {
        userStore.resetPassword(props.userId, values);
        visible.value = false;
    },
    (errors) => {
        console.log(errors);
    }
);
</script>
