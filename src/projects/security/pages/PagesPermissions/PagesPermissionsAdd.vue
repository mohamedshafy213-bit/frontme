<template>
    <Dialog :visible="isVisible" modal :style="{ width: '42vw' }" @update:visible="emitClose" dir="rtl">
        <template #header>
            <div class="w-full font-bold text-2xl flex items-center justify-center gap-2">
                <svg width="35" height="35" viewBox="0 0 40 41" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                        d="M20 7.16602C20.442 7.16602 20.866 7.34161 21.1785 7.65417C21.4911 7.96673 21.6667 8.39065 21.6667 8.83268V18.8327H31.6667C32.1087 18.8327 32.5326 19.0083 32.8452 19.3208C33.1577 19.6334 33.3333 20.0573 33.3333 20.4994C33.3333 20.9414 33.1577 21.3653 32.8452 21.6779C32.5326 21.9904 32.1087 22.166 31.6667 22.166H21.6667V32.166C21.6667 32.608 21.4911 33.032 21.1785 33.3445C20.866 33.6571 20.442 33.8327 20 33.8327C19.558 33.8327 19.1341 33.6571 18.8215 33.3445C18.5089 33.032 18.3333 32.608 18.3333 32.166V22.166H8.33334C7.89131 22.166 7.46739 21.9904 7.15483 21.6779C6.84227 21.3653 6.66667 20.9414 6.66667 20.4994C6.66667 20.0573 6.84227 19.6334 7.15483 19.3208C7.46739 19.0083 7.89131 18.8327 8.33334 18.8327H18.3333V8.83268C18.3333 8.39065 18.5089 7.96673 18.8215 7.65417C19.1341 7.34161 19.558 7.16602 20 7.16602Z"
                        fill="white" />
                </svg>
                <span>{{ $t('sec.pages.assignPage') }} <span class="text01">{{ $t('sec.common.for') }}{{
                        Selectedgroup?.name }}</span></span>
                {{ $t('sec.common.inModule') }}
                <span class="text02"> {{ Selectedmodule.name }} </span>
            </div>
        </template>
        <div class="flex  flex-col">
            <DataTable :value="filteredPages" class="w-full overflow-y-auto max-h-96 mt-3 rounded-md"
                :showHeaders="false">
                <Column style="width: 5%">
                    <template #body="{ data, index }">
                        <span>{{ index + 1 }}</span>
                    </template>
                </Column>
                <Column style="width: 5%;" class="text-end">
                    <template #body="{ data }">
                        <i :class="`${data.pageIcon} text-lg `"></i>
                    </template>
                </Column>
                <Column field="pageName" class="text-right text-xl text-black">
                </Column>
                <Column class="">
                    <template #body="{ data }">
                        <div class="flex justify-end items-end flex-row">
                            <button
                                class="border h-10 w-10 flex justify-center items-center rounded-lg button03 hover:bg-red-100 hover:border-red-700 duration-300 "
                                @click="deleterow(data)">
                                <svg width="26" height="27" viewBox="0 0 24 25" fill="none"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <path
                                        d="M10.1538 3.57143H13.8462C13.8462 3.09783 13.6516 2.64362 13.3054 2.30874C12.9592 1.97385 12.4896 1.78571 12 1.78571C11.5104 1.78571 11.0408 1.97385 10.6946 2.30874C10.3484 2.64362 10.1538 3.09783 10.1538 3.57143ZM8.30769 3.57143C8.30769 2.62423 8.6967 1.71582 9.38914 1.04605C10.0816 0.376274 11.0207 0 12 0C12.9793 0 13.9184 0.376274 14.6109 1.04605C15.3033 1.71582 15.6923 2.62423 15.6923 3.57143H23.0769C23.3217 3.57143 23.5565 3.6655 23.7296 3.83294C23.9027 4.00038 24 4.22749 24 4.46429C24 4.70109 23.9027 4.92819 23.7296 5.09563C23.5565 5.26307 23.3217 5.35714 23.0769 5.35714H22.0357L19.8111 21.1393C19.6602 22.2088 19.1138 23.1892 18.273 23.899C17.4323 24.6089 16.3541 25 15.2382 25H8.76185C7.64588 25 6.56771 24.6089 5.72695 23.899C4.8862 23.1892 4.3398 22.2088 4.18892 21.1393L1.96431 5.35714H0.923077C0.678262 5.35714 0.443473 5.26307 0.270363 5.09563C0.0972524 4.92819 0 4.70109 0 4.46429C0 4.22749 0.0972524 4.00038 0.270363 3.83294C0.443473 3.6655 0.678262 3.57143 0.923077 3.57143H8.30769ZM10.1538 9.82143C10.1538 9.58463 10.0566 9.35753 9.88348 9.19008C9.71037 9.02264 9.47558 8.92857 9.23077 8.92857C8.98595 8.92857 8.75117 9.02264 8.57806 9.19008C8.40495 9.35753 8.30769 9.58463 8.30769 9.82143V18.75C8.30769 18.9868 8.40495 19.2139 8.57806 19.3813C8.75117 19.5488 8.98595 19.6429 9.23077 19.6429C9.47558 19.6429 9.71037 19.5488 9.88348 19.3813C10.0566 19.2139 10.1538 18.9868 10.1538 18.75V9.82143ZM14.7692 8.92857C15.014 8.92857 15.2488 9.02264 15.4219 9.19008C15.5951 9.35753 15.6923 9.58463 15.6923 9.82143V18.75C15.6923 18.9868 15.5951 19.2139 15.4219 19.3813C15.2488 19.5488 15.014 19.6429 14.7692 19.6429C14.5244 19.6429 14.2896 19.5488 14.1165 19.3813C13.9434 19.2139 13.8462 18.9868 13.8462 18.75V9.82143C13.8462 9.58463 13.9434 9.35753 14.1165 9.19008C14.2896 9.02264 14.5244 8.92857 14.7692 8.92857ZM6.01846 20.8982C6.10906 21.5398 6.43688 22.1279 6.94125 22.5537C7.44562 22.9795 8.09238 23.2142 8.76185 23.2143H15.2382C15.9079 23.2146 16.5551 22.9802 17.0599 22.5543C17.5647 22.1285 17.8927 21.5401 17.9834 20.8982L20.1729 5.35714H3.82708L6.01846 20.8982Z"
                                        fill="#DB2929" />
                                </svg>
                            </button>
                        </div>
                        <!-- <pre>{{ filteredPages }}</pre> -->
                    </template>
                </Column>
            </DataTable>
            <div class="flex pt-10 gap-5">
                <div style="width:90%" class="flex gap-2">
                    <label style="width: 25%;" class=" mb-1 font-bold flex justify-start items-center ">{{
                        $t('sec.pages.pageName') }}
                    </label>
                    <MultiSelect v-model="selectedSuggestionPages" :options="filterSelectedData" filter
                        filterMatchMode="contains" :filterFields="['pageName']"
                        :placeholder="$t('sec.pages.selectPages')" multiple :maxSelectedLabels="3" display="chip"
                        class="w-full md:w-20rem border-solid border-1 " style="width: 70%; direction: rtl"
                        panelStyle="direction: rtl">
                        <template #option="slotProps">
                            <div class="grid grid-cols-2 gap-2 w-full items-center">
                                <div class="col-1">{{ slotProps.option.pageName }}</div>
                            </div>
                        </template>
                        <template #chip="slotProps">
                            <div class="p-chip">
                                {{ slotProps.value?.pageName }}
                            </div>
                        </template>
                    </MultiSelect>
                </div>
                <!-- <pre>{{ pagesStore.SecPages }}</pre> -->
                <div style="width:20%" class="flex justify-end">
                    <Button class="h-12 w-20 rounded-xl gap-2 text-xl font-bold" @click="addGroupPage">
                        <svg width="30" height="30" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path
                                d="M16 5.33301C16.3536 5.33301 16.6928 5.47348 16.9428 5.72353C17.1929 5.97358 17.3333 6.31272 17.3333 6.66634V14.6663H25.3333C25.687 14.6663 26.0261 14.8068 26.2762 15.0569C26.5262 15.3069 26.6667 15.6461 26.6667 15.9997C26.6667 16.3533 26.5262 16.6924 26.2762 16.9425C26.0261 17.1925 25.687 17.333 25.3333 17.333H17.3333V25.333C17.3333 25.6866 17.1929 26.0258 16.9428 26.2758C16.6928 26.5259 16.3536 26.6663 16 26.6663C15.6464 26.6663 15.3073 26.5259 15.0572 26.2758C14.8072 26.0258 14.6667 25.6866 14.6667 25.333V17.333H6.66668C6.31305 17.333 5.97392 17.1925 5.72387 16.9425C5.47382 16.6924 5.33334 16.3533 5.33334 15.9997C5.33334 15.6461 5.47382 15.3069 5.72387 15.0569C5.97392 14.8068 6.31305 14.6663 6.66668 14.6663H14.6667V6.66634C14.6667 6.31272 14.8072 5.97358 15.0572 5.72353C15.3073 5.47348 15.6464 5.33301 16 5.33301Z"
                                fill="white" />
                        </svg>
                    </Button>
                </div>
            </div>
        </div>
    </Dialog>
    <!-- delete dialog -->
    <DeleteDialog v-if="showdeleteDialog" v-model="showdeleteDialog" :itemType="$t('sec.pages.page')"
        :itemName="itemName" @confirm="confirmDeleterow">
    </DeleteDialog>
