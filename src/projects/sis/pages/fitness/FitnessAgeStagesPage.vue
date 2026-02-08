<template>
    <div class="min-h-screen bg-surface-50 dark:bg-surface-950">
        <div class="mx-auto w-full px-2 py-4 md:px-3 md:py-5 lg:px-4 lg:py-6">
            <div class="space-y-6">
                <section
                    class="rounded-2xl border border-surface-200/80 bg-gradient-to-r from-white to-emerald-50/40 p-5 shadow-sm dark:border-surface-700 dark:from-surface-900 dark:to-surface-900"
                >
                    <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <div class="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                <Activity class="h-3.5 w-3.5" />
                                <span>{{ $t("sis.fitness.managementConsole") }}</span>
                            </div>
                            <h1 class="text-3xl font-black tracking-tight text-surface-900 dark:text-surface-0 md:text-4xl">
                                {{ $t("sis.fitness.pageTitle") }}
                            </h1>
                            <p class="mt-2 max-w-2xl text-sm text-surface-500 dark:text-surface-300">
                                {{ $t("sis.fitness.pageSubtitle") }}
                            </p>
                        </div>

                        <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <div class="relative w-full sm:w-72">
                                <Search class="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400 ltr:left-3 rtl:right-3" />
                                <InputText
                                    v-model.trim="searchQuery"
                                    :placeholder="$t('sis.fitness.searchPlaceholder')"
                                    class="w-full rounded-xl border-surface-300 bg-white/90 ltr:pl-10 rtl:pr-10 dark:border-surface-600 dark:bg-surface-900"
                                />
                            </div>

                            <div class="inline-flex rounded-xl border border-surface-200 bg-white p-1 shadow-sm dark:border-surface-700 dark:bg-surface-900">
                                <Button
                                    :class="[
                                        'gap-2 rounded-lg border-none px-3 py-2 text-sm font-semibold',
                                        viewMode === 'grid'
                                            ? '!bg-emerald-500 !text-white'
                                            : '!bg-transparent !text-surface-500 hover:!bg-surface-100 dark:hover:!bg-surface-800',
                                    ]"
                                    @click="viewMode = 'grid'"
                                >
                                    <LayoutGrid class="h-4 w-4" />
                                    <span>{{ $t("sis.fitness.gridView") }}</span>
                                </Button>
                                <Button
                                    :class="[
                                        'gap-2 rounded-lg border-none px-3 py-2 text-sm font-semibold',
                                        viewMode === 'table'
                                            ? '!bg-emerald-500 !text-white'
                                            : '!bg-transparent !text-surface-500 hover:!bg-surface-100 dark:hover:!bg-surface-800',
                                    ]"
                                    @click="viewMode = 'table'"
                                >
                                    <List class="h-4 w-4" />
                                    <span>{{ $t("sis.fitness.tableView") }}</span>
                                </Button>
                            </div>

                            <Button class="gap-2 rounded-xl !bg-emerald-500 !px-4 !py-2.5 !font-semibold !text-white hover:!bg-emerald-600" @click="openCreateDialog">
                                <Plus class="h-4 w-4" />
                                <span>{{ $t("sis.fitness.addStage") }}</span>
                            </Button>
                        </div>
                    </div>
                </section>

                <section class="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div class="rounded-2xl border border-surface-200 bg-white p-4 shadow-sm dark:border-surface-700 dark:bg-surface-900">
                        <div class="text-xs font-bold uppercase tracking-wide text-surface-400">{{ $t("sis.fitness.totalStages") }}</div>
                        <div class="mt-1 text-3xl font-black text-surface-900 dark:text-surface-0">{{ stats.total }}</div>
                    </div>
                    <div class="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm dark:border-emerald-900/50 dark:bg-surface-900">
                        <div class="text-xs font-bold uppercase tracking-wide text-emerald-500">{{ $t("sis.fitness.activeStages") }}</div>
                        <div class="mt-1 text-3xl font-black text-emerald-500">{{ stats.active }}</div>
                    </div>
                    <div class="rounded-2xl border border-surface-200 bg-white p-4 shadow-sm dark:border-surface-700 dark:bg-surface-900">
                        <div class="text-xs font-bold uppercase tracking-wide text-surface-400">{{ $t("sis.fitness.inactiveStages") }}</div>
                        <div class="mt-1 text-3xl font-black text-surface-600 dark:text-surface-300">{{ stats.inactive }}</div>
                    </div>
                </section>

                <div v-if="fitnessStore.loading" class="flex min-h-64 items-center justify-center rounded-2xl border border-surface-200 bg-white dark:border-surface-700 dark:bg-surface-900">
                    <ProgressSpinner />
                </div>

                <div
                    v-else-if="filteredStages.length === 0"
                    class="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-surface-300 bg-white text-center dark:border-surface-700 dark:bg-surface-900"
                >
                    <div class="mb-3 rounded-full bg-emerald-100 p-4 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                        <Activity class="h-7 w-7" />
                    </div>
                    <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0">
                        {{ $t("sis.fitness.noStages") }}
                    </h3>
                    <p class="mt-2 max-w-md text-sm text-surface-500 dark:text-surface-300">
                        {{ $t("sis.fitness.noStagesDesc") }}
                    </p>
                </div>

                <section v-else-if="viewMode === 'grid'" class="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    <article
                        v-for="stage in filteredStages"
                        :key="stage.id"
                        class="group rounded-2xl border border-surface-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-surface-700 dark:bg-surface-900"
                    >
                        <div class="mb-5 flex items-start justify-between gap-2">
                            <div>
                                <h3 class="text-xl font-bold text-surface-900 dark:text-surface-0">
                                    {{ displayPrimaryName(stage) }}
                                </h3>
                                <p class="mt-1 text-xs text-surface-400">
                                    {{ displaySecondaryName(stage) }}
                                </p>
                            </div>
                            <span
                                class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold"
                                :class="
                                    stage.isActive
                                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                                        : 'bg-surface-200 text-surface-600 dark:bg-surface-700 dark:text-surface-300'
                                "
                            >
                                <span class="h-1.5 w-1.5 rounded-full" :class="stage.isActive ? 'bg-emerald-500' : 'bg-surface-400'" />
                                {{ stage.isActive ? $t("sis.fitness.active") : $t("sis.fitness.inactive") }}
                            </span>
                        </div>

                        <div class="mb-4 flex items-end gap-1">
                            <span class="text-6xl font-black leading-none text-surface-900 dark:text-surface-0">
                                {{ stage.minAge }}-{{ stage.maxAge }}
                            </span>
                            <span class="pb-1 text-xs font-bold uppercase tracking-wide text-surface-400">
                                {{ $t("sis.fitness.yearsShort") }}
                            </span>
                        </div>

                        <div class="mb-5">
                            <div class="h-1.5 w-full rounded-full bg-surface-100 dark:bg-surface-800">
                                <div class="h-full rounded-full bg-emerald-500 transition-all duration-300" :style="{ width: `${rangeFill(stage)}%` }" />
                            </div>
                            <div class="mt-2 text-xs text-surface-500 dark:text-surface-400">
                                {{ $t("sis.fitness.rangeSpan", { count: stageSpan(stage) }) }}
                            </div>
                        </div>

                        <div class="flex items-center justify-between border-t border-surface-100 pt-4 dark:border-surface-800">
                            <span class="rounded-lg bg-surface-100 px-2.5 py-1 font-mono text-xs font-semibold text-surface-600 dark:bg-surface-800 dark:text-surface-300">
                                {{ stage.code || "-" }}
                            </span>
                            <div class="flex items-center gap-1">
                                <Button class="!h-9 !w-9 !rounded-lg !border-none !bg-transparent !text-surface-500 hover:!bg-surface-100 hover:!text-emerald-600 dark:hover:!bg-surface-800" @click="openEditDialog(stage)">
                                    <Pencil class="h-5 w-5" />
                                </Button>
                                <Button class="!h-9 !w-9 !rounded-lg !border-none !bg-transparent !text-surface-500 hover:!bg-red-50 hover:!text-red-600 dark:hover:!bg-red-900/20" @click="openDeleteDialog(stage)">
                                    <Trash class="h-5 w-5" />
                                </Button>
                            </div>
                        </div>
                    </article>
                </section>

                <section v-else class="overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-sm dark:border-surface-700 dark:bg-surface-900">
                    <DataTable
                        :value="filteredStages"
                        paginator
                        :rows="10"
                        :rowsPerPageOptions="[10, 20, 50]"
                        stripedRows
                        sortField="minAge"
                        :sortOrder="1"
                        class="fitness-stages-table"
                    >
                        <Column field="code" :header="$t('sis.fitness.code')" style="width: 10rem">
                            <template #body="{ data }">
                                <span class="rounded-lg bg-surface-100 px-2 py-1 font-mono text-sm font-semibold text-surface-600 dark:bg-surface-800 dark:text-surface-300">
                                    {{ data.code || "-" }}
                                </span>
                            </template>
                        </Column>
                        <Column field="titleAr" :header="$t('sis.fitness.stageNameAr')" />
                        <Column field="titleEn" :header="$t('sis.fitness.stageNameEn')" />
                        <Column field="minAge" :header="$t('sis.fitness.minAge')" style="width: 8rem" />
                        <Column field="maxAge" :header="$t('sis.fitness.maxAge')" style="width: 8rem" />
                        <Column :header="$t('sis.fitness.status')" style="width: 8rem">
                            <template #body="{ data }">
                                <Tag
                                    :severity="data.isActive ? 'success' : 'secondary'"
                                    :value="data.isActive ? $t('sis.fitness.active') : $t('sis.fitness.inactive')"
                                />
                            </template>
                        </Column>
                        <Column :header="$t('actions')" style="width: 8rem">
                            <template #body="{ data }">
                                <div class="flex items-center gap-1">
                                    <Button class="!h-9 !w-9 !rounded-lg !border-none !bg-transparent !text-surface-500 hover:!bg-surface-100 hover:!text-emerald-600 dark:hover:!bg-surface-800" @click="openEditDialog(data)">
                                        <Pencil class="h-5 w-5" />
                                    </Button>
                                    <Button class="!h-9 !w-9 !rounded-lg !border-none !bg-transparent !text-surface-500 hover:!bg-red-50 hover:!text-red-600 dark:hover:!bg-red-900/20" @click="openDeleteDialog(data)">
                                        <Trash class="h-5 w-5" />
                                    </Button>
                                </div>
                            </template>
                        </Column>
                    </DataTable>
                </section>
            </div>
        </div>

        <Dialog
            v-model:visible="dialogVisible"
            :title="isEditMode ? $t('sis.fitness.editStage') : $t('sis.fitness.addStage')"
            modal
            :style="{ width: '36rem' }"
            :breakpoints="{ '1200px': '80vw', '768px': '95vw' }"
        >
            <form class="space-y-4" @submit.prevent="saveStage">
                <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div class="space-y-2">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.code") }}</label>
                        <InputText v-model.trim="form.code" :placeholder="$t('sis.fitness.codePlaceholder')" class="w-full" />
                        <small class="text-surface-400">{{ $t("sis.fitness.codeHint") }}</small>
                    </div>
                    <div class="space-y-2">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.sortOrder") }}</label>
                        <InputNumber v-model="form.sortOrder" :min="0" inputClass="w-full" />
                    </div>
                </div>

                <div class="space-y-2">
                    <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.stageNameAr") }}</label>
                    <InputText v-model.trim="form.titleAr" class="w-full" :class="{ 'p-invalid': !!errors.titleAr }" />
                    <small v-if="errors.titleAr" class="p-error">{{ errors.titleAr }}</small>
                </div>

                <div class="space-y-2">
                    <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.stageNameEn") }}</label>
                    <InputText v-model.trim="form.titleEn" class="w-full" :class="{ 'p-invalid': !!errors.titleEn }" />
                    <small v-if="errors.titleEn" class="p-error">{{ errors.titleEn }}</small>
                </div>

                <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div class="space-y-2">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.minAge") }}</label>
                        <InputNumber v-model="form.minAge" :min="0" inputClass="w-full" :class="{ 'p-invalid': !!errors.minAge }" />
                        <small v-if="errors.minAge" class="p-error">{{ errors.minAge }}</small>
                    </div>
                    <div class="space-y-2">
                        <label class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.maxAge") }}</label>
                        <InputNumber v-model="form.maxAge" :min="0" inputClass="w-full" :class="{ 'p-invalid': !!errors.maxAge }" />
                        <small v-if="errors.maxAge" class="p-error">{{ errors.maxAge }}</small>
                    </div>
                </div>

                <div class="flex items-center justify-between rounded-xl bg-surface-100 px-4 py-3 dark:bg-surface-800">
                    <span class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ $t("sis.fitness.isActive") }}</span>
                    <ToggleSwitch v-model="form.isActive" />
                </div>

                <div class="flex justify-end gap-2 pt-2">
                    <Button type="button" severity="secondary" :label="$t('sis.fitness.cancel')" @click="dialogVisible = false" />
                    <Button type="submit" :loading="saveLoading" class="!bg-emerald-500 !border-emerald-500 hover:!bg-emerald-600" :label="$t('sis.fitness.save')" />
                </div>
            </form>
        </Dialog>

        <Dialog
            v-model:visible="deleteDialogVisible"
            :title="$t('sis.fitness.deleteStage')"
            modal
            :style="{ width: '28rem' }"
            :breakpoints="{ '768px': '95vw' }"
        >
            <div class="space-y-3">
                <p class="text-sm text-surface-600 dark:text-surface-300">
                    {{
                        $t("sis.fitness.deleteConfirmMessage", {
                            name: stageToDelete ? displayPrimaryName(stageToDelete) : "",
                        })
                    }}
                </p>
                <div class="flex justify-end gap-2 pt-2">
                    <Button severity="secondary" :label="$t('sis.fitness.cancel')" @click="deleteDialogVisible = false" />
                    <Button severity="danger" :loading="deleteLoading" :label="$t('sis.fitness.deleteAction')" @click="confirmDeleteStage" />
                </div>
            </div>
        </Dialog>
    </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useToast } from "primevue/usetoast";
