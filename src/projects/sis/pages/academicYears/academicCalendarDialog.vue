<template>
    <Dialog
        v-model:visible="visible"
        :title="t('sis.academicCalendar.configureCalendar')"
        :subtitle="academicYear?.title || ''"
        icon="Calendar"
    >
        <div v-if="loading" class="flex items-center justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
        <div v-else class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 w-full">
                <label for="title">{{ t("sis.academicCalendar.title") }}</label>
                <InputTextValid name="title" :placeholder="t('sis.academicCalendar.titlePlaceholder')" />
            </div>
            <div class="flex flex-row gap-2 w-full items-center">
                <CheckboxValid name="isDefault" />
                <label for="isDefault">{{ t("sis.academicCalendar.isDefault") }}</label>
            </div>
            
            <!-- Working Days Section -->
            <div class="flex flex-col gap-3">
                <h4 class="text-sm font-semibold text-surface-700 dark:text-surface-300">
                    {{ t("sis.academicCalendar.workingDays") }}
                </h4>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 bg-surface-50 dark:bg-surface-800 rounded-xl">
                    <div class="flex flex-row gap-2 items-center">
                        <CheckboxValid name="isSunday" />
                        <label for="isSunday">{{ t("sis.academicCalendar.sunday") }}</label>
                    </div>
                    <div class="flex flex-row gap-2 items-center">
                        <CheckboxValid name="isMonday" />
                        <label for="isMonday">{{ t("sis.academicCalendar.monday") }}</label>
                    </div>
                    <div class="flex flex-row gap-2 items-center">
                        <CheckboxValid name="isTuesday" />
                        <label for="isTuesday">{{ t("sis.academicCalendar.tuesday") }}</label>
                    </div>
                    <div class="flex flex-row gap-2 items-center">
                        <CheckboxValid name="isWednesday" />
                        <label for="isWednesday">{{ t("sis.academicCalendar.wednesday") }}</label>
                    </div>
                    <div class="flex flex-row gap-2 items-center">
                        <CheckboxValid name="isThursday" />
                        <label for="isThursday">{{ t("sis.academicCalendar.thursday") }}</label>
                    </div>
                    <div class="flex flex-row gap-2 items-center">
                        <CheckboxValid name="isFriday" />
                        <label for="isFriday">{{ t("sis.academicCalendar.friday") }}</label>
                    </div>
                    <div class="flex flex-row gap-2 items-center">
                        <CheckboxValid name="isSaturday" />
                        <label for="isSaturday">{{ t("sis.academicCalendar.saturday") }}</label>
                    </div>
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
import { useAcademicYearStore } from "../../stores/academicYearStore";
import * as yup from "yup";

const props = defineProps({
    academicYear: {
        type: Object,
        default: null,
    },
});

const academicYearStore = useAcademicYearStore();
const { t } = useI18n();
const visible = defineModel("visible");
const loading = ref(false);
const existingCalendar = ref(null);
const isEdit = computed(() => existingCalendar.value != null);

const schema = yup.object().shape({
    title: yup.string().required().min(1).max(100),
    isDefault: yup.boolean(),
    isSunday: yup.boolean(),
    isMonday: yup.boolean(),
    isTuesday: yup.boolean(),
    isWednesday: yup.boolean(),
    isThursday: yup.boolean(),
    isFriday: yup.boolean(),
    isSaturday: yup.boolean(),
});

const { handleSubmit, setValues, resetForm } = useForm({
    validationSchema: schema,
    initialValues: {
        title: "",
        isDefault: false,
        isSunday: true,
        isMonday: true,
        isTuesday: true,
        isWednesday: true,
        isThursday: true,
        isFriday: false,
        isSaturday: false,
    },
});

const loadCalendar = async () => {
    if (!props.academicYear) return;
    
    loading.value = true;
    try {
        const calendar = await academicYearStore.getAcademicCalendar(props.academicYear.id);
        existingCalendar.value = calendar;
        
        if (calendar) {
            setValues({
                title: calendar.title,
                isDefault: calendar.isDefault,
                isSunday: calendar.isSunday,
                isMonday: calendar.isMonday,
                isTuesday: calendar.isTuesday,
                isWednesday: calendar.isWednesday,
                isThursday: calendar.isThursday,
                isFriday: calendar.isFriday,
                isSaturday: calendar.isSaturday,
            });
        } else {
            resetForm();
            // Set default title based on academic year
            setValues({
                title: `${props.academicYear.title} Calendar`,
                isDefault: false,
                isSunday: true,
                isMonday: true,
                isTuesday: true,
                isWednesday: true,
                isThursday: true,
                isFriday: false,
                isSaturday: false,
            });
        }
    } catch (error) {
        console.error("Error loading calendar:", error);
        existingCalendar.value = null;
        resetForm();
    } finally {
        loading.value = false;
    }
};

const onSubmit = handleSubmit(
    async (values) => {
        const payload = {
            universityId: props.academicYear.universityId,
            academicYearId: props.academicYear.id,
            title: values.title,
            isDefault: values.isDefault,
            isSunday: values.isSunday,
            isMonday: values.isMonday,
            isTuesday: values.isTuesday,
            isWednesday: values.isWednesday,
            isThursday: values.isThursday,
            isFriday: values.isFriday,
            isSaturday: values.isSaturday,
        };

        try {
            if (existingCalendar.value) {
                payload.id = existingCalendar.value.id;
                await academicYearStore.updateAcademicCalendar(payload);
            } else {
                await academicYearStore.createAcademicCalendar(payload);
            }
            visible.value = false;
        } catch (error) {
            console.error("Error saving calendar:", error);
        }
    },
    (errors) => {
        console.log(errors);
    }
);

watch(visible, (newVal) => {
    if (newVal && props.academicYear) {
        loadCalendar();
    } else if (!newVal) {
        existingCalendar.value = null;
    }
});
</script>

