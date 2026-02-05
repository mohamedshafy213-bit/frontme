<template>
    <Dialog
        v-model:visible="visible"
        :title="
            isEdit
                ? t('sis.academicLevel.editAcademicLevel')
                : t('sis.academicLevel.addAcademicLevel')
        "
        :subtitle="
            isEdit
                ? t('sis.academicLevel.editAcademicLevelSubtitle')
                : t('sis.academicLevel.addAcademicLevelSubtitle')
        "
        icon="GraduationCap"
    >
        <div class="flex flex-col gap-4">
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="title" class="required">{{ t("sis.academicLevel.title") }}</label>
                    <InputTextValid name="title" />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="shortName" class="required">{{ t("sis.academicLevel.shortName") }}</label>
                    <InputTextValid name="shortName" />
                </div>
            </div>

            <!-- Parent Level TreeSelect -->
            <div class="flex flex-col gap-1 w-full">
                <label for="parentLevel">{{ t("sis.academicLevel.parentLevel") }}</label>
                <TreeSelect
                    v-model="selectedParentId"
                    :options="academicLevelStore.academicLevels"
                    :placeholder="t('sis.academicLevel.selectParentLevel')"
                    class="w-full"
                    selectionMode="single"
                />
            </div>

            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="sortOrder">{{ t("sis.academicLevel.sortOrder") }}</label>
                    <InputTextValid name="sortOrder" type="number" />
                </div>
            </div>

            <div class="flex flex-row gap-3 w-full items-center p-3 bg-surface-50 dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700">
                <CheckboxValid name="isActive" />
                <div class="flex flex-col">
                    <label for="isActive" class="font-medium">{{ t("sis.academicLevel.isActive") }}</label>
                    <span class="text-xs text-surface-500">{{ t("sis.academicLevel.isActiveHint") }}</span>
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
import { useForm } from "vee-validate";
import { useAcademicLevelStore } from "../../stores/academicLevelStore";
import TreeSelect from "@/volt/TreeSelect.vue";
import * as yup from "yup";

const academicLevelStore = useAcademicLevelStore();
const { t } = useI18n();

const visible = defineModel("visible");
const editData = defineModel("editData");
const selectedTreeNode = defineModel("selectedTreeNode");

const isEdit = computed(() => editData.value != null);

// Parent ID selection (not validated, optional)
const selectedParentId = ref(null);

const schema = yup.object().shape({
    title: yup.string().required().min(1).max(100),
    shortName: yup.string().required().min(1).max(20),
    sortOrder: yup.number().nullable().transform((value, originalValue) => 
        originalValue === '' ? null : value
    ),
    isActive: yup.boolean(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        isActive: true,
        sortOrder: 0,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        // Get parent ID from TreeSelect value
        let parentIdValue = null;
        if (selectedParentId.value) {
            // TreeSelect returns { [key]: true } format
            const keys = Object.keys(selectedParentId.value);
            if (keys.length > 0) {
                parentIdValue = parseInt(keys[0], 10);
                if (isNaN(parentIdValue)) {
                    parentIdValue = keys[0]; // Keep as string if not a number
                }
            }
        }

        const payload = {
            title: values.title,
            shortName: values.shortName,
            sortOrder: values.sortOrder ?? 0,
            isActive: values.isActive ?? true,
            parentId: parentIdValue,
            universityId: 2,
        };

        if (editData.value != null) {
            // Handle both tree node format and flat format
            payload.id = editData.value.key || editData.value.id;
            academicLevelStore.updateAcademicLevel(payload);
        } else {
            academicLevelStore.createAcademicLevel(payload);
        }
        visible.value = false;
    },
    (errors) => {
        console.log(errors);
    }
);

watch(visible, (newValue) => {
    if (newValue && isEdit.value) {
        // Edit mode - populate form with existing data
        // Handle both tree node format (node.data) and flat format
        const data = editData.value.data || editData.value;
        setValues({
            title: editData.value.label || data.title || '',
            shortName: data.shortName || '',
            sortOrder: data.sortOrder || 0,
            isActive: data.isActive ?? true,
        });
        // Set parent ID if exists
        if (data.parentId) {
            selectedParentId.value = { [data.parentId]: true };
        } else {
            selectedParentId.value = null;
        }
    } else if (newValue) {
        // Add mode - reset form
        resetForm({
            values: {
                title: "",
                shortName: "",
                sortOrder: 0,
                isActive: true,
            },
        });
        // If a tree node is selected, use it as parent
        if (selectedTreeNode.value) {
            selectedParentId.value = { [selectedTreeNode.value]: true };
        } else {
            selectedParentId.value = null;
        }
    } else {
        // Dialog closed - reset
        editData.value = null;
    }
});
</script>

