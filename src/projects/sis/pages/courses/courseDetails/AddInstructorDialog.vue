<template>
    <Dialog
        v-model:visible="visible"
        :title="$t('sis.course.addInstructor')"
        :subtitle="$t('sis.course.addInstructorSubtitle')"
        icon="UserPlus"
    >
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="instructor" class="required">{{ $t("sis.course.instructor") }}</label>
                <SelectValid
                    name="instructor"
                    :options="filteredPersons"
                    optionLabel="firstName"
                    optionValue="id"
                    :placeholder="$t('sis.course.selectInstructor')"
                    :disabled="loadingInstructors"
                >
                    <template #option="{ option }">
                        <div class="flex items-center gap-2">
                            <!-- <img :src="option.imageUrl" :alt="option.name" class="w-6 h-6 rounded-full" /> -->
                            <span>{{ getFullName(option) }}</span>
                        </div>
                    </template>
                </SelectValid>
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
import { PersonType } from "@/projects/structure/enums";
import { useForm } from "vee-validate";
import * as yup from "yup";
import { getFullName } from "@/utilities/functions";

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
const loadingInstructors = ref(false);
const availableInstructors = ref([]);

const schema = yup.object().shape({
    instructor: yup.number().required(),
});

const { handleSubmit, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        instructor: null,
    },
});

const onSubmit = handleSubmit(
    async (values) => {
        try {
            const universityId = 2; // Default university ID - adjust as needed
            await courseStore.createCourseInstructor({
                personId: values.instructor,
                courseId: parseInt(props.courseId, 10),
                universityId: universityId,
            });
            closeDialog();
        } catch (error) {
            console.error("Error adding instructor:", error);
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
            instructor: null,
        },
    });
};

// Fetch available instructors
const fetchInstructors = async () => {
    loadingInstructors.value = true;
    try {
        
        const universityId = 2; // Default university ID - adjust as needed
        await courseStore.findPersonsByUniversityAndType(
            universityId,
            PersonType.TeachingStaff
        );
        
    } catch (error) {
        console.error("Error fetching instructors:", error);
        availableInstructors.value = [];
    } finally {
        loadingInstructors.value = false;
    }
};

const filteredPersons = computed(() => {
    return courseStore.persons.filter((person) => !courseStore.instructors.some((inst) => inst.personId === person.id));
});
watch(visible, (newValue) => {
    if (newValue) {
        fetchInstructors();
    } else {
        resetForm({
            values: {
                instructor: null,
            },
        });
    }
});
</script>

<style scoped>
</style>

