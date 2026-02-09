<template>
    <div class="flex-1 overflow-y-auto h-full">
        <LoadingSection v-if="academicLevelStore.sectionsLoading" />
        <div
            v-else-if="academicLevelStore.sections.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
        >
            <div class="flex flex-col gap-4 items-center">
                <UserX class="w-10 h-10 text-surface-500" />
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ $t("sis.academicLevel.noSections") }}
                </h1>
                <p class="text-sm text-surface-500 dark:text-surface-400">
                    {{ $t("sis.academicLevel.noSectionsDescription") }}
                </p>
            </div>
        </div>
        <DataTable
            v-else
            class="w-full h-full"
            :value="academicLevelStore.sections"
        >
            <Column field="name" :header="$t('name')"></Column>
            <Column
                field="capacity"
                :header="$t('sis.section.capacity')"
            ></Column>
            <Column :header="$t('actions')" headerClass="w-34" bodyClass="w-34 !p-0 !px-3">
                <template #body="{ data }">
                    <Button
                    @click="openStudentSectionSelection(data.id)"
                    v-tooltip.top="$t('sis.academicLevel.viewSectionStudents')"
        class="bg-transparent !rounded-full w-9 h-9 !p-1 border-none hover:!bg-orange-500/10 hover:dark:!bg-orange-500/20"
    >
        <Users class="w-4 h-4 !text-orange-500" />
    </Button>

                    <EditButton @click="openEditDialog(data)" />
                    <DeleteButtonPrompt
                        :itemType="$t('sis.academicLevel.section')"
                        :itemName="data.name"
                        :confirm="() => academicLevelStore.deleteSection(data.id, props.iterationId)"
                    />
                </template>
            </Column>
        </DataTable>

        <!-- Add/Edit Section Dialog -->
        <Dialog
            v-model:visible="visible"
            :title="isEditMode ? $t('sis.academicLevel.editSection') : $t('sis.academicLevel.addSection')"
            :subtitle="isEditMode ? $t('sis.academicLevel.editSectionSubtitle') : $t('sis.academicLevel.addSectionSubtitle')"
            icon="Users"
        >
            <div class="flex flex-col gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="name" class="required">{{ $t("name") }}</label>
                    <InputTextValid name="name" />
                </div>
                <div class="grid grid-cols-2 gap-4">
                    <div class="flex flex-col gap-1 w-full">
                        <label for="capacity">{{ $t("sis.section.capacity") }}</label>
                        <InputTextValid name="capacity" type="number" />
                    </div>
                    <div class="flex flex-col gap-1 w-full">
                        <label for="sortOrder">{{ $t("sis.academicLevel.sortOrder") }}</label>
                        <InputTextValid name="sortOrder" type="number" />
                    </div>
                </div>

                <div class="flex flex-row items-center justify-center gap-3 w-full">
                    <Button @click="onSubmit()" class="w-full max-w-40">{{
                        isEditMode ? $t("update") : $t("add")
                    }}</Button>
                    <SecondaryButton
                        @click="closeDialog"
                        class="w-full max-w-40"
                        >{{ $t("cancel") }}</SecondaryButton
                    >
                </div>
            </div>
        </Dialog>
        <StudentSectionSelection
        v-model:visible="studentSectionSelectionVisible"
        :iterationId="props.iterationId"
        :sectionId="selectedSectionId"
    />
    </div>
</template>

<script setup>
import { useAcademicLevelStore } from "@/projects/sis/stores/academicLevelStore";
import { useForm } from "vee-validate";
import * as yup from "yup";
import StudentSectionSelection from "./components/studentSectionSelection.vue";
const props = defineProps({
    iterationId: {
        type: [String, Number],
        required: true,
    },
    visible: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(["update:visible"]);

const academicLevelStore = useAcademicLevelStore();
const studentSectionSelectionVisible = ref(false);
const selectedSectionId = ref(null);
const { t } = useI18n();

const visible = computed({
    get: () => props.visible,
    set: (value) => emit("update:visible", value),
});

const isEditMode = ref(false);
const editingSection = ref(null);

const schema = yup.object().shape({
    name: yup.string().required(),
    capacity: yup.number().nullable().min(0),
    sortOrder: yup.number().nullable().transform((value, originalValue) => 
        originalValue === '' ? null : value
    ),
});

const { handleSubmit, resetForm, setValues } = useForm({
    validationSchema: schema,
    initialValues: {
        name: "",
        capacity: null,
        sortOrder: 0,
    },
});

const onSubmit = handleSubmit(
    async (values) => {
        // Get academicYearId and academicLevelId from store
        const academicYearId = academicLevelStore.currentAcademicYear?.id;
        if (!academicYearId) {
            console.error("No current academic year found in store");
            return;
        }

        const academicLevelId = academicLevelStore.selectedLevel?.key;
        if (!academicLevelId) {
            console.error("No academic level selected");
            return;
        }

        const payload = {
            name: values.name,
            capacity: values.capacity ? Number(values.capacity) : null,
            sortOrder: Number(values.sortOrder) || 0,
            
            academicLevelIterationId: parseInt(props.iterationId, 10),
        };

        // Add id if editing
        if (isEditMode.value && editingSection.value) {
            payload.id = editingSection.value.id;
        }
        else {
            payload.universityId = 2;
            payload.academicYearId = parseInt(academicYearId, 10);
            payload.academicLevelId = parseInt(academicLevelId, 10);
        }

        try {
            if (isEditMode.value) {
                await academicLevelStore.updateSection(payload);
            } else {
                await academicLevelStore.createSection(payload);
            }
            closeDialog();
        } catch (error) {
            console.error(`Error ${isEditMode.value ? 'updating' : 'creating'} section:`, error);
        }
    },
    (errors) => {
        console.log(errors);
    }
);

const openStudentSectionSelection = (sectionId) => {
    studentSectionSelectionVisible.value = true;
    selectedSectionId.value = sectionId;
};

const openEditDialog = (section) => {
    isEditMode.value = true;
    editingSection.value = section;

    setValues({
        name: section.name || "",
        capacity: section.capacity ?? null,
        sortOrder: section.sortOrder ?? 0,
    });
    
    visible.value = true;
};

const closeDialog = () => {
    visible.value = false;
    isEditMode.value = false;
    editingSection.value = null;
    resetForm({
        values: {
            name: "",
            capacity: null,
            sortOrder: 0,
        },
    });
};

watch(visible, (newValue) => {
    if (!newValue) {
        // Reset edit mode when dialog closes
        isEditMode.value = false;
        editingSection.value = null;
    } else if (!isEditMode.value) {
        // Only reset form if not in edit mode (edit mode sets form values in openEditDialog)
        resetForm({
            values: {
                name: "",
                capacity: null,
                sortOrder: 0,
            },
        });
    }
});

// Watch for iterationId changes and fetch sections
watch(
    () => props.iterationId,
    (newId) => {
        if (newId) {
            academicLevelStore.getSections(newId);
        } else {
            academicLevelStore.sections = [];
        }
    },
    { immediate: true }
);
</script>

