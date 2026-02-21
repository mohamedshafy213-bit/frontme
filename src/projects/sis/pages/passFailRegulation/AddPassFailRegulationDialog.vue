<template>
    <Dialog
        v-model:visible="visible"
        :title="isEdit ? $t('sis.passFailRegulation.list.editRegulation') : $t('sis.passFailRegulation.list.addRegulation')"
        :subtitle="isEdit ? $t('sis.passFailRegulation.list.editRegulationSubtitle') : $t('sis.passFailRegulation.list.addRegulationSubtitle')"
        icon="ScrollText"
        class="min-w-lg! w-lg!"
    >
        <div class="flex flex-col gap-5">
            <div class="flex flex-col gap-1 w-full">
                <label for="title" class="required">{{ $t("sis.passFailRegulation.fields.title") }}</label>
                <InputTextValid name="title" :placeholder="$t('sis.passFailRegulation.placeholders.regulationTitle')" />
            </div>

            <div class="flex flex-col gap-1 w-full">
                <label for="description">{{ $t("sis.passFailRegulation.fields.description") }}</label>
                <InputTextValid name="description" :placeholder="$t('sis.passFailRegulation.placeholders.regulationDescription')" />
            </div>

            <div class="flex flex-col gap-1 w-full">
                
                <div class="flex flex-col gap-1 w-full">
                    <label for="academicYear">{{ $t("sis.passFailRegulation.fields.academicYear") }}</label>
                    <SelectValid
                        name="academicYearId"
                        :options="academicYears"
                        option-label="title"
                        option-value="id"
                        :placeholder="$t('sis.passFailRegulation.placeholders.selectAcademicYear')"
                    />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="academicLevel">{{ $t("sis.passFailRegulation.fields.academicLevel") }}</label>
                    <SelectValid
                        name="academicLevelId"
                        :options="academicLevels"
                        option-label="title"
                        option-value="id"
                        :placeholder="$t('sis.passFailRegulation.placeholders.selectAcademicLevel')"
                    />
                </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="semester">{{ $t("sis.passFailRegulation.fields.semester") }}</label>
                    <SelectValid
                        name="semesterId"
                        :options="semesters"
                        option-label="title"
                        option-value="id"
                        :placeholder="$t('sis.passFailRegulation.placeholders.selectSemester')"
                    />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="priority">{{ $t("sis.passFailRegulation.fields.priority") }}</label>
                    <InputNumberValid name="priority" :min="0" />
                </div>
            </div>

            <div class="flex flex-row gap-2 items-center">
                <CheckboxValid name="isActive" :label="$t('sis.passFailRegulation.fields.isActive')" />
            </div>

            <div class="flex flex-row items-center justify-center gap-3 w-full pt-2">
                <Button class="w-full max-w-40" @click="onSubmit()">{{ isEdit ? t("edit") : t("add") }}</Button>
                <SecondaryButton class="w-full max-w-40" @click="visible = false">{{ t("cancel") }}</SecondaryButton>
            </div>
        </div>
    </Dialog>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { useForm } from "vee-validate";
import * as yup from "yup";
import { apiGet } from "@/utilities/fetchApi.js";
import { usePassFailRegulationStore } from "@/projects/sis/stores/passFailRegulationStore";

const { t } = useI18n();
const store = usePassFailRegulationStore();
const visible = defineModel("visible");
const editData = defineModel("editData");
const emit = defineEmits(["saved"]);

const num = (v, d = null) => (v === null || v === undefined || v === "" || Number.isNaN(Number(v)) ? d : Number(v));
const isEdit = computed(() => editData.value != null && num(editData.value?.id ?? editData.value?.Id) != null);

const universities = ref([]);
const academicYears = ref([]);
const academicLevels = ref([]);
const semesters = ref([]);


const schema = yup.object().shape({
    title: yup.string().required(t("sis.passFailRegulation.errors.missingTitle")).max(500),
    description: yup.string().nullable().max(2000),
    academicYearId: yup.number().nullable(),
    academicLevelId: yup.number().nullable(),
    semesterId: yup.number().nullable(),
    priority: yup.number().min(0).nullable(),
    isActive: yup.boolean().nullable(),
});

const { handleSubmit, setValues, resetForm, setFieldError } = useForm({
    validationSchema: schema,
    initialValues: {
        title: "",
        description: "",
        academicYearId: null,
        academicLevelId: null,
        semesterId: null,
        isActive: true,
        priority: 10,
    },
});

const onSubmit = handleSubmit(
    async (formValues) => {

        try {
            let saved;
            if (isEdit.value) {
                await store.updateRegulation({
                    id: num(editData.value.id ?? editData.value.Id),
                    title: (formValues.title ?? "").trim(),
                    description: (formValues.description ?? "").trim() || null,
                    isActive: !!formValues.isActive,
                    priority: num(formValues.priority, 10),
                });
                saved = { ...editData.value, ...formValues };
            } else {
                saved = await store.createRegulation({
                    title: (formValues.title ?? "").trim(),
                    description: (formValues.description ?? "").trim() || null,
                    isActive: !!formValues.isActive,
                    priority: num(formValues.priority, 10),
                });
            }
            visible.value = false;
            emit("saved", saved);
        } catch (e) {
            console.error(e);
        }
    },
    (validationErrors) => {
        console.log(validationErrors);
    }
);

async function loadLookups() {
    const [u, y, l, s] = await Promise.all([
        apiGet("/sis_api/University"),
        apiGet("/sis_api/AcademicYear"),
        apiGet("/sis_api/AcademicLevel"),
        apiGet("/sis_api/Semester"),
    ]);
    universities.value = u.data?.objects || [];
    academicYears.value = y.data?.objects || [];
    academicLevels.value = l.data?.objects || [];
    semesters.value = s.data?.objects || [];
}

watch(visible, async (newVal) => {
    if (newVal) {
        await loadLookups();
        if (editData.value != null) {
            setValues({
                title: editData.value.title ?? "",
                description: editData.value.description ?? "",
                academicYearId: num(editData.value.academicYearId ?? editData.value.AcademicYearId) || null,
                academicLevelId: num(editData.value.academicLevelId ?? editData.value.AcademicLevelId) || null,
                semesterId: num(editData.value.semesterId ?? editData.value.SemesterId) || null,
                isActive: editData.value.isActive ?? editData.value.IsActive ?? true,
                priority: num(editData.value.priority ?? editData.value.Priority, 10),
            });
        } else {
            resetForm();
        }
    } else {
        editData.value = null;
    }
});
</script>
