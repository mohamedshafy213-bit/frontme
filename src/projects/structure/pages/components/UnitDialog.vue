<template>
    <Dialog v-model:visible="visible" :header="dialogTitle" :style="{ width: '30rem' }" :modal="true" :closable="true">
        <form @submit.prevent="onSubmit" class="flex flex-col gap-4 p-2">
            <!-- Parent Unit (TreeSelect) -->
            <div v-if="props.parentId !== null" class="flex flex-col gap-1">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("hierarchy.parentUnit") }}
                </label>
                <TreeSelect v-model="selectedParentId" :optionLabel="localizationLabel"
                    :options="transformedTreeOptions" :placeholder="$t('hierarchy.selectParent')" class="w-full"
                    :disabled="true" />
            </div>

            <!-- Arabic Name -->
            <div class="flex flex-col gap-1">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("hierarchy.nameAr") }}
                </label>
                <InputTextValid name="nameAr" disabled="true" />
            </div>

            <!-- English Name -->
            <div class="flex flex-col gap-1">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("hierarchy.nameEn") }}
                </label>
                <InputTextValid name="nameEn" />
            </div>

            <!-- Short Name -->
            <div class="flex flex-col gap-1">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("hierarchy.shortName") }}
                </label>
                <InputTextValid name="shortName" />
            </div>

            <!-- Action Buttons -->
            <div class="flex flex-row items-center justify-end gap-3 pt-4">
                <SecondaryButton type="button" @click="visible = false">
                    {{ $t("common.cancel") }}
                </SecondaryButton>
                <Button type="submit">
                    {{ props.editData ? $t("common.save") : $t("common.add") }}
                </Button>
            </div>
        </form>
    </Dialog>
</template>

<script setup>
import * as yup from "yup";
import TreeSelect from "@/volt/TreeSelect.vue";
import { useHierarchyStore } from "../../stores/hierarchyStore.js";
import { validateName, validateCode } from "@/utilities/validations.js";

const visible = defineModel({ type: Boolean, default: false });
const hierarchyStore = useHierarchyStore();
const { t, locale } = useI18n();

const props = defineProps({
    editData: {
        type: Object,
        default: null,
    },
    parentId: {
        type: String,
        default: null,
    },
});

// Parent ID as regular ref (not validated)
const selectedParentId = ref(null);
const localizationLabel = computed(() => {
    return locale.value === "ar" ? "label" : "labelEn";
});

// Transform tree to use correct locale label for display
const transformTreeForLocale = (nodes) => {
    if (!nodes || !Array.isArray(nodes)) return [];
    return nodes.map((node) => ({
        ...node,
        label: locale.value === "ar" ? node.label : (node.labelEn || node.label),
        children: transformTreeForLocale(node.children),
    }));
};

const transformedTreeOptions = computed(() => {
    return transformTreeForLocale(hierarchyStore.hierarchyTree);
});

// Dialog title based on mode
const dialogTitle = computed(() => {
    if (props.editData) {
        return t("hierarchy.editUnit");
    }
    return t("hierarchy.addUnit");
});

// Validation schema
const schema = yup.object().shape({
    nameAr: validateName(),
    nameEn: validateName(),
    shortName: validateCode(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
});

const onSubmit = handleSubmit(
    async (values) => {
        // Get parent ID from TreeSelect value
        let parentIdValue = null;
        if (props.parentId !== null && selectedParentId.value) {
            parentIdValue = Object.keys(selectedParentId.value)[0];
        }

        const data = {
            nameAr: values.nameAr,
            nameEn: values.nameEn,
            shortName: values.shortName,
            parentId: parentIdValue,
        };

        if (props.editData) {
            data.key = props.editData.key;
            await hierarchyStore.editUnit(data);
        } else {
            await hierarchyStore.addUnit(data);
        }

        visible.value = false;
        resetForm();
    },
    (errors) => {
        console.log("Validation errors:", errors);
    }
);

// Initialize form values when dialog opens
watch(visible, (newVal) => {
    if (newVal) {
        // Dialog opened - set values
        if (props.parentId !== null) {
            selectedParentId.value = { [props.parentId]: true };
        }

        if (props.editData) {
            setValues({
                nameAr: props.editData.label,
                nameEn: props.editData.labelEn,
                shortName: props.editData.code,
            });
            if (props.editData.parentId) {
                selectedParentId.value = { [props.editData.parentId]: true };
            }
        }
    } else {
        // Dialog closed - reset form
        resetForm();
        selectedParentId.value = null;
    }
});
</script>
