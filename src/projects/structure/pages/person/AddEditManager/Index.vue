<template>
    <div class="flex flex-col w-full h-full p-2">
        <div
            class="card h-full w-full bg-surface-0 dark:bg-surface-900 shadow rounded-xl flex flex-col overflow-hidden">
            <!-- Header -->
            <div
                class="flex items-center justify-between p-3 border-b border-surface-200 dark:border-surface-700 shrink-0">
                <div class="flex items-center gap-3">
                    <Button variant="text" class="p-2!" @click="router.push('/structure/managers')"
                        v-tooltip.top="$t('structure.person.back')">
                        <ArrowRight v-if="locale === 'ar'" class="w-5 h-5" />
                        <ArrowLeft v-else class="w-5 h-5" />
                    </Button>
                    <h1 class="text-lg font-bold dark:text-white">
                        {{ isEditMode ? $t("structure.manager.editManager") : $t("structure.manager.addManager") }}
                    </h1>
                </div>
                <div class="flex items-center gap-2">
                    <SecondaryButton v-if="!isEditMode" @click="saveAndAddNew">
                        <Plus class="w-4 h-4 me-1" />
                        {{ $t("structure.person.saveAndAddNew") }}
                    </SecondaryButton>
                    <Button @click="saveManager">
                        <Save class="w-4 h-4 me-1" />
                        {{ $t("structure.manager.saveManager") }}
                    </Button>
                </div>
            </div>

            <!-- Tabs -->
            <Tabs :value="activeTab" class="flex flex-col flex-1 overflow-hidden" scrollable="false">
                <div class="px-4 pt-2 bg-surface-0 dark:bg-surface-900 shrink-0">
                    <TabList>
                        <Tab value="personal" @click="activeTab = 'personal'">
                            <div class="flex items-center gap-2">
                                <User class="w-4 h-4" />
                                <span>{{ $t("structure.person.personalData") }}</span>
                                <span v-if="tabErrors.personal > 0"
                                    class="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                                    {{ tabErrors.personal }}
                                </span>
                            </div>
                        </Tab>
                        <Tab v-if="isEditMode" value="jobHistory" @click="activeTab = 'jobHistory'">
                            <div class="flex items-center gap-2">
                                <Briefcase class="w-4 h-4" />
                                <span>{{ $t("structure.manager.jobHistory") }}</span>
                            </div>
                        </Tab>
                        <Tab value="additional" @click="activeTab = 'additional'">
                            <div class="flex items-center gap-2">
                                <FileText class="w-4 h-4" />
                                <span>{{ $t("structure.person.additionalData") }}</span>
                                <span v-if="tabErrors.additional > 0"
                                    class="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                                    {{ tabErrors.additional }}
                                </span>
                            </div>
                        </Tab>

                    </TabList>
                </div>

                <div class="bg-surface-50 dark:bg-surface-950 flex-1 overflow-y-auto p-4">
                    <TabPanels class="bg-transparent! p-0! h-full">
                        <TabPanel value="personal" class="bg-transparent! p-0!">
                            <CommonDataTab ref="personalDataRef" :person="managerData" :isEdit="isEditMode"
                                :personType="PersonType.Manager" @errors="(count) => (tabErrors.personal = count)" />
                        </TabPanel>
                        <TabPanel value="additional" class="bg-transparent! p-0!">
                            <AdditionalDataTab ref="additionalDataRef" :person="managerData"
                                @errors="(count) => (tabErrors.additional = count)" />
                        </TabPanel>
                        <TabPanel v-if="isEditMode" value="jobHistory" class="bg-transparent! p-0!">
                            <JobHistoryTab :personId="parseInt(route.params.personId)"
                                :personType="PersonType.Manager" />
                        </TabPanel>
                    </TabPanels>
                </div>
            </Tabs>
        </div>
    </div>
</template>

<script setup>
import CommonDataTab from "../components/shared/CommonDataTab.vue";
import AdditionalDataTab from "../components/shared/AdditionalDataTab.vue";
import JobHistoryTab from "../components/managers/JobHistoryTab.vue";
// Wait, "JobHistoryTab.vue" was in "./components/JobHistoryTab.vue" relative to "AddEditEmployee".
// If I create "AddEditManager/Index.vue", I should also check if "components" folder in "AddEditEmployee" needs to be copied.
// Yes, I need to copy "components" folder from "AddEditEmployee" to "AddEditManager".

import { usePersonStore } from "@/projects/structure/stores/personStore";
import { PersonType } from "@/projects/structure/enums";

const { locale } = useI18n();
const router = useRouter();
const route = useRoute();
const personStore = usePersonStore();
const toast = useToast();

const activeTab = ref("personal");
const managerData = ref({ personType: PersonType.Manager });
const isEditMode = computed(() => !!route.params.personId);