import { useFitnessStore } from "@/projects/sis/stores/fitnessStore";

const { t, locale } = useI18n();
const toast = useToast();
const fitnessStore = useFitnessStore();

const viewMode = ref("grid");
const searchQuery = ref("");
const dialogVisible = ref(false);
const deleteDialogVisible = ref(false);
const saveLoading = ref(false);
const deleteLoading = ref(false);
const isEditMode = ref(false);
const editingStage = ref(null);
const stageToDelete = ref(null);

const form = reactive({
    code: "",
    titleAr: "",
    titleEn: "",
    minAge: null,
    maxAge: null,
    sortOrder: null,
    isActive: true,
});

const errors = reactive({
    titleAr: "",
    titleEn: "",
    minAge: "",
    maxAge: "",
});

const stats = computed(() => {
    const total = fitnessStore.ageStages.length;
    const active = fitnessStore.ageStages.filter((item) => item.isActive).length;
    return {
        total,
        active,
        inactive: total - active,
    };
});

const filteredStages = computed(() => {
    const q = searchQuery.value.toLowerCase();
    const list = fitnessStore.ageStages.filter((stage) => {
        if (!q) return true;
        return (
            stage.code?.toLowerCase().includes(q) ||
            stage.titleAr?.toLowerCase().includes(q) ||
            stage.titleEn?.toLowerCase().includes(q) ||
            String(stage.minAge ?? "").includes(q) ||
            String(stage.maxAge ?? "").includes(q)
        );
    });

    return [...list].sort((a, b) => {
        const aMin = Number(a.minAge ?? 0);
        const bMin = Number(b.minAge ?? 0);
        if (aMin !== bMin) return aMin - bMin;
        return String(a.code ?? "").localeCompare(String(b.code ?? ""));
    });
});

