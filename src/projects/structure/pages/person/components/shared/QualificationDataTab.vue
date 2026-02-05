<template>
    <div class="flex flex-col gap-4">
        <!-- Empty State -->
        <div v-if="qualifications.length === 0 && !loading"
            class="flex flex-col items-center justify-center py-12 text-center">
            <div
                class="w-16 h-16 bg-surface-100 dark:bg-surface-800 rounded-full flex items-center justify-center mb-4">
                <GraduationCap class="w-8 h-8 text-surface-400 dark:text-surface-500" />
            </div>
            <h3 class="text-lg font-bold text-surface-900 dark:text-surface-100 mb-2">
                {{ $t("structure.person.noQualifications") }}
            </h3>
            <p class="text-surface-500 dark:text-surface-400 max-w-sm mx-auto mb-6">
                {{ $t("structure.person.noQualificationsDescription") }}
            </p>
            <Button v-if="!readOnly" @click="openAddDialog" class="gap-2" :disabled="!props.personId">
                <Plus class="w-4 h-4" />
                {{ $t("structure.person.addQualification") }}
            </Button>
        </div>

        <!-- Qualifications Table -->
        <div v-else>
            <div v-if="!readOnly" class="flex justify-end mb-4">
                <Button @click="openAddDialog" class="gap-2" :disabled="!props.personId">
                    <Plus class="w-4 h-4" />
                    {{ $t("structure.person.addQualification") }}
                </Button>
            </div>

            <DataTable :value="qualifications" class="w-full" :loading="loading">
                <Column field="collegeName" :header="$t('structure.person.college')">
                    <template #body="{ data }">
                        {{ localedName(data, 'collegeName') || '-' }}
                    </template>
                </Column>
                <Column field="qualificationName" :header="$t('structure.person.qualification')">
                    <template #body="{ data }">
                        {{ localedName(data, 'qualificationName') || '-' }}
                    </template>
                </Column>
                <Column field="qualificationDate" :header="$t('structure.person.qualificationDate')">
                    <template #body="{ data }">
                        {{ formatDate(data.qualificationDate) || '-' }}
                    </template>
                </Column>
                 <Column field="isCurrent" :header="$t('structure.student.isCurrent')" headerClass="w-32"
                    bodyClass="w-32">
                    <template #body="{ data }">
                        <span v-if="data.isCurrent"
                            class="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full text-xs font-medium">
                            {{ $t("yes") }}
                        </span>
                        <span v-else
                            class="px-2 py-1 bg-surface-100 text-surface-600 dark:bg-surface-800 dark:text-surface-400 rounded-full text-xs font-medium">
                            {{ $t("no") }}
                        </span>
                    </template>
                </Column>
                <Column v-if="!readOnly" :header="$t('actions')" headerClass="w-32" bodyClass="w-32 !p-0 !px-3">
                    <template #body="{ data }">
                        <EditButton @click="openEditDialog(data)" />
                        <DeleteButtonPrompt :itemType="$t('structure.person.qualification')"
                            :itemName="localedName(data, 'qualificationName')"
                            :confirm="() => deleteQualification(data.id)" />
                    </template>
                </Column>
            </DataTable>
        </div>

        <!-- Add/Edit Dialog -->
        <Dialog v-model:visible="dialogVisible"
            :header="isEditing ? $t('structure.person.editQualification') : $t('structure.person.addQualification')"
            :modal="true" class="w-[550px]">
            <div class="flex flex-col gap-4 p-2">
                <!-- College (Dropdown - mandatory) -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t("structure.person.college") }}
                    </label>
                    <Select v-model="formData.collegeId" :options="colleges" optionLabel="nameAr" optionValue="id"
                        :placeholder="$t('structure.person.college')" :invalid="!!formErrors.collegeId"
                        :loading="collegesLoading" filter />
                        <!-- Note: optionLabel should be dynamic based on locale, but Select usually handles one. 
                             Usually we use a computed property or custom template for bilingual options.
                             For now using nameAr as a fallback, or better, assuming options have nameAr/nameEn.
                             Let's improve this rendering in script.
                        -->
                    <small v-if="formErrors.collegeId" class="text-red-500">
                        {{ formErrors.collegeId }}
                    </small>
                </div>

                <!-- Qualification (Dropdown - mandatory) -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t("structure.person.qualification") }}
                    </label>
                    <Select v-model="formData.qualificationId" :options="lookupQualifications" optionLabel="nameAr"
                        optionValue="id" :placeholder="$t('structure.person.qualification')"
                        :invalid="!!formErrors.qualificationId" :loading="lookupQualificationsLoading" filter />
                    <small v-if="formErrors.qualificationId" class="text-red-500">
                        {{ formErrors.qualificationId }}
                    </small>
                </div>

                <!-- Qualification Date -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("structure.person.qualificationDate") }}
                    </label>
                    <DatePicker v-model="formData.qualificationDate"
                        :placeholder="$t('structure.person.qualificationDate')" showIcon fluid iconDisplay="input" />
                </div>

                <!-- Is Current -->
                <div class="flex items-center gap-2">
                    <Checkbox v-model="formData.isCurrent" :binary="true" inputId="isCurrent" />
                    <label for="isCurrent" class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("structure.student.isCurrent") }}
                    </label>
                </div>
                
                 <!-- Notes -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("notes") }}
                    </label>
                    <Textarea v-model="formData.notes" rows="3" autoResize />
                </div>
            </div>

            <template #footer>
                <Button variant="text" @click="closeDialog">
                    {{ $t("cancel") }}
                </Button>
                <Button @click="saveQualification" :loading="saving">
                    {{ $t("save") }}
                </Button>
            </template>
        </Dialog>
    </div>
</template>

