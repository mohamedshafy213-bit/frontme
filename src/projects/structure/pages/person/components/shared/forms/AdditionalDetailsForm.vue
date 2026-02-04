<template>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Religion -->
        <div class="flex flex-col gap-1.5">
            <label class="text-sm font-semibold text-surface-700 dark:text-surface-300">
                {{ $t("structure.person.religion") }}
            </label>
            <Select v-model="religionId" :options="personStore.religions" optionLabel="name" optionValue="id"
                :placeholder="$t('structure.person.religion')" />
        </div>

        <!-- Blood Type -->
        <div class="flex flex-col gap-1.5">
            <label class="text-sm font-semibold text-surface-700 dark:text-surface-300">
                {{ $t("structure.person.bloodType") }}
            </label>
            <Select v-model="bloodTypeId" :options="personStore.bloodTypes" optionLabel="name" optionValue="id"
                :placeholder="$t('structure.person.bloodType')" />
        </div>

        <!-- Marital Status -->
        <div class="flex flex-col gap-1.5">
            <label class="text-sm font-semibold text-surface-700 dark:text-surface-300">
                {{ $t("structure.person.maritalStatus") }}
            </label>
            <Select v-model="maritalStatusId" :options="personStore.maritalStatuses" optionLabel="name" optionValue="id"
                :placeholder="$t('structure.person.maritalStatus')" />
        </div>

        <!-- Governate -->
        <div class="flex flex-col gap-1.5">
            <label class="text-sm font-semibold text-surface-700 dark:text-surface-300">
                {{ $t("structure.person.governate") }}
            </label>
            <Select v-model="governorateId" :options="personStore.governorates" optionLabel="name" optionValue="id"
                :placeholder="$t('structure.person.governate')" />
        </div>

        <!-- Previous Education -->
        <div class="flex flex-col gap-1.5 md:col-span-2">
            <label class="text-sm font-semibold text-surface-700 dark:text-surface-300">
                {{ $t("sis.students.previousEducation") }}
            </label>
            <InputText v-model="previousEducation" :placeholder="$t('sis.students.previousEducation')" />
        </div>

        <!-- Special Needs -->
        <div class="flex flex-col gap-1.5 md:col-span-2">
             <div class="flex items-center gap-2">
                <Checkbox v-model="specialNeeds" :binary="true" inputId="specialNeeds" />
                <label for="specialNeeds" class="text-sm font-medium text-surface-700 dark:text-surface-300 cursor-pointer">
                    {{ $t("sis.students.specialNeeds") }}
                </label>
            </div>
        </div>

        <!-- Notes -->
        <div class="flex flex-col gap-1.5 md:col-span-2">
            <label class="text-sm font-semibold text-surface-700 dark:text-surface-300">
                {{ $t("sis.students.notes") }}
            </label>
            <Textarea v-model="notes" :placeholder="$t('sis.students.notes')" rows="3" />
        </div>
    </div>
</template>

<script setup>
import { usePersonStore } from "@/projects/structure/stores/personStore";

const props = defineProps({
    person: {
        type: Object,
        default: () => ({}),
    },
});

const personStore = usePersonStore();

const religionId = ref(null);
const bloodTypeId = ref(null);
const maritalStatusId = ref(null);
const governorateId = ref(null);
const previousEducation = ref("");
const specialNeeds = ref(false);
const notes = ref("");

// Watch for person prop
watch(() => props.person, (newPerson) => {
    if (newPerson && Object.keys(newPerson).length > 0) {
        religionId.value = newPerson.religionId;
        bloodTypeId.value = newPerson.bloodTypeId;
        maritalStatusId.value = newPerson.maritalStatusId;
        governorateId.value = newPerson.governorateId;
        previousEducation.value = newPerson.previousEducation || "";
        specialNeeds.value = newPerson.specialNeeds || false;
        notes.value = newPerson.notes || "";
    }
}, { immediate: true, deep: true });

// Load data if empty
onMounted(async () => {
    if (personStore.religions.length === 0) await personStore.getPeople();
});

const validate = async () => {
    // No validation required for these fields currently
    return 0;
};

const getData = () => {
    return {
        religionId: religionId.value,
        bloodTypeId: bloodTypeId.value,
        maritalStatusId: maritalStatusId.value,
        governorateId: governorateId.value,
        previousEducation: previousEducation.value,
        specialNeeds: specialNeeds.value,
        notes: notes.value,
    };
};

const reset = () => {
    religionId.value = null;
    bloodTypeId.value = null;
    maritalStatusId.value = null;
    governorateId.value = null;
    previousEducation.value = "";
    specialNeeds.value = false;
    notes.value = "";
};

defineExpose({
    validate,
    getData,
    reset,
});
</script>
