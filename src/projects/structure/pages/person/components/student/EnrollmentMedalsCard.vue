<template>
    <div class="card p-0 overflow-auto h-full flex flex-col">
        <div class="p-4 grid gap-4 flex-1">
            <div v-if="!enrollment"
                class="col-span-full flex flex-col items-center justify-center p-8 text-center text-surface-400 dark:text-surface-500">
                <Award class="w-12 h-12 mb-3 opacity-20" />
                <p class="text-sm">{{ $t('structure.student.selectEnrollmentToViewMedals') }}</p>
            </div>

            <template v-else>
                <div class="col-span-full flex items-center justify-between">
                    <span class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t('structure.student.medals') }}
                    </span>
                    <Button v-if="!readOnly" size="small" class="gap-1" @click="openAddDialog">
                        <Plus class="w-4 h-4" />
                        {{ $t('structure.student.addMedal') }}
                    </Button>
                </div>

                <div v-if="medalsLoading" class="col-span-full flex justify-center py-4">
                    <ProgressSpinner style="width: 32px; height: 32px" />
                </div>
                <div v-else-if="medalsForEnrollment.length === 0"
                    class="col-span-full text-center py-6 text-surface-500 dark:text-surface-400 text-sm">
                    {{ $t('structure.student.noMedals') }}
                </div>
                <ul v-else class="col-span-full flex flex-col gap-2">
                    <li v-for="m in medalsForEnrollment" :key="m.id"
                        class="flex items-center gap-2 p-2 rounded-lg bg-surface-50 dark:bg-surface-800 border border-surface-100 dark:border-surface-700">
                        <Award class="w-4 h-4 text-amber-500 shrink-0" />
                        <div class="min-w-0 flex-1">
                            <span class="font-medium text-surface-800 dark:text-surface-200">
                                {{ locale === 'ar' ? (m.lookupMedalNameAr ?? m.medalNameAr ?? m.nameAr) : (m.lookupMedalNameEn ?? m.medalNameEn ?? m.nameEn) }}
                            </span>
                            <p v-if="m.notes" class="text-xs text-surface-500 dark:text-surface-400 mt-0.5 truncate">
                                {{ m.notes }}
                            </p>
                        </div>
                    </li>
                </ul>
            </template>
        </div>

        <Dialog v-model:visible="dialogVisible" :header="$t('structure.student.addMedal')" :modal="true" class="w-[400px]">
            <div class="flex flex-col gap-4 p-2">
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                        {{ $t('structure.student.medal') }}
                    </label>
                    <Select v-model="formData.lookupMedalId" :options="lookupMedals"
                        :optionLabel="locale === 'ar' ? 'nameAr' : 'nameEn'" optionValue="id"
                        :placeholder="$t('structure.student.selectMedal')"
                        :loading="store.lookupMedalsLoading" filter />
                </div>
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t('structure.student.notes') }}
                    </label>
                    <Textarea v-model="formData.notes" rows="2" :placeholder="$t('structure.student.notes')" />
                </div>
            </div>
            <template #footer>
                <Button variant="text" @click="closeDialog">{{ $t('cancel') }}</Button>
                <Button @click="saveMedal" :loading="saving" :disabled="!formData.lookupMedalId">
                    {{ $t('save') }}
                </Button>
            </template>
        </Dialog>
    </div>
</template>

<script setup>
import { useStudentEnrollmentStore } from "@/projects/structure/stores/studentEnrollmentStore";
import { Award, Plus } from "lucide-vue-next";

const props = defineProps({
    enrollment: { type: Object, default: null },
    readOnly: { type: Boolean, default: false },
});

const emit = defineEmits(['saved']);
const { t, locale } = useI18n();
const toast = useToast();
const store = useStudentEnrollmentStore();

const dialogVisible = ref(false);
const saving = ref(false);
const formData = ref({
    lookupMedalId: null,
    notes: "",
});

const medalsLoading = computed(() => store.medalsLoading);
const lookupMedals = computed(() => store.lookupMedals);
const medalsForEnrollment = computed(() => {
    if (!props.enrollment?.id) return [];
    return (store.enrollmentMedals || []).filter(
        (m) => m.studentEnrollmentId === props.enrollment.id
    );
});

watch(
    () => props.enrollment,
    async (val) => {
        if (val) {
            await store.getStudentEnrollmentMedals();
        }
    },
    { immediate: true }
);

const openAddDialog = async () => {
    formData.value = { lookupMedalId: null, notes: "" };
    await store.getLookupMedals();
    dialogVisible.value = true;
};

const closeDialog = () => {
    dialogVisible.value = false;
};

const saveMedal = async () => {
    if (!props.enrollment?.id || !formData.value.lookupMedalId) return;
    saving.value = true;
    try {
        await store.createStudentEnrollmentMedal({
            studentEnrollmentId: props.enrollment.id,
            lookupMedalId: formData.value.lookupMedalId,
            notes: formData.value.notes || "",
        });
        await store.getStudentEnrollmentMedals();
        closeDialog();
        emit("saved");
        toast.add({
            severity: "success",
            summary: t("success"),
            detail: t("structure.student.medalAdded"),
            life: 3000,
        });
    } catch (error) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: t("structure.student.medalAddError"),
            life: 3000,
        });
    } finally {
        saving.value = false;
    }
};
</script>