<script setup>
import { usePersonQualificationStore } from "@/projects/structure/stores/usePersonQualificationStore";
import { useLookupCollegeStore } from "@/projects/structure/stores/useLookupCollegeStore";
import { useLookupQualificationStore } from "@/projects/structure/stores/useLookupQualificationStore";
import { formatDate } from "@/utilities/functions";

const props = defineProps({
    personId: {
        type: [Number, String],
        required: true,
    },
    personType: {
        type: [Number, String],
        required: true, 
    },
    readOnly: {
        type: Boolean,
        default: false,
    },
});

const { t, locale } = useI18n();
const toast = useToast();

const personQualificationStore = usePersonQualificationStore();
const lookupCollegeStore = useLookupCollegeStore();
const lookupQualificationStore = useLookupQualificationStore();

// State
const dialogVisible = ref(false);
const isEditing = ref(false);
const saving = ref(false);
const formData = ref({
    id: null,
    collegeId: null,
    qualificationId: null,
    qualificationDate: null,
    isCurrent: false,
    notes: null,
});
const formErrors = ref({});

// Computed
const qualifications = computed(() => personQualificationStore.qualifications);
const loading = computed(() => personQualificationStore.loading);

const colleges = computed(() => lookupCollegeStore.lookupColleges.map(c => ({
    ...c,
    label: locale.value === 'ar' ? c.nameAr : c.nameEn
})));
const collegesLoading = computed(() => lookupCollegeStore.loading);

const lookupQualifications = computed(() => lookupQualificationStore.lookupQualifications.map(q => ({
    ...q,
    label: locale.value === 'ar' ? q.nameAr : q.nameEn
})));
const lookupQualificationsLoading = computed(() => lookupQualificationStore.loading);

// Helpers
const localedName = (data, fieldPrefix) => {
    return locale.value === 'ar' ? data[fieldPrefix + 'Ar'] : data[fieldPrefix + 'En'];
};

const loadData = async () => {
    if (!props.personId) return;
    
    try {
        await Promise.all([
            personQualificationStore.getQualificationsByPerson(props.personId),
            // Load lookups if not empty (optimization: create a 'loaded' flag in stores or just call it)
            // Simple check: if empty array, fetch.
            lookupCollegeStore.lookupColleges.length === 0 ? lookupCollegeStore.getLookupColleges() : Promise.resolve(),
            lookupQualificationStore.lookupQualifications.length === 0 ? lookupQualificationStore.getLookupQualifications() : Promise.resolve(),
        ]);
    } catch (error) {
        console.error("Failed to load qualification data:", error);
    }
};

// Watch for personId changes to load qualifications
watch(() => props.personId, async (newId) => {
    if (newId) {
        await loadData();
    }
}, { immediate: true });

// Dialog handlers
const openAddDialog = () => {
    isEditing.value = false;
    formData.value = {
        id: null,
        collegeId: null,
        qualificationId: null,
        qualificationDate: null,
        isCurrent: false,
        notes: null,
    };
    formErrors.value = {};
    dialogVisible.value = true;
};

const openEditDialog = (item) => {
    isEditing.value = true;
    formData.value = {
        id: item.id,
        collegeId: item.collegeId,
        qualificationId: item.qualificationId,
        qualificationDate: item.qualificationDate ? new Date(item.qualificationDate) : null,
        isCurrent: item.isCurrent,
        notes: item.notes,
    };
    formErrors.value = {};
    dialogVisible.value = true;
};

const closeDialog = () => {
    dialogVisible.value = false;
    formErrors.value = {};
};

// Validation
const validateForm = () => {
    formErrors.value = {};
    let isValid = true;

    if (!formData.value.collegeId) {
        formErrors.value.collegeId = t("structure.person.collegeRequired");
        isValid = false;
    }
    if (!formData.value.qualificationId) {
        formErrors.value.qualificationId = t("structure.person.qualificationRequired");
        isValid = false;
    }

    return isValid;
};

// Save
const saveQualification = async () => {
    if (!validateForm()) return;

    saving.value = true;
    try {
        const payload = {
            ...formData.value,
            personId: props.personId,
            personType: props.personType, // Should be passed as Number/Enum
            universityId: 2, // Fixed
            // Format date for API if needed, usually direct Date object works or ISO string
            // Assuming API takes ISO string or date format yyyy-MM-dd
            qualificationDate: formData.value.qualificationDate ? new Date(formData.value.qualificationDate).toLocaleDateString('en-CA') : null,
        };

        if (isEditing.value) {
            await personQualificationStore.updateQualification(payload);
            toast.add({
                severity: "success",
                summary: t("success"),
                detail: t("structure.person.qualificationUpdated"),
                life: 3000,
            });
        } else {
            await personQualificationStore.createQualification(payload);
            toast.add({
                severity: "success",
                summary: t("success"),
                detail: t("structure.person.qualificationCreated"),
                life: 3000,
            });
        }
        closeDialog();
    } catch (error) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("structure.person.qualificationError"),
            life: 3000,
        });
    } finally {
        saving.value = false;
    }
};

// Delete
const deleteQualification = async (id) => {
    try {
        await personQualificationStore.deleteQualification(id, props.personId);
        toast.add({
            severity: "success",
            summary: t("success"),
            detail: t("structure.person.qualificationDeleted"),
            life: 3000,
        });
    } catch (error) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("structure.person.qualificationDeleteError"),
            life: 3000,
        });
    }
};

// Expose checks - matching the pattern of other tabs
const validate = async () => {
    // Optional data, usually valid
    return 0;
};

const getData = () => {
    return {
        qualifications: qualifications.value
    };
};

const reset = () => {
    personQualificationStore.clearQualifications();
};

defineExpose({
    validate,
    getData,
    reset,
});
</script>
