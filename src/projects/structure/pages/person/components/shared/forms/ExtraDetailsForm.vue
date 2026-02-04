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

        <!-- Blood Type -->
        <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                {{ $t("structure.bloodType.bloodType") }}
            </label>
            <Select v-model="bloodTypeId" :options="bloodTypeStore.bloodTypes"
                :optionLabel="$i18n.locale === 'ar' ? 'nameAr' : 'nameEn'" optionValue="id"
                :placeholder="$t('structure.bloodType.bloodType')" :filter="true" :loading="bloodTypeStore.loading"
                class="w-full" />
        </div>

        <!-- Marital Status -->
        <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                {{ $t("structure.person.maritalStatus") }}
            </label>
            <Select v-model="maritalStatusId" :options="personStore.maritalStatuses" optionLabel="name" optionValue="id"
                :placeholder="$t('structure.person.maritalStatus')" class="w-full" />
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
        <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                {{ $t("hierarchy.unit") }}
            </label>
            <TreeSelect v-model="universityId" :options="universityOptions"
                 selectionMode="single"
                :placeholder="$t('hierarchy.selectUnit')" class="w-full" />
        </div>




        <!-- Military Status Section -->
        <div class="col-span-1 md:col-span-2 space-y-4 border-t border-surface-200 dark:border-surface-700 pt-4 mt-2">
            <div class="flex items-center gap-2">
                <Checkbox v-model="isMilitary" :binary="true" inputId="isMilitary" />
                <label for="isMilitary" class="text-sm font-medium text-surface-700 dark:text-surface-300 cursor-pointer">
                    {{ $t("structure.person.isMilitary") || "Is Military" }}
                </label>
            </div>

            <div v-if="isMilitary" class="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <!-- Military Number -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("structure.person.militaryNumber") || "Military Number" }}
                    </label>
                    <InputText v-model="militaryNumber" :placeholder="$t('structure.person.militaryNumber') || 'Military Number'" />
                </div>

                <!-- Weapon -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("structure.weapon.weapon") }}
                    </label>
                    <Select v-model="weaponId" :options="weaponStore.weapons"
                        :optionLabel="$i18n.locale === 'ar' ? 'nameAr' : 'nameEn'" optionValue="id"
                        :placeholder="$t('structure.weapon.weapon')" :filter="true" :loading="weaponStore.loading"
                        class="w-full" />
                </div>
            </div>
        </div>

    </div>
</template>

<script setup>
import { useForm, useField } from "vee-validate";
import * as Yup from "yup";
import { useNationalityStore } from "@/projects/structure/stores/useNationalityStore";
import { useReligionStore } from "@/projects/structure/stores/useReligionStore";
import { useBloodTypeStore } from "@/projects/structure/stores/useBloodTypeStore";
import { useGovernateStore } from "@/projects/structure/stores/useGovernateStore";
import { useDistrictStore } from "@/projects/structure/stores/useDistrictStore";
import { useBatchStore } from "@/projects/structure/stores/useBatchStore";
import { useWeaponStore } from "@/projects/structure/stores/useWeaponStore";
import { useHierarchyStore } from "@/projects/structure/stores/hierarchyStore";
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
const bloodTypeStore = useBloodTypeStore();
const governateStore = useGovernateStore();
const districtStore = useDistrictStore();
const batchStore = useBatchStore();
const weaponStore = useWeaponStore();
const hierarchyStore = useHierarchyStore();
const personStore = usePersonStore();

const { t, locale } = useI18n();

// Initialize Data
onMounted(async () => {
    // Fetch lookups if empty
    if (nationalityStore.nationalities.length === 0) nationalityStore.getNationalities();
    if (religionStore.religions.length === 0) religionStore.getReligions();
    if (bloodTypeStore.bloodTypes.length === 0) bloodTypeStore.getBloodTypes();
    if (governateStore.governates.length === 0) governateStore.getGovernates();
    if (batchStore.batches.length === 0) batchStore.getBatches();
    if (weaponStore.weapons.length === 0) weaponStore.getWeapons();
    if (hierarchyStore.hierarchyTree.length === 0) hierarchyStore.getHierarchy();
    if (personStore.maritalStatuses.length === 0) personStore.getPeople(); // This triggers fetching lookup data in personStore
});


// University Tree Options
const universityOptions = computed(() => {
    const mapNode = (node) => ({
        key: node.key,
        label: locale.value === 'ar' ? node.label : node.labelEn,
        children: node.children && node.children.length ? node.children.map(mapNode) : undefined
    });
    return hierarchyStore.hierarchyTree.map(mapNode);
});


// Validation Schema
const schema = Yup.object({
    nationalityId: Yup.number().nullable(),
    religionId: Yup.number().nullable(),
    bloodTypeId: Yup.number().nullable(),
    maritalStatusId: Yup.number().nullable(),
    governorateId: Yup.number().nullable(),
    districtId: Yup.number().nullable(),
    batchId: Yup.number().nullable(),
    universityId: Yup.mixed().nullable(),
    isMilitary: Yup.boolean(),
    militaryNumber: Yup.string().nullable(),
    weaponId: Yup.number().nullable(),
});

const { validate: formValidate, setValues, values } = useForm({
    validationSchema: schema,
});

// Fields
const { value: nationalityId } = useField("nationalityId");
const { value: religionId } = useField("religionId");
const { value: bloodTypeId } = useField("bloodTypeId");
const { value: maritalStatusId } = useField("maritalStatusId");
const { value: governorateId } = useField("governorateId");
const { value: districtId } = useField("districtId");
const { value: batchId } = useField("batchId");
const { value: universityId } = useField("universityId");
const { value: isMilitary } = useField("isMilitary");
const { value: militaryNumber } = useField("militaryNumber");
const { value: weaponId } = useField("weaponId");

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
            bloodTypeId: newVal.bloodTypeId,
            maritalStatusId: newVal.maritalStatusId,
            governorateId: newVal.governateId || newVal.governorateId,
            districtId: newVal.districtId,
            batchId: newVal.batchId,
            universityId: newVal.universityId ? { [String(newVal.universityId)]: true } : null,
            isMilitary: newVal.isMilitary || false,
            militaryNumber: newVal.militaryNumber,
            weaponId: newVal.weaponId,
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
    let uniId = null;
    if (universityId.value) {
        if (typeof universityId.value === 'object') {
             const keys = Object.keys(universityId.value);
             if (keys.length > 0) uniId = parseInt(keys[0]);
        } else {
            uniId = parseInt(universityId.value);
        }
    }

    return {
        nationalityId: nationalityId.value,
        religionId: religionId.value,
        bloodTypeId: bloodTypeId.value,
        maritalStatusId: maritalStatusId.value,
        governateId: governorateId.value,
        districtId: districtId.value,
        batchId: batchId.value,
        universityId: uniId,
        isMilitary: isMilitary.value,
        militaryNumber: militaryNumber.value,
        weaponId: weaponId.value,
    };
};

const reset = () => {
    nationalityId.value = null;
    religionId.value = null;
    bloodTypeId.value = null;
    maritalStatusId.value = null;
    governorateId.value = null;
    districtId.value = null;
    batchId.value = null;
    universityId.value = null;
    isMilitary.value = false;
    militaryNumber.value = null;
    weaponId.value = null;
};

defineExpose({
    validate,
    getData,
    reset,
});
</script>