const maxSpan = computed(() => {
    if (filteredStages.value.length === 0) return 1;
    return Math.max(
        ...filteredStages.value.map((stage) =>
            Math.max(1, Number(stage.maxAge ?? 0) - Number(stage.minAge ?? 0) + 1)
        )
    );
});

const stageSpan = (stage) => Math.max(1, Number(stage.maxAge ?? 0) - Number(stage.minAge ?? 0) + 1);

const rangeFill = (stage) => {
    const percentage = (stageSpan(stage) / maxSpan.value) * 100;
    return Math.max(12, Math.min(percentage, 100));
};

const displayPrimaryName = (stage) =>
    locale.value === "ar"
        ? stage.titleAr || stage.titleEn || stage.code || "-"
        : stage.titleEn || stage.titleAr || stage.code || "-";

const displaySecondaryName = (stage) =>
    locale.value === "ar"
        ? stage.titleEn || stage.code || ""
        : stage.titleAr || stage.code || "";

const clearErrors = () => {
    errors.titleAr = "";
    errors.titleEn = "";
    errors.minAge = "";
    errors.maxAge = "";
};

const resetForm = () => {
    form.code = "";
    form.titleAr = "";
    form.titleEn = "";
    form.minAge = null;
    form.maxAge = null;
    form.sortOrder = null;
    form.isActive = true;
    clearErrors();
};

