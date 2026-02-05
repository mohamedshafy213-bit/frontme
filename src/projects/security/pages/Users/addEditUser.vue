<template>
    <Dialog
        v-model:visible="visible"
        :title="
            isEdit
                ? t('sec.users.editUser')
                : t('sec.users.addUser')
        "
        :subtitle="
            isEdit
                ? t('sec.users.editUserSubtitle')
                : t('sec.users.addUserSubtitle')
        "
        icon="User"
    >
        <div class="flex flex-col gap-4">
            <div v-if="!isEdit" class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="empSerial" class="required">{{ t("sec.employees.employeeName") }}</label>
                    <SelectValid 
                        name="empSerial" 
                        :options="groupManageStore.allEmployees" 
                        optionLabel="employeeName" 
                        optionValue="id"
                        :placeholder="t('sec.employees.selectEmployee')"
                        :filter="true"
                    />
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="userName" class="required">{{ t("sec.users.username") }}</label>
                    <InputTextValid name="userName" />
                </div>
                <div v-if="!isEdit" class="flex flex-col gap-1 w-full">
                    <label for="userPassword" class="required">{{ t("sec.users.password") }}</label>
                    <InputTextValid name="userPassword" type="password" />
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="sign">{{ t("sec.users.signature") }}</label>
                    <InputTextValid name="sign" />
                </div>
                <div v-if="isEdit" class="flex flex-row gap-2 w-full items-center pt-6">
                    <CheckboxValid name="userActivation" />
                    <label for="userActivation">{{ t("sec.common.active") }}</label>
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
import { UseUsersStore } from "@/projects/security/stores/UsersStore";
import { UseGroupsManageStore } from "@/projects/security/stores/GroupsManageStore";
import { sha256 } from 'js-sha256';
import * as yup from "yup";

const userStore = UseUsersStore();
const groupManageStore = UseGroupsManageStore();
const { t } = useI18n();
const visible = defineModel("visible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const schema = yup.object().shape({
    empSerial: yup.number().nullable(),
    userName: yup.string().required().max(100),
    userPassword: yup.string().nullable(),
    sign: yup.string().nullable().max(100),
    userActivation: yup.boolean().nullable(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        empSerial: null,
        userName: "",
        userPassword: "",
        sign: "",
        userActivation: true,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        if (editData.value != null) {
            const payload = {
                id: editData.value.id,
                userName: values.userName,
                userActivation: values.userActivation ? 1 : 0,
                sign: values.sign || "",
            };
            userStore.editUser(payload);
        } else {
            if (!values.empSerial) {
                return;
            }
            if (!values.userPassword) {
                return;
            }
            const payload = {
                userName: values.userName,
                userPassword: sha256(values.userPassword),
                empSerial: values.empSerial,
                userActivation: values.userActivation ? 1 : 0,
                sign: values.sign || "",
            };
            userStore.addUser(payload);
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
            userName: editData.value.userName,
            sign: editData.value.sign || "",
            userActivation: editData.value.userActivation === 1 || editData.value.userActivation === true,
        });
    } else if (newValue) {
        resetForm();
    } else {
        editData.value = null;
    }
});
</script>