const tabErrors = ref({
    personal: 0,
    additional: 0,
});

const personalDataRef = ref(null);
const additionalDataRef = ref(null);

// Validate all tabs
const validateAllTabs = async () => {
    const personalErrors = await personalDataRef.value?.validate() || 0;
    const additionalErrors = await additionalDataRef.value?.validate() || 0;

    tabErrors.value = {
        personal: personalErrors,
        additional: additionalErrors,
    };

    const totalErrors = personalErrors + additionalErrors;

    // Navigate to first tab with errors
    if (totalErrors > 0) {
        if (personalErrors > 0) activeTab.value = "personal";
        else if (additionalErrors > 0) activeTab.value = "additional";
    }

    return totalErrors === 0;
};

// Collect data from all tabs
const collectFormData = () => {
    return {
        ...personalDataRef.value?.getData(),
        ...additionalDataRef.value?.getData(),
    };
};

// Save manager
const saveManager = async () => {
    const isValid = await validateAllTabs();
    if (!isValid) {
        toast.add({
            severity: "error",
            summary: "خطأ في البيانات",
            detail: "يرجى تصحيح الأخطاء في النموذج",
            life: 3000,
        });
        return;
    }

    const formData = collectFormData();
    const imageFile = formData.imageFile;
    delete formData.imageFile;

    try {
        let personId = null;
        if (isEditMode.value) {
            personId = parseInt(route.params.personId);
            await personStore.updatePerson({
                id: personId,
                ...formData,
            });
            toast.add({
                severity: "success",
                summary: "تم التحديث",
                detail: "تم تحديث بيانات المدير بنجاح",
                life: 3000,
            });
        } else {
            const response = await personStore.addPerson(formData);
            personId = response?.data?.id || response?.id;

            toast.add({
                severity: "success",
                summary: "تمت الإضافة",
                detail: "تم إضافة المدير بنجاح",
                life: 3000,
            });
        }

        // Upload image if exists
        if (imageFile && personId) {
            try {
                await personStore.uploadImage(personId, imageFile);
            } catch (imgError) {
                 toast.add({
                    severity: "warn",
                    summary: "تنبيه",
                    detail: "تم حفظ البيانات ولكن فشل رفع الصورة",
                    life: 5000,
                });
            }
        }

        router.push("/structure/managers");
    } catch (error) {
        toast.add({
            severity: "error",
            summary: "خطأ",
            detail: "حدث خطأ أثناء حفظ البيانات",
            life: 3000,
        });
    }
};

// Save and add new manager
const saveAndAddNew = async () => {
    const isValid = await validateAllTabs();
    if (!isValid) {
        toast.add({
            severity: "error",
            summary: "خطأ في البيانات",
            detail: "يرجى تصحيح الأخطاء في النموذج",
            life: 3000,
        });
        return;
    }

    const formData = collectFormData();
    const imageFile = formData.imageFile;
    delete formData.imageFile;

    try {
        const response = await personStore.addPerson(formData);
        const personId = response?.data?.id || response?.id;

        toast.add({
            severity: "success",
            summary: "تمت الإضافة",
            detail: "تم إضافة المدير بنجاح",
            life: 3000,
        });

        // Upload image if exists
        if (imageFile && personId) {
             try {
                await personStore.uploadImage(personId, imageFile);
            } catch (imgError) {
                 toast.add({
                    severity: "warn",
                    summary: "تنبيه",
                    detail: "تم حفظ البيانات ولكن فشل رفع الصورة",
                    life: 5000,
                });
            }
        }

        // Reset form
        resetForms();
        activeTab.value = "personal";
    } catch (error) {
        toast.add({
            severity: "error",
            summary: "خطأ",
            detail: "حدث خطأ أثناء حفظ البيانات",
            life: 3000,
        });
    }
};

// Reset all forms
const resetForms = () => {
    personalDataRef.value?.reset();
    additionalDataRef.value?.reset();
    tabErrors.value = { personal: 0, additional: 0 };
    managerData.value = { personType: PersonType.Manager };
};

// Load manager data in edit mode or pre-fill nationalId from query
onMounted(async () => {
    await personStore.getPeople();

    if (isEditMode.value) {
        const person = await personStore.getPersonById(parseInt(route.params.personId));
        if (person) {
            managerData.value = { ...person };
        } else {
            toast.add({
                severity: "error",
                summary: "خطأ",
                detail: "لم يتم العثور على المدير",
                life: 3000,
            });
            router.push("/structure/managers");
        }
    } else if (route.query.nationalId) {
        // Pre-fill nationalId from query parameter (from check dialog)
        managerData.value = {
            ...managerData.value,
            nationalId: route.query.nationalId,
        };
    }
});
</script>
