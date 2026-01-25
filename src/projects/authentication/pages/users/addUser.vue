<template>
    <Dialog
        v-model:visible="visible"
        :title="isEdit ? t('auth.user.editUser') : t('auth.user.addUser')"
        :subtitle="
            isEdit
                ? t('auth.user.editUserSubtitle')
                : t('auth.user.addUserSubtitle')
        "
        icon="UserPlus"
    >
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="employeeId">{{ t("auth.user.employee") }}</label>
                <SelectValid
                    :options="userStore.employees"
                    optionLabel="fullName"
                    optionValue="id"
                    name="employeeId"
                    :filter="true"
                    :placeholder="t('auth.user.employeePlaceholder')"
                />
            </div>
            <div v-if="!isEdit" class="flex flex-col gap-1 w-full">
                <label for="username">{{ t("username") }}</label>
                <InputTextValid name="username" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="email">{{ t("email") }}</label>
                <InputTextValid name="email" />
            </div>
            <div v-if="!isEdit" class="flex flex-col gap-1 w-full">
                <label for="password">{{ t("password") }}</label>
                <InputTextValid name="password" />
            </div>
            <div class="flex flex-col gap-1 w-full">
                <label for="role">{{ t("auth.user.role") }}</label>
                <MultiSelect
                    v-model="role"
                    :options="userStore.roles"
                    optionLabel="name"
                    optionValue="id"
                    name="role"
                />
            </div>
            <div v-if="!isEdit" class="flex flex-row gap-2 w-full">
                <label for="isActive">{{ t("active") }}</label>
                <CheckboxValid name="isActive" />
            </div>

            <div class="flex flex-row items-center justify-center gap-3 w-full">
                <SecondaryButton
                    @click="visible = false"
                    class="w-full max-w-40"
                    >{{ t("cancel") }}</SecondaryButton
                >
                <Button @click="onSubmit()" class="w-full max-w-40">{{
                    isEdit ? t("edit") : t("add")
                }}</Button>
            </div>
        </div>
    </Dialog>
</template>
<script setup>
import { useI18n } from "vue-i18n";
import { useUserStore } from "../../stores/userStore";
import * as yup from "yup";

const userStore = useUserStore();
const { t } = useI18n();
const visible = defineModel("visible");
const props = defineProps({
    editData: Object,
});
const isEdit = computed(() => props.editData != null);
const schema = yup.object().shape({
    username: validateName(),
    email: validateEmail(),
    password: validatePassword(),
    isActive: validateBoolean(),
    employeeId: yup.string(),
});
const { handleSubmit, setValues } = useForm({
    validationSchema: schema,
});
const role = ref([]);
const onSubmit = handleSubmit(
    (values) => {
        values.roleIds = role.value;
        if (props.editData != null) {
            userStore.updateUser(props.editData.id, values);
        } else {
            userStore.createUser(values);
        }
        visible.value = false;
    },
    (errors) => {
        console.log(errors);
    }
);
watch(visible, (newVal) => {
    if (newVal) {
        if (props.editData != null) {
            role.value = props.editData.roles.map((role) => role.id);
            setValues({
                username: props.editData.username,
                email: props.editData.email,
                isActive: props.editData.isActive,
                password: "abcd1234",
                employeeId: props.editData.employeeId,
            });
        }
    }
});
</script>
