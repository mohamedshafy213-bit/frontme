<template>
    <Dialog
        v-model:visible="visible"
        :title="$t('sis.course.addStudent')"
        :subtitle="$t('sis.course.addStudentSubtitle')"
        icon="UserPlus"
    >
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="personId" class="required">{{ $t("sis.course.student") }}</label>
                <SelectValid
                    name="personId"
                    :options="availableStudents"
                    optionLabel="personFullName"
                    optionValue="id"
                    :placeholder="$t('sis.course.selectStudent')"
                    :disabled="loadingStudents"
                >
                <template #option="{ option }">
                    <div class="flex items-center gap-2">
                        <span>{{ getFullName(option) }}</span>
                    </div>
                </template>
                <template #value="{ value }">
                    <div v-if="value" class="flex items-center gap-2">
                        <span>{{ getFullName(availableStudents.find(student => student.id === value)) || t('sis.course.selectStudent') }}</span>
                    </div>
                </template>
                </SelectValid>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1 w-full">
                    <label for="startDate" class="required">{{ $t("sis.course.startDate") }}</label>
                    <DatePickerValid
                        name="startDate"
                        :placeholder="$t('sis.course.selectStartDate')"
                        dateFormat="yy-mm-dd"
                    />
                </div>
                <div class="flex flex-col gap-1 w-full">
                    <label for="endDate" class="required">{{ $t("sis.course.endDate") }}</label>
                    <DatePickerValid
                        name="endDate"
                        :placeholder="$t('sis.course.selectEndDate')"
                        dateFormat="yy-mm-dd"
                    />
                </div>
            </div>

            <div class="flex flex-row items-center justify-center gap-3 w-full">
                <Button @click="onSubmit()" class="w-full max-w-40" :disabled="submitting">
                    {{ submitting ? $t("loading") : $t("add") }}
                </Button>
                <SecondaryButton
                    @click="closeDialog"
                    class="w-full max-w-40"
                    :disabled="submitting"
                >
                    {{ $t("cancel") }}
                </SecondaryButton>
            </div>
        </div>
    </Dialog>
</template>

<script setup>
import * as yup from "yup";
import { useCourseStore } from "../../../stores/courseStore";
import { PersonType } from "@/projects/structure/enums";
import { formatDate, getFullName } from "@/utilities/functions";

const courseStore = useCourseStore();
const { t } = useI18n();

const props = defineProps({
    courseSemesterSectionId: {
        type: [Number, String],
        required: true,
    },
});

const emit = defineEmits(["student-added"]);

const visible = defineModel("visible");

const availableStudents = ref([]);
const loadingStudents = ref(false);
const submitting = ref(false);

const schema = yup.object().shape({
    personId: yup.number().required(t("validation.required")),
    startDate: yup.date().required(t("validation.required")),
    endDate: yup.date().required(t("validation.required")).min(
        yup.ref("startDate"),
        t("validation.endDateMustBeAfterStartDate")
    ),
});

const { handleSubmit, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        personId: null,
        startDate: null,
        endDate: null,
    },
});

// Fetch available students
const fetchAvailableStudents = async () => {
    if (!props.courseSemesterSectionId) return;

    loadingStudents.value = true;
    try {
        const universityId = 2; // TODO: Get from store or context
        await courseStore.findPersonsByUniversityAndType(universityId, PersonType.Student);
        
        // Get already enrolled student IDs
        const enrolledStudentIds = new Set(
            courseStore.studentEnrollments.map((enrollment) => enrollment.personId)
        );
        
        // Filter out already enrolled students
        availableStudents.value = (courseStore.persons || []).filter(
            (person) => !enrolledStudentIds.has(person.id)
        );
    } catch (error) {
        console.error("Error fetching available students:", error);
        availableStudents.value = [];
    } finally {
        loadingStudents.value = false;
    }
};

const onSubmit = handleSubmit(
    async (values) => {
        if (!props.courseSemesterSectionId) {
            console.error("Course semester section ID is required");
            return;
        }

        submitting.value = true;
        try {
            const payload = {
                courseSemesterSectionId: parseInt(props.courseSemesterSectionId),
                personId: values.personId,
                startDate: formatDate(values.startDate, "yyyy-MM-dd", "en"),
                endDate: formatDate(values.endDate, "yyyy-MM-dd", "en"),
            };

            await courseStore.createStudentEnrollment(payload);
            emit("student-added");
            closeDialog();
        } catch (error) {
            console.error("Error creating student enrollment:", error);
        } finally {
            submitting.value = false;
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
            personId: null,
            startDate: null,
            endDate: null,
        },
    });
};

watch(visible, async (newValue) => {
    if (newValue) {
        await fetchAvailableStudents();
    } else {
        resetForm({
            values: {
                personId: null,
                startDate: null,
                endDate: null,
            },
        });
        availableStudents.value = [];
    }
});

// Watch for changes in enrolled students to update available list
watch(
    () => courseStore.studentEnrollments,
    () => {
        if (visible.value) {
            fetchAvailableStudents();
        }
    },
    { deep: true }
);
</script>

<style scoped></style>