</template>


<script setup>
import { UsePagesStore } from "@/projects/security/stores/PagesStore";
import { UsePagesPermissionsStore } from "@/projects/security/stores/pagesPermissionsStore";
const pagesStore = UsePagesStore();
const PagesPermissionsStore = UsePagesPermissionsStore()

const itemName = ref()
const showdeleteDialog = ref(false)
const deleteData = ref()

const deleterow = (data) => {

    itemName.value = data.pageName
    showdeleteDialog.value = true
    deleteData.value = data
}
const multiSelectOptions = ref(pagesStore.SecPages)

const selectedSuggestionPages = ref([])
const props = defineProps({
    visible: Boolean,
    Selectedmodule: Object,
    Selectedgroup: Object,
    filteredPages: Array
});
const emit = defineEmits(["update:visible", "pagesUpdated"]);

// Create a computed property to manage visibility
const isVisible = computed({
    get: () => props.visible,
    set: (value) => emit("update:visible", value),
});


const filteredPages = ref(props.filteredPages || []);

watch(() => props.filteredPages, (newPages) => {
    filteredPages.value = newPages;
}, { deep: true });

const emitClose = () => {
    isVisible.value = false;
};
const assignedPageIds = []

const addGroupPage = async () => {
    selectedSuggestionPages.value.forEach(page => {
        assignedPageIds.push(page.id)
        filteredPages.value = [...filteredPages.value, page];
    });
    let grouppages = {
        assignedPageIds: assignedPageIds,
        deletedPageId: null,
        groupId: props.Selectedgroup.id,
        assignFlag: true
    }

    await PagesPermissionsStore.addGroupPage(grouppages);
    PagesPermissionsStore.getSecPagesByGroupId(grouppages.groupId);

    emit("pagesUpdated", filteredPages.value);

    selectedSuggestionPages.value = [];
    grouppages = {
        assignedPageIds: [],
        deletedPageId: null,
        groupId: null,
        assignFlag: null
    }

};
const confirmDeleterow = async () => {
    const grouppages = {
        assignedPageIds: null,
        deletedPageId: deleteData.value.pageId,
        groupId: deleteData.value.groupId,
        assignFlag: false
    }

    await PagesPermissionsStore.addGroupPage(grouppages);
    PagesPermissionsStore.getSecPagesByGroupId(grouppages.groupId);
    filteredPages.value = filteredPages.value.filter(x => x.pageId !== grouppages.deletedPageId)
    emit("pagesUpdated", filteredPages.value);
    showdeleteDialog.value = false
}

onMounted(() => {
    pagesStore.getPages();
})
const filterSelectedData = computed(() => {
    return pagesStore.SecPages.filter(
        (page) =>
            !filteredPages.value.some(
                (filteredPage) => filteredPage.pageId === page.id
            )
    );
})
</script>

<style scoped>
:deep([data-pc-section="headerrow"]) {
    display: none !important;
}

.input {
    background-color: #F2F2F2;
}

.cancel {
    background-color: #B8B8B8;
    border: white;
    color: black;
}

.cancel:hover {
    background-color: gray;
}

.text01 {
    color: black;
}

.text02 {
    color: #EEB715;
}

.button03 {
    border: 1px solid #DB2929;
}
</style>