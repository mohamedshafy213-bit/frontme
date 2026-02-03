<template>
    <Dialog
        v-model:visible="visible"
        :title="$t('sis.course.addAcademicLevel')"
        :subtitle="$t('sis.course.addAcademicLevelSubtitle')"
        icon="BookOpen"
    >
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="academicLevel" class="required">{{ $t("sis.course.academicLevel") }}</label>
                <SelectValid
                    name="academicLevel"
                    :options="filteredAcademicLevels"
                    optionLabel="title"
                    optionValue="id"
                    :placeholder="$t('sis.course.selectAcademicLevel')"
                    :disabled="loadingAcademicLevels"
                />
            </div>

            <div class="flex flex-col gap-1 w-full">
                <label for="isActive" class="flex items-center gap-2">
                    <CheckboxValid name="isActive" />
                    <span>{{ $t("sis.course.isActive") }}</span>
                </label>
            </div>

            <div class="flex flex-row items-center justify-center gap-3 w-full">
                <Button @click="onSubmit()" class="w-full max-w-40">{{
                    $t("add")
                }}</Button>
                <SecondaryButton @click="closeDialog" class="w-full max-w-40">{{
                    $t("cancel")
                }}</SecondaryButton>
            </div>
        </div>
    </Dialog>
</template>

<script setup>
import { useCourseStore } from "@/projects/sis/stores/courseStore";
import { useForm } from "vee-validate";
import * as yup from "yup";

const props = defineProps({
    courseId: {
        type: [String, Number],
        required: true,
    },
});

const emit = defineEmits(["update:visible"]);

const courseStore = useCourseStore();
const { t } = useI18n();

const visible = defineModel("visible");
const loadingAcademicLevels = ref(false);
    
const schema = yup.object().shape({
    academicLevel: yup.number().required(),
    isActive: yup.boolean().default(true),
});

const { handleSubmit, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        academicLevel: null,
        isActive: true,
    },
});

const onSubmit = handleSubmit(
    async (values) => {
        try {
            await courseStore.createAcademicLevelCourse({
                academicLevelId: values.academicLevel,
                courseId: parseInt(props.courseId, 10),
                isActive: values.isActive !== false,
            });
            closeDialog();
        } catch (error) {
            console.error("Error adding academic level:", error);
        }
    },
    (errors) => {
        console.log(errors);
    }
);

const closeDialog = () => {
    visible.value = false;
    resetForm({
        values: {
            academicLevel: null,
            isActive: true,
        },
    });
};

// Fetch available academic levels
const fetchAcademicLevels = async () => {
    loadingAcademicLevels.value = true;
    try {
        await courseStore.getAllAcademicLevels();
        
    } catch (error) {
        console.error("Error fetching academic levels:", error);
    } finally {
        loadingAcademicLevels.value = false;
    }
};
const filteredAcademicLevels = computed(() => {
    return courseStore.allAcademicLevels.filter((level) => !courseStore.academicLevels.some((l) => l.academicLevelId === level.id));
});
watch(visible, (newValue) => {
    if (newValue) {
        fetchAcademicLevels();
    } else {
        resetForm({
            values: {
                academicLevel: null,
                isActive: true,
            },
        });
    }
});
</script>

<style scoped>
</style>

