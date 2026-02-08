<template>
  <Dialog
    v-model:visible="visible"
    :title="
      isEdit
        ? t('hrCycles.actionCode.editActionCode')
        : t('hrCycles.actionCode.addActionCode')
    "
    :subtitle="
      isEdit
        ? t('hrCycles.actionCode.editActionCodeSubtitle')
        : t('hrCycles.actionCode.addActionCodeSubtitle')
    "
    icon="ScrollText"
  >
    <div class="flex flex-col gap-4">
      <!-- Form Fields -->
      <div class="flex flex-col gap-1 w-full">
        <label for="ACTION_NAME" class="required">{{
          t("hrCycles.actionCode.name")
        }}</label>
        <InputTextValid name="ACTION_NAME" />
      </div>

      <div class="flex flex-col gap-1 w-full">
        <label for="DEGREE">{{ t("hrCycles.actionCode.degree") }}</label>
        <InputNumberValid name="DEGREE" :min="0" />
      </div>

      <div class="flex flex-col gap-1 w-full">
        <label for="COURSE_ID">{{ t("hrCycles.actionCode.course") }}</label>
        <SelectValid
          name="COURSE_ID"
          :options="courses"
          optionLabel="Title"
          optionValue="Id"
          :placeholder="t('hrCycles.actionCode.selectCourse')"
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
import { useActionCodeStore } from "@/projects/hr_cycles/stores/actionCodeStore";
import * as yup from "yup";

const actionCodeStore = useActionCodeStore();
const { t } = useI18n();
const visible = defineModel("addDialogVisible");
const editData = defineModel("editData");
const isEdit = computed(() => editData.value != null);

const courses = computed(() => actionCodeStore.courses);

// Define validation schema based on API fields
const schema = yup.object().shape({
    ACTION_NAME: yup.string().required().max(200),
    DEGREE: yup.number().nullable().min(0),
    COURSE_ID: yup.number().nullable(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        ACTION_NAME: "",
        DEGREE: null,
        COURSE_ID: null,
    },
});

const onSubmit = handleSubmit(
    (values) => {
        const payload = {
            ACTION_NAME: values.ACTION_NAME,
            DEGREE: values.DEGREE ? Number(values.DEGREE) : null,
            COURSE_ID: values.COURSE_ID ? Number(values.COURSE_ID) : null,
        };

        if (editData.value != null) {
            payload.ID = editData.value.ID;
            actionCodeStore.updateActionCode(payload);
        } else {
            actionCodeStore.createActionCode(payload);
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
            await actionCodeStore.getCourses();
            
            // Wait another tick to ensure courses are loaded
            await nextTick();
            
            // Check if the course exists in the courses list
            const courseExists = actionCodeStore.courses.some(
                course => course.Id === editData.value.COURSE_ID
            );
            
            // Populate form with edit data
            setValues({
                ACTION_NAME: editData.value.ACTION_NAME || "",
                DEGREE: editData.value.DEGREE ?? null,
                COURSE_ID: courseExists ? editData.value.COURSE_ID : null,
            });
        } else {
            // Load courses if not already loaded (for new entry)
            if (courses.value.length === 0) {
                await actionCodeStore.getCourses();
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

