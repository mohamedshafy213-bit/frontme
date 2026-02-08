<template>
    <div class="card p-0 overflow-auto h-full flex flex-col">

        
        <div class="p-4 grid gap-4 flex-1">
             <!-- Empty State when no enrollment selected -->
            <div v-if="!enrollment" class="col-span-full flex flex-col items-center justify-center p-8 text-center text-surface-400 dark:text-surface-500">
                <Shield class="w-12 h-12 mb-3 opacity-20" />
                <p class="text-sm">{{ $t('structure.student.selectEnrollmentToViewAccommodation') }}</p>
            </div>

            <template v-else>
                 <!-- Battalion -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("structure.student.battalion") }}
                    </label>
                    <Select v-model="formData.battalionId" :options="battalions" :optionLabel="locale === 'ar' ? 'nameAr' : 'nameEn'"
                        optionValue="id" :placeholder="$t('structure.student.battalion')"
                        :disabled="readOnly || saving" filter showClear @change="onBattalionChange" />
                </div>

                <!-- Company -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("structure.student.company") }}
                    </label>
                    <Select v-model="formData.companyId" :options="companies" :optionLabel="locale === 'ar' ? 'nameAr' : 'nameEn'"
                        optionValue="id" :placeholder="$t('structure.student.company')"
                        :disabled="readOnly || saving || !formData.battalionId" filter showClear @change="onCompanyChange" />
                </div>

                <!-- Platoon -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("structure.student.platoon") }}
                    </label>
                    <Select v-model="formData.platoonId" :options="platoons" :optionLabel="locale === 'ar' ? 'nameAr' : 'nameEn'"
                        optionValue="id" :placeholder="$t('structure.student.platoon')"
                        :disabled="readOnly || saving || !formData.companyId" filter showClear />
                </div>

                 <!-- Action Button -->
                 <div v-if="!readOnly && showActions" class="flex justify-end mt-auto pt-4">
                    <Button size="small" @click="save" :loading="saving" :disabled="!isDirty">
                        {{ $t('save') }}
                    </Button>
                 </div>
            </template>
        </div>
    </div>
</template>

<script setup>
import { useStudentEnrollmentStore } from "@/projects/structure/stores/studentEnrollmentStore";

const props = defineProps({
    enrollment: {
        type: Object,
        default: null
    },
    readOnly: {
        type: Boolean,
        default: false
    },
    showActions: {
        type: Boolean,
        default: true
    }
});

const emit = defineEmits(['saved']);
const { t ,locale} = useI18n();
const toast = useToast();
const store = useStudentEnrollmentStore();

// Icons
const Shield = resolveComponent('Shield'); // Using Shield icon as placeholder for military

// State
const formData = ref({
    battalionId: null,
    companyId: null,
    platoonId: null
});
const saving = ref(false);
const initialData = ref({});

// Computed
const battalions = computed(() => store.battalions);
const companies = computed(() => store.companies);
const platoons = computed(() => store.platoons);

const isDirty = computed(() => {
    return JSON.stringify(formData.value) !== JSON.stringify(initialData.value);
});

// Watchers
watch(() => props.enrollment, async (newVal) => {
    if (newVal) {
        formData.value = {
            battalionId: newVal.battalionId,
            companyId: newVal.companyId,
            platoonId: newVal.platoonId
        };
        initialData.value = { ...formData.value };

        // Load lookups if needed
        if (store.battalions.length === 0) await store.getBattalions();
        if (formData.value.battalionId) await store.getCompanies(formData.value.battalionId);
        if (formData.value.companyId) await store.getPlatoons(formData.value.companyId);
    } else {
        formData.value = { battalionId: null, companyId: null, platoonId: null };
        initialData.value = { ...formData.value };
    }
}, { immediate: true });

// Methods
const onBattalionChange = async () => {
    formData.value.companyId = null;
    formData.value.platoonId = null;
    store.companies = [];
    store.platoons = [];
    
    if (formData.value.battalionId) {
        await store.getCompanies(formData.value.battalionId);
    }
};

const onCompanyChange = async () => {
    formData.value.platoonId = null;
    store.platoons = [];
    
    if (formData.value.companyId) {
        await store.getPlatoons(formData.value.companyId);
    }
};

const save = async () => {
    if (!props.enrollment) return;

    saving.value = true;
    try {
        const payload = {
            ...props.enrollment,
            ...formData.value
        };
        
        await store.updateEnrollment(payload);
        initialData.value = { ...formData.value };
        emit('saved');
        
        toast.add({
            severity: "success",
            summary: t("success"),
            detail: t("structure.student.militaryAccommodationUpdated"),
            life: 3000,
        });
    } catch (error) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("structure.student.updateFailed"),
            life: 3000,
        });
    } finally {
        saving.value = false;
    }
};

defineExpose({
    save
});
</script>
