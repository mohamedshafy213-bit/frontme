<template>
    <div class="card p-0 overflow-auto h-full flex flex-col">


        <div class="p-4 grid gap-4 flex-1">
            <!-- Empty State when no enrollment selected -->
            <div v-if="!enrollment"
                class="col-span-full flex flex-col items-center justify-center p-8 text-center text-surface-400 dark:text-surface-500">
                <Building class="w-12 h-12 mb-3 opacity-20" />
                <p class="text-sm">{{ $t('structure.student.selectEnrollmentToViewAccommodation') }}</p>
            </div>

            <template v-else>
                <!-- Building -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("structure.student.building") }}
                    </label>
                    <Select v-model="formData.buildingId" :options="buildings"
                        :optionLabel="locale === 'ar' ? 'nameAr' : 'nameEn'" optionValue="id"
                        :placeholder="$t('structure.student.building')" :disabled="readOnly || saving" filter showClear
                        @change="onBuildingChange" />
                </div>

                <!-- Floor -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("structure.student.floor") }}
                    </label>
                    <Select v-model="formData.floorId" :options="floors"
                        :optionLabel="locale === 'ar' ? 'nameAr' : 'nameEn'" optionValue="id"
                        :placeholder="$t('structure.student.floor')"
                        :disabled="readOnly || saving || !formData.buildingId" filter showClear
                        @change="onFloorChange" />
                </div>

                <!-- Room -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("structure.student.room") }}
                    </label>

                    <Select v-model="formData.roomId" :options="rooms"
                        :optionLabel="locale === 'ar' ? 'floorNameAr' : 'floorNameEn'" optionValue="id"
                        :placeholder="$t('structure.student.room')" :disabled="readOnly || saving || !formData.floorId"
                        filter showClear />
                </div>

                <!-- Bed Number -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("structure.student.bedNumber") }}
                    </label>
                    <InputNumber v-model="formData.bedNumber" :placeholder="$t('structure.student.bedNumber')"
                        :disabled="readOnly || saving" :useGrouping="false" />
                </div>

                <!-- Cupboard Number -->
                <div class="flex flex-col gap-2">
                    <label class="text-sm font-medium text-surface-700 dark:text-surface-300">
                        {{ $t("structure.student.cupboardNumber") }}
                    </label>
                    <InputNumber v-model="formData.cupboardNumber" :placeholder="$t('structure.student.cupboardNumber')"
                        :disabled="readOnly || saving" :useGrouping="false" />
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
const { t, locale } = useI18n();
const toast = useToast();
const store = useStudentEnrollmentStore();

// Icons
const Building = resolveComponent('Building');

// State
const formData = ref({
    buildingId: null,
    floorId: null,
    roomId: null,
    bedNumber: null,
    cupboardNumber: null
});
const saving = ref(false);
const initialData = ref({});

// Computed
const buildings = computed(() => store.buildings);
const floors = computed(() => store.floors);
const rooms = computed(() => store.rooms);

const isDirty = computed(() => {
    return JSON.stringify(formData.value) !== JSON.stringify(initialData.value);
});

// Watchers
watch(() => props.enrollment, async (newVal) => {
    if (newVal) {
        formData.value = {
            buildingId: newVal.buildingId,
            floorId: newVal.floorId,
            roomId: newVal.roomId,
            bedNumber: newVal.bedNumber,
            cupboardNumber: newVal.cupboardNumber
        };
        initialData.value = { ...formData.value };

        // Load lookups if needed
        if (store.buildings.length === 0) await store.getBuildings();
        if (formData.value.buildingId) await store.getFloors(formData.value.buildingId);
        if (formData.value.floorId) await store.getRooms(formData.value.floorId);
    } else {
        formData.value = { buildingId: null, floorId: null, roomId: null, bedNumber: null, cupboardNumber: null };
        initialData.value = { ...formData.value };
    }
}, { immediate: true });

// Methods
const onBuildingChange = async () => {
    formData.value.floorId = null;
    formData.value.roomId = null;
    store.floors = [];
    store.rooms = [];

    if (formData.value.buildingId) {
        await store.getFloors(formData.value.buildingId);
    }
};

const onFloorChange = async () => {
    formData.value.roomId = null;
    store.rooms = [];

    if (formData.value.floorId) {
        await store.getRooms(formData.value.floorId);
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
            detail: t("structure.student.administrativeAccommodationUpdated"),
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
