<template>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Military Number -->
        <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                {{ $t("structure.person.militaryNumber") }}
            </label>
            <InputTextValid name="militaryNumber" :placeholder="$t('structure.person.militaryNumber')" />
        </div>

        <!-- Weapon -->
        <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                {{ $t("structure.weapon.weapon") }}
            </label>
            <SelectValid name="weaponId" :options="weaponStore.weapons"
                :optionLabel="$i18n.locale === 'ar' ? 'nameAr' : 'nameEn'" optionValue="id"
                :placeholder="$t('structure.weapon.weapon')" :filter="true" :loading="weaponStore.loading"
                class="w-full" />
        </div>
        <!-- Military Rank -->
        <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                {{ $t("structure.person.militaryRank") }}
            </label>
            <SelectValid name="militaryRankId" :options="militaryRankStore.getMilitaryRanks"
                :optionLabel="$i18n.locale === 'ar' ? 'nameAr' : 'nameEn'" optionValue="id"
                :placeholder="$t('structure.person.militaryRank')" :filter="true" :loading="militaryRankStore.loading"
                class="w-full" />
        </div>
    </div>
</template>

<script setup>
import { onMounted, watch } from "vue";
import { useField, useForm } from "vee-validate";
import * as Yup from "yup";
import { useWeaponStore } from "@/projects/structure/stores/useWeaponStore";
import { useMilitaryRankStore } from "@/projects/structure/stores/militaryRankStore";

const props = defineProps({
    modelValue: {
        type: Object,
        default: () => ({}),
    },
});

const emit = defineEmits(["update:modelValue", "valid"]);

const weaponStore = useWeaponStore();
const militaryRankStore = useMilitaryRankStore();

// Validation Schema
const schema = Yup.object({
    militaryNumber: Yup.string().required().label("Military Number"),
    weaponId: Yup.number().required().label("Weapon"),
    militaryRankId: Yup.number().required().label("Military Rank"),
});

const { validate, setValues, values } = useForm({
    validationSchema: schema,
});

// Fields
const { value: militaryNumber } = useField("militaryNumber");
const { value: weaponId } = useField("weaponId");
const { value: militaryRankId } = useField("militaryRankId");

onMounted(async () => {
    if (!weaponStore.weapons.length) await weaponStore.getWeapons();
    if (!militaryRankStore.militaryRanks.length) await militaryRankStore.fetchMilitaryRanks();

    if (props.modelValue) {
        setValues({
            militaryNumber: props.modelValue.militaryNumber,
            weaponId: props.modelValue.weaponId,
            militaryRankId: props.modelValue.militaryRankId,
        });
    }
});

watch(
    () => props.modelValue,
    (newVal) => {
        if (newVal) {
            setValues({
                militaryNumber: newVal.militaryNumber,
                weaponId: newVal.weaponId,
                militaryRankId: newVal.militaryRankId,
            });
        }
    },
    { deep: true }
);

watch(values, async (newVal) => {
    emit("update:modelValue", newVal);
    const result = await validate();
    emit("valid", result.valid);
}, { deep: true });

const getData = () => {
    return {
        militaryNumber: militaryNumber.value,
        weaponId: weaponId.value,
        weaponName: weaponStore.weapons.find(w => w.id === weaponId.value)?.nameEn, // Assuming default or specific locale, but best to return just ID or handle name in store if needed. Actually PersonalDetailsForm returns genderName.
        // Let's check how PersonalDetailsForm handles localized names. It finds the object and returns .name.
        // weaponStore has weapons with nameAr/nameEn. Let's return the object or localized names if needed by parent.
        // TeachingStaffDetails parent uses these names for display in InfoItems:
        // :value="locale === 'ar' ? staffData.weaponNameAr : staffData.weaponNameEn"
        // So we should probably capture the full object or let the backend handle it.
        // But since we are updating the local state `staffData.value = payload` in saveSection, we need these names for immediate UI update.
        weaponNameAr: weaponStore.weapons.find(w => w.id === weaponId.value)?.nameAr,
        weaponNameEn: weaponStore.weapons.find(w => w.id === weaponId.value)?.nameEn,

        militaryRankId: militaryRankId.value,
        militaryRankNameAr: militaryRankStore.militaryRanks.find(r => r.id === militaryRankId.value)?.nameAr,
        militaryRankNameEn: militaryRankStore.militaryRanks.find(r => r.id === militaryRankId.value)?.nameEn,
    };
};

defineExpose({
    validate,
    getData,
    reset: () => {
        setValues({
            militaryNumber: null,
            weaponId: null,
            militaryRankId: null,
        });
    }
});
</script>
