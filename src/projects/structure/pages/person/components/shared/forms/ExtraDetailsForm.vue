<template>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Nationality -->
        <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                {{ $t("structure.nationality.nationality") }}
            </label>
            <Select v-model="nationalityId" :options="nationalityStore.nationalities"
                :optionLabel="$i18n.locale === 'ar' ? 'nameAr' : 'nameEn'" optionValue="id"
                :placeholder="$t('structure.nationality.nationality')" :filter="true"
                :loading="nationalityStore.loading" class="w-full" />
        </div>

        <!-- Religion -->
        <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                {{ $t("structure.religion.religion") }}
            </label>
            <Select v-model="religionId" :options="religionStore.religions"
                :optionLabel="$i18n.locale === 'ar' ? 'nameAr' : 'nameEn'" optionValue="id"
                :placeholder="$t('structure.religion.religion')" :filter="true" :loading="religionStore.loading"
                class="w-full" />
        </div>





        <!-- Governate -->
        <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                {{ $t("structure.governate.governate") }}
            </label>
            <Select v-model="governorateId" :options="governateStore.governates"
                :optionLabel="$i18n.locale === 'ar' ? 'nameAr' : 'nameEn'" optionValue="id"
                :placeholder="$t('structure.governate.governate')" :filter="true" :loading="governateStore.loading"
                class="w-full" @change="onGovernateChange" />
        </div>

        <!-- District -->
        <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                {{ $t("structure.district.district") }}
            </label>
            <Select v-model="districtId" :options="districtStore.districts"
                :optionLabel="$i18n.locale === 'ar' ? 'nameAr' : 'nameEn'" optionValue="id"
                :placeholder="$t('structure.district.district')" :filter="true" :loading="districtStore.loading"
                class="w-full" :disabled="!governorateId" />
        </div>

        <!-- Batch -->
        <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                {{ $t("structure.batch.batch") }}
            </label>
            <Select v-model="batchId" :options="batchStore.batches"
                :optionLabel="$i18n.locale === 'ar' ? 'nameAr' : 'nameEn'" optionValue="id"
                :placeholder="$t('structure.batch.batch')" :filter="true" :loading="batchStore.loading"
                class="w-full" />
        </div>

        <!-- University -->





        <!-- Military Status Section -->
        <div class="col-span-1 md:col-span-2 space-y-4 border-t border-surface-200 dark:border-surface-700 pt-4 mt-2">
            <div class="flex items-center gap-2">
                <Checkbox v-model="isMilitary" :binary="true" inputId="isMilitary" />
                <label for="isMilitary" class="text-sm font-medium text-surface-700 dark:text-surface-300 cursor-pointer">
                    {{ $t("structure.person.isMilitary") || "Is Military" }}
                </label>
            </div>


        </div>

    </div>
</template>

<script setup>
import { useForm, useField } from "vee-validate";
import * as Yup from "yup";
import { useNationalityStore } from "@/projects/structure/stores/useNationalityStore";
import { useReligionStore } from "@/projects/structure/stores/useReligionStore";

import { useGovernateStore } from "@/projects/structure/stores/useGovernateStore";
import { useDistrictStore } from "@/projects/structure/stores/useDistrictStore";
import { useBatchStore } from "@/projects/structure/stores/useBatchStore";


import { usePersonStore } from "@/projects/structure/stores/personStore";

const props = defineProps({
    person: {
        type: Object,
        default: () => ({}),
    },
});

// Stores
const nationalityStore = useNationalityStore();
const religionStore = useReligionStore();

const governateStore = useGovernateStore();
const districtStore = useDistrictStore();
const batchStore = useBatchStore();


const personStore = usePersonStore();

const { t, locale } = useI18n();

// Initialize Data
onMounted(async () => {
    // Fetch lookups if empty
    if (nationalityStore.nationalities.length === 0) nationalityStore.getNationalities();
    if (religionStore.religions.length === 0) religionStore.getReligions();

    if (governateStore.governates.length === 0) governateStore.getGovernates();
    if (batchStore.batches.length === 0) batchStore.getBatches();



});





// Validation Schema
const schema = Yup.object({
    nationalityId: Yup.number().nullable(),
    religionId: Yup.number().nullable(),

    governorateId: Yup.number().nullable(),
    districtId: Yup.number().nullable(),
    batchId: Yup.number().nullable(),

    isMilitary: Yup.boolean(),

});

const { validate: formValidate, setValues, values } = useForm({
    validationSchema: schema,
});

// Fields
const { value: nationalityId } = useField("nationalityId");
const { value: religionId } = useField("religionId");

const { value: governorateId } = useField("governorateId");
const { value: districtId } = useField("districtId");
const { value: batchId } = useField("batchId");

const { value: isMilitary } = useField("isMilitary");


// Watch Inputs
const onGovernateChange = async () => {
    districtId.value = null;
    if (governorateId.value) {
        await districtStore.getDistrictsByGovernate(governorateId.value);
    } else {
        districtStore.districts = [];
    }
};

// Populate
watch(() => props.person, async (newVal) => {
    if (newVal) {
        setValues({
            nationalityId: newVal.nationalityId,
            religionId: newVal.religionId,

            governorateId: newVal.governateId || newVal.governorateId,
            districtId: newVal.districtId,
            batchId: newVal.batchId,

            isMilitary: newVal.isMilitary || false,

        });

        if (newVal.governateId || newVal.governorateId) {
             await districtStore.getDistrictsByGovernate(newVal.governateId || newVal.governorateId);
             districtId.value = newVal.districtId;
        }
    }
}, { immediate: true, deep: true });


const validate = async () => {
    const result = await formValidate();
    return Object.keys(result.errors).length;
};

const getData = () => {


    return {
        nationalityId: nationalityId.value,
        religionId: religionId.value,

        governateId: governorateId.value,
        districtId: districtId.value,
        batchId: batchId.value,

        isMilitary: isMilitary.value,

    };
};

const reset = () => {
    nationalityId.value = null;
    religionId.value = null;

    governorateId.value = null;
    districtId.value = null;
    batchId.value = null;

    isMilitary.value = false;

};

defineExpose({
    validate,
    getData,
    reset,
});
</script>
