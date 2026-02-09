<template>
  <Dialog
    v-model:visible="visible"
    :title="
      isEdit
        ? t('hrCycles.cycleCategory.editCycleCategory')
        : t('hrCycles.cycleCategory.addCycleCategory')
    "
    :subtitle="
      isEdit
        ? t('hrCycles.cycleCategory.editCycleCategorySubtitle')
        : t('hrCycles.cycleCategory.addCycleCategorySubtitle')
    "
    icon="ListPlus"
  >
    <div class="flex flex-col gap-4">
      <!-- Form Fields -->
      <div class="flex flex-col gap-1 w-full">
        <label for="NAME" class="required">{{
          t("hrCycles.cycleCategory.name")
        }}</label>
        <InputTextValid name="NAME" />
      </div>

      <div class="flex flex-col gap-1 w-full">
        <label for="DEGREE">{{ t("hrCycles.cycleCategory.degree") }}</label>
        <InputNumberValid name="DEGREE" :min="0" />
      </div>

      <div class="flex flex-col gap-1 w-full">
        <label for="COURSE_ID">{{ t("hrCycles.cycleCategory.course") }}</label>
        <SelectValid
          name="COURSE_ID"
          :options="courses"
          optionLabel="Title"
          optionValue="Id"
          :placeholder="t('hrCycles.cycleCategory.selectCourse')"
          :filter="true"
        />
      </div>

      <!-- Action Buttons -->
      <div class="flex flex-row items-center justify-center gap-3 w-full">
        <Button @click="onSubmit()" class="w-full max-w-40">
          {{ isEdit ? t("common.save") : t("common.add") }}
        </Button>
        <SecondaryButton @click="visible = false" class="w-full max-w-40">
          {{ t("common.cancel") }}
        </SecondaryButton>
      </div>
    </div>
  </Dialog>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { useCycleCategoryStore } from "@/projects/hr_cycles/stores/cycleCategoryStore";
import * as yup from "yup";
import { watch } from "vue";
const cycleCategoryStore = useCycleCategoryStore();
const { t } = useI18n();
const visible = defineModel("addDialogVisible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const courses = computed(() => cycleCategoryStore.courses);

// Define validation schema based on API fields
const schema = yup.object().shape({
    NAME: yup.string().required().max(200),
    DEGREE: yup.number().nullable().min(0),
    COURSE_ID: yup.number().nullable(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        NAME: "",
        DEGREE: null,
        COURSE_ID: null,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            NAME: values.NAME,
            DEGREE: values.DEGREE ? Number(values.DEGREE) : null,
            COURSE_ID: values.COURSE_ID ? Number(values.COURSE_ID) : null,
        };

        if (editData.value != null) {
            payload.ID = editData.value.ID;
            cycleCategoryStore.updateCycleCategory(payload);
        } else {
            cycleCategoryStore.createCycleCategory(payload);
        }
        visible.value = false;
    },
    (errors) => {
        console.log(errors);
    }
);

// Watch for dialog visibility changes
watch(visible, async (newVisible) => {
    if (newVisible) {
        // Wait for next tick to ensure component is ready
        await nextTick();
        
        if (editData.value != null) {
            // Always load courses when editing to ensure we have the latest list
            await cycleCategoryStore.getCourses();
            
            // Wait another tick to ensure courses are loaded
            await nextTick();
            
            // Check if the course exists in the courses list
            const courseExists = cycleCategoryStore.courses.some(
                course => course.Id === editData.value.COURSE_ID
            );
            
            // Populate form with edit data
            setValues({
                NAME: editData.value.NAME || "",
                DEGREE: editData.value.DEGREE ?? null,
                COURSE_ID: courseExists ? editData.value.COURSE_ID : null,
            });
        } else {
            // Load courses if not already loaded (for new entry)
            if (courses.value.length === 0) {
                await cycleCategoryStore.getCourses();
            }
            // Reset form for new entry
            resetForm();
        }
    } else {
        // Clear edit data when closing
        if (editData.value) {
            editData.value = null;
        }
    }
});
</script>

