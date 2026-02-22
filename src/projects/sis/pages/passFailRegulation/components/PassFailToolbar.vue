<template>
    <header
        class="flex items-center justify-between gap-4 py-3 px-3 bg-(--surface-card,#fff) dark:bg-(--surface-card) border border-(--surface-border,#e2e8f0) dark:border-surface-border rounded-xl flex-col sm:flex-row sm:items-center"
    >
        <div class="flex items-center gap-2.5 w-full h-full">

            <div
            @click="router.push('/sis/academic-regulations')"
                class="w-10 h-10 cursor-pointer grid place-items-center rounded-lg bg-surface-0! dark:bg-surface-900! text-surface-900! dark:text-surface-0! shrink-0 hover:bg-surface-100! dark:hover:bg-surface-800! transition-colors border border-surface-200 dark:border-surface-700! hover:border-surface-300 dark:hover:border-surface-600! "
            >
                <ArrowLeft class="rtl:rotate-180 w-5 h-5" />
            </div>
            <div
                class="w-10 h-10 border border-transparent grid place-items-center rounded-lg bg-[#135bec] text-white shrink-0"
            >
                <ScrollText class="h-5 w-5" />
            </div>
            <h1 class="m-0 text-[1.15rem] font-extrabold whitespace-nowrap">
                {{ store.selectedRegulation?.title || $t("sis.passFailRegulation.pageTitle") }}
            </h1>
        </div>

        <Button class="gap-2 whitespace-nowrap" @click="openEditDialog">
            <Pencil class="h-4 w-4" />
            <span>{{ $t("sis.passFailRegulation.list.editRegulation") }}</span>
        </Button>

        <AddPassFailRegulationDialog
            v-model:visible="editDialogVisible"
            v-model:edit-data="editData"
            @saved="onSaved"
        />
    </header>
</template>

<script setup>
import AddPassFailRegulationDialog from "../AddPassFailRegulationDialog.vue";
import { usePassFailRegulationStore } from "@/projects/sis/stores/passFailRegulationStore";
const router = useRouter();
const store = usePassFailRegulationStore();
const emit = defineEmits(["saved"]);

const props = defineProps({
    regulation: { type: Object, default: null },
});

const editDialogVisible = ref(false);
const editData = ref(null);

const regulationToEdit = computed(() => props.regulation ?? store.selectedRegulation);

function openEditDialog() {
    editData.value = regulationToEdit.value ? { ...regulationToEdit.value } : null;
    editDialogVisible.value = true;
}

function onSaved(saved) {
    emit("saved", saved);
}
</script>
