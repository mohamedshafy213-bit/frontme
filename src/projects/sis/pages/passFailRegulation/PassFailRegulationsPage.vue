<template>
    <div class="flex flex-col gap-4 py-4 px-1 w-full h-full">
        <h1 class="text-xl font-bold text-surface-800 dark:text-surface-100">
            {{ $t("sis.passFailRegulation.list.title") }}
        </h1>
        <div class="flex gap-2 items-center">
            <SearchField v-model="search" :placeholder="$t('sis.passFailRegulation.list.searchPlaceholder')" />
            <div class="flex gap-2 grow justify-end">
                <Button class="p-2! text-sm gap-2" @click="openAdd" aria-label="Add Regulation">
                    <ScrollText class="w-4 h-4" />
                    <span class="font-semibold">{{ $t("sis.passFailRegulation.list.addRegulation") }}</span>
                </Button>
            </div>
        </div>

        <LoadingSection v-if="store.loading" />

        <div
            v-else-if="regulationsFiltered.length === 0"
            class="h-full grow flex items-center justify-center bg-surface-50 dark:bg-surface-900 rounded-2xl"
        >
            <div class="flex flex-col gap-4 items-center">
                <ScrollText class="w-10 h-10 text-surface-500" />
                <h2 class="text-2xl font-bold dark:text-white">{{ $t("sis.passFailRegulation.list.noRegulations") }}</h2>
                <p class="text-sm text-surface-500 dark:text-surface-400">{{ $t("sis.passFailRegulation.list.noRegulationsDescription") }}</p>
            </div>
        </div>

        <div v-else class="flex flex-col gap-4">
            <div class="flex flex-col gap-4">
                <div v-for="reg in regulationsPaginated" :key="reg.id" class="group">
                    <div
                        class="flex rounded-xl border shadow-sm hover:shadow-md transition-all overflow-hidden cursor-pointer"
                        :class="reg.isActive ? cardClasses.active : cardClasses.inactive"
                        @click="router.push(`/sis/college-regulation-management/${reg.id}`)"
                    >
                        <div
                            class="w-2 shrink-0"
                            :style="{ backgroundColor: reg.isActive ? activeColor : inactiveColor }"
                        />
                        <div class="flex-1 flex items-center p-4 gap-4 min-w-0">
                            <div class="flex-1 flex items-center gap-3 flex-wrap min-w-0">
                                <h3 class="text-base font-bold text-surface-800 dark:text-surface-100 truncate min-w-0">
                                    {{ reg.title || $t("sis.passFailRegulation.empty.untitledRegulation") }}
                                </h3>
                                
                                <span class="text-sm text-surface-500 dark:text-surface-400 truncate min-w-0">
                                    {{ reg.universityName || "—" }}
                                </span>
                                <template v-if="reg.academicYearName || reg.academicLevelName || reg.semesterName">
                                    <span class="text-surface-500 dark:text-surface-400 shrink-0">•</span>
                                    <span class="text-sm text-surface-500 dark:text-surface-400 shrink-0">
                                        {{ [reg.academicYearName, reg.academicLevelName, reg.semesterName].filter(Boolean).join(" · ") || "—" }}
                                    </span>
                                </template>
                                <span class="text-surface-500 dark:text-surface-400 shrink-0">•</span>
                                <span
                                    class="inline-flex items-center gap-1.5 px-3 py-1 text-sm font-semibold rounded-lg shadow-sm shrink-0"
                                    :class="reg.isActive ? badgeClasses.active : badgeClasses.inactive"
                                >
                                    <CheckCircle v-if="reg.isActive" class="w-4 h-4 shrink-0" />
                                    <XCircle v-else class="w-4 h-4 shrink-0" />
                                    {{ reg.isActive ? $t("sis.passFailRegulation.status.active") : $t("sis.passFailRegulation.status.inactive") }}
                                </span>
                            </div>
                            <div class="flex items-center gap-1 shrink-0" @click.stop>
                                <EditButton @click="editRegulation(reg)" />
                                <DeleteButtonPrompt
                                    :itemType="$t('sis.passFailRegulation.list.regulationItemType')"
                                    :itemName="reg.title || $t('sis.passFailRegulation.empty.untitledRegulation')"
                                    :confirm="() => store.deleteRegulation(reg.id)"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Paginator
                class="justify-self-end"
                :currentPage="page"
                :itemsPerPage="pageSize"
                :totalItems="regulationsFiltered.length"
                @page-change="onPageChange"
            />
        </div>

        <AddPassFailRegulationDialog v-model:visible="dialogVisible" v-model:editData="editedRegulation" @saved="store.getRegulations()" />
    </div>
</template>

<script setup>
import { usePassFailRegulationStore } from "@/projects/sis/stores/passFailRegulationStore";
import AddPassFailRegulationDialog from "./AddPassFailRegulationDialog.vue";

const router = useRouter();
const store = usePassFailRegulationStore();
const dialogVisible = ref(false);
const editedRegulation = ref(null);
const page = ref(1);
const pageSize = ref(10);
const search = ref("");

const activeColor = "#16a34a";
const inactiveColor = "#94a3b8";
const cardClasses = {
    active: "bg-white dark:bg-surface-800 border-emerald-200 dark:border-emerald-800/50",
    inactive: "bg-white dark:bg-surface-800 border-surface-200 dark:border-surface-600",
};
const badgeClasses = {
    active: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700",
    inactive: "bg-surface-100 text-surface-500 dark:bg-surface-700 dark:text-surface-400 border border-surface-200 dark:border-surface-600",
};

const regulationsFiltered = computed(() => {
    const list = store.sortedRegulations;
    const q = search.value.toLowerCase().trim();
    if (!q) return list;
    return list.filter(
        (r) =>
            (r.title ?? "").toLowerCase().includes(q) ||
            (r.universityName ?? "").toLowerCase().includes(q) ||
            (r.academicYearName ?? "").toLowerCase().includes(q) ||
            (r.academicLevelName ?? "").toLowerCase().includes(q) ||
            (r.semesterName ?? "").toLowerCase().includes(q)
    );
});

const regulationsPaginated = computed(() => {
    const start = (page.value - 1) * pageSize.value;
    return regulationsFiltered.value.slice(start, start + pageSize.value);
});

const onPageChange = (event) => {
    page.value = event;
};

const openAdd = () => {
    editedRegulation.value = null;
    dialogVisible.value = true;
};

const editRegulation = (reg) => {
    editedRegulation.value = { ...reg };
    dialogVisible.value = true;
};

onMounted(() => {
    store.getRegulations();
});

onUnmounted(() => {
    store.$dispose();
});
</script>