const validateForm = () => {
    clearErrors();

    if (!form.titleAr) errors.titleAr = t("sis.fitness.validationTitleArRequired");
    if (!form.titleEn) errors.titleEn = t("sis.fitness.validationTitleEnRequired");

    if (form.minAge === null || form.minAge === undefined || Number.isNaN(Number(form.minAge))) {
        errors.minAge = t("sis.fitness.validationMinAgeRequired");
    } else if (Number(form.minAge) < 0) {
        errors.minAge = t("sis.fitness.validationMinAgeNonNegative");
    }

    if (form.maxAge === null || form.maxAge === undefined || Number.isNaN(Number(form.maxAge))) {
        errors.maxAge = t("sis.fitness.validationMaxAgeRequired");
    } else if (Number(form.maxAge) < 0) {
        errors.maxAge = t("sis.fitness.validationMaxAgeNonNegative");
    } else if (form.minAge !== null && Number(form.maxAge) < Number(form.minAge)) {
        errors.maxAge = t("sis.fitness.validationMaxAgeGreater");
    }

    return !errors.titleAr && !errors.titleEn && !errors.minAge && !errors.maxAge;
};

const openCreateDialog = () => {
    isEditMode.value = false;
    editingStage.value = null;
    resetForm();
    dialogVisible.value = true;
};

