<template>
    <Dialog v-model:visible="visibleModel" :header="$t('structure.person.checkDialog.title')" :modal="true" class="w-lg"
        :closable="!loading">
        <div class="flex flex-col gap-4">
            <!-- National ID Input -->
            <div class="flex flex-col gap-2">
                <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                    {{ $t("structure.person.nationalId") }}
                </label>
                <div class="flex gap-2 items-start">
                    <div class="flex-1 flex flex-col gap-1">
                        <InputText v-model="nationalId" :placeholder="$t('structure.person.nationalId')" class="w-full"
                            :invalid="!!errors.nationalId" :disabled="loading || checkResult !== null"
                            @keyup.enter="checkNationalId" dir="ltr" />
                        <small class="text-red-500 text-xs" v-if="errors.nationalId">{{ errors.nationalId }}</small>
                    </div>
                    <Button v-if="checkResult === null" @click="checkNationalId" :loading="loading"
                        :disabled="!nationalId || loading">
                        {{ loading ? $t("structure.person.checkDialog.checking") :
                            $t("structure.person.checkDialog.check") }}
                    </Button>
                    <Button v-else variant="outlined" @click="resetCheck" :disabled="loading">
                        <RotateCcw class="w-4 h-4" />
                    </Button>
                </div>
            </div>

            <!-- Result: Person Found -->
            <div v-if="checkResult?.found"
                class="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-700 rounded-xl p-4">
                <div class="flex items-start gap-3">
                    <div
                        class="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-800 flex items-center justify-center shrink-0">
                        <UserCheck class="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div class="flex-1">
                        <h4 class="font-semibold text-primary-800 dark:text-primary-200 mb-1">
                            {{ $t("structure.person.checkDialog.personFound") }}
                        </h4>
                        <p class="text-sm text-primary-600 dark:text-primary-300 mb-3">
                            {{ $t("structure.person.checkDialog.personFoundMessage") }}
                        </p>

                        <!-- Person Details -->
                        <div class="bg-white dark:bg-surface-800 rounded-lg p-3 space-y-2 text-sm">
                            <div class="flex justify-between">
                                <span class="text-surface-500 dark:text-surface-400">{{ $t("structure.person.name")
                                    }}:</span>
                                <span class="font-medium text-surface-900 dark:text-surface-100">
                                    {{ personFullName }}
                                </span>
                            </div>
                            <div v-if="checkResult.person.email" class="flex justify-between">
                                <span class="text-surface-500 dark:text-surface-400">{{ $t("email") }}:</span>
                                <span class="font-medium text-surface-900 dark:text-surface-100">
                                    {{ checkResult.person.email }}
                                </span>
                            </div>
                            <div v-if="checkResult.person.mobile" class="flex justify-between">
                                <span class="text-surface-500 dark:text-surface-400">{{ $t("mobile") }}:</span>
                                <span class="font-medium text-surface-900 dark:text-surface-100 direction-ltr">
                                    {{ checkResult.person.mobile }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Result: Person Not Found -->
            <div v-else-if="checkResult !== null && !checkResult.found"
                class="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl p-4">
                <div class="flex items-start gap-3">
                    <div
                        class="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-800 flex items-center justify-center shrink-0">
                        <UserX class="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div class="flex-1">
                        <h4 class="font-semibold text-amber-800 dark:text-amber-200 mb-1">
                            {{ $t("structure.person.checkDialog.personNotFound") }}
                        </h4>
                        <p class="text-sm text-amber-600 dark:text-amber-300">
                            {{ $t("structure.person.checkDialog.personNotFoundMessage") }}
                        </p>
                    </div>
                </div>
            </div>
        </div>

        <template #footer>
            <div class="flex justify-end gap-2">
                <Button variant="text" @click="close" :disabled="loading">
                    {{ $t("cancel") }}
                </Button>

                <!-- Create as type button (when person found) -->
                <Button v-if="checkResult?.found" @click="createWithType" :loading="creating" class="gap-2">
                    <UserPlus class="w-4 h-4" />
                    {{ $t("structure.person.checkDialog.createAs", { type: personTypeLabel }) }}
                </Button>

                <!-- Add new button (when person not found) -->
                <Button v-else-if="checkResult !== null && !checkResult.found" @click="navigateToAdd" class="gap-2">
                    <Plus class="w-4 h-4" />
                    {{ $t("structure.person.checkDialog.addNew") }}
                </Button>
            </div>
        </template>
    </Dialog>
</template>

<script setup>
import { usePersonStore } from "@/projects/structure/stores/personStore";
import { PersonType } from "@/projects/structure/enums";
import * as Yup from "yup";
import { useForm, useField } from "vee-validate";

const props = defineProps({
    visible: {
        type: Boolean,
        default: false,
    },
    personType: {
        type: Number,
        required: true,
    },
    addRoute: {
        type: String,
        required: true,
    },
});

const emit = defineEmits(["update:visible", "close", "person-created"]);

const router = useRouter();
const { t } = useI18n();
const personStore = usePersonStore();

const loading = ref(false);
const creating = ref(false);
const checkResult = ref(null);

const schema = Yup.object({
    nationalId: Yup.string()
        .required("الرقم القومي مطلوب")
        .matches(/^[23][0-9]{13}$/, "الرقم القومي يجب أن يكون 14 رقم ويبدأ بـ 2 أو 3"),
});

const { validate, errors, resetForm } = useForm({
    validationSchema: schema,
});

const { value: nationalId } = useField("nationalId");

const visibleModel = computed({
    get: () => props.visible,
    set: (value) => emit("update:visible", value),
});

const personFullName = computed(() => {
    if (!checkResult.value?.person) return "";
    const p = checkResult.value.person;
    return [p.firstName, p.middleName, p.lastName].filter(Boolean).join(" ");
});

const personTypeLabel = computed(() => {
    switch (props.personType) {
        case PersonType.Manager:
            return t("structure.manager.manager");
        case PersonType.Student:
            return t("structure.student.student");
        case PersonType.TeachingStaff:
            return t("structure.teachingStaff.teachingStaff");
        default:
            return "";
    }
});

const checkNationalId = async () => {
    const result = await validate();
    if (!result.valid) return;

    loading.value = true;
    try {
        checkResult.value = await personStore.checkNationalId(nationalId.value);
    } finally {
        loading.value = false;
    }
};

const resetCheck = () => {
    checkResult.value = null;
    nationalId.value = "";
    resetForm();
};

const getEditRouteName = (type) => {
    switch (type) {
        case PersonType.Manager:
            return "manager-edit";
        case PersonType.Student:
            return "student-edit";
        case PersonType.TeachingStaff:
            return "teaching-staff-edit";
        default:
            return "person-edit";
    }
};

const createWithType = async () => {
    if (!checkResult.value?.person?.id) return;

    creating.value = true;
    try {
        const response = await personStore.createPersonWithType(checkResult.value.person.id, props.personType);

        let newPersonId = null;
        // Handle response structure: { singleObject: { id: 1, ... }, ... }
        if (response?.data?.singleObject?.id) {
            newPersonId = response.data.singleObject.id;
        } else if (response?.singleObject?.id) {
            // In case apiPost returns data directly
            newPersonId = response.singleObject.id;
        }

        if (newPersonId) {
            emit("person-created");
            close();

            router.push({
                name: getEditRouteName(props.personType),
                params: { personId: newPersonId }
            });
        }
    } catch (error) {
        console.error("Error creating person with type:", error);
    } finally {
        creating.value = false;
    }
};

const navigateToAdd = () => {
    router.push({
        path: props.addRoute,
        query: { nationalId: nationalId.value },
    });
    close();
};

const close = () => {
    resetCheck();
    emit("update:visible", false);
    emit("close");
};

// Reset state when dialog is closed externally
watch(() => props.visible, (newVal) => {
    if (!newVal) {
        resetCheck();
    }
});
</script>