const openEditDialog = (stage) => {
    isEditMode.value = true;
    editingStage.value = stage;
    form.code = stage.code || "";
    form.titleAr = stage.titleAr || "";
    form.titleEn = stage.titleEn || "";
    form.minAge = Number(stage.minAge ?? 0);
    form.maxAge = Number(stage.maxAge ?? 0);
    form.sortOrder = stage.sortOrder ?? null;
    form.isActive = Boolean(stage.isActive);
    clearErrors();
    dialogVisible.value = true;
};

const saveStage = async () => {
    if (!validateForm()) return;

    saveLoading.value = true;
    const payload = {
        code: (form.code || "").trim(),
        titleAr: form.titleAr.trim(),
        titleEn: form.titleEn.trim(),
        minAge: Number(form.minAge),
        maxAge: Number(form.maxAge),
        sortOrder: form.sortOrder === null || form.sortOrder === undefined ? null : Number(form.sortOrder),
        isActive: !!form.isActive,
    };

    let result;
    if (isEditMode.value && editingStage.value) {
        result = await fitnessStore.updateAgeStage({
            ...payload,
            id: editingStage.value.id,
            code: payload.code || editingStage.value.code || "",
        });
    } else {
        result = await fitnessStore.createAgeStage(payload);
    }

    saveLoading.value = false;

    if (result?.success) {
        dialogVisible.value = false;
        toast.add({
            severity: "success",
            summary: t("success"),
            detail: isEditMode.value
                ? t("sis.fitness.stageUpdatedSuccessfully")
                : t("sis.fitness.stageCreatedSuccessfully"),
            life: 3000,
        });
        return;
    }

    toast.add({
        severity: "error",
        summary: t("error"),
        detail: result?.message || t("sis.fitness.operationFailed"),
        life: 4000,
    });
};

const openDeleteDialog = (stage) => {
    stageToDelete.value = stage;
    deleteDialogVisible.value = true;
};

const confirmDeleteStage = async () => {
    if (!stageToDelete.value) return;
    deleteLoading.value = true;
    const result = await fitnessStore.deleteAgeStage(stageToDelete.value.id, true);
    deleteLoading.value = false;

    if (result?.success) {
        deleteDialogVisible.value = false;
        toast.add({
            severity: "success",
            summary: t("success"),
            detail: t("sis.fitness.stageDeletedSuccessfully"),
            life: 3000,
        });
        stageToDelete.value = null;
        return;
    }

    toast.add({
        severity: "error",
        summary: t("error"),
        detail: result?.message || t("sis.fitness.operationFailed"),
        life: 4000,
    });
};

onMounted(async () => {
    const result = await fitnessStore.getAgeStages();
    if (!result?.success) {
        toast.add({
            severity: "error",
            summary: t("error"),
            detail: result?.message || t("sis.fitness.loadFailed"),
            life: 4000,
        });
    }
});
</script>

<style scoped>
.fitness-stages-table :deep(tbody td) {
    font-size: 1rem;
    line-height: 1.5rem;
}
</style>
