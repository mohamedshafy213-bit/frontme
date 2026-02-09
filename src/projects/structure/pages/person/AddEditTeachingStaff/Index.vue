<template>
    <div class="flex flex-col w-full h-full p-2">
        <div
            class="card h-full w-full bg-surface-0 dark:bg-surface-900 shadow rounded-xl flex flex-col overflow-hidden">
            <!-- Header -->
            <div
                class="flex items-center justify-between p-3 border-b border-surface-200 dark:border-surface-700 shrink-0">
                <div class="flex items-center gap-3">
                    <Button variant="text" class="p-2!" @click="router.push('/structure/teaching-staff')"
                        v-tooltip.top="$t('structure.person.back')">
                        <ArrowRight v-if="locale === 'ar'" class="w-5 h-5" />
                        <ArrowLeft v-else class="w-5 h-5" />
                    </Button>
                    <h1 class="text-lg font-bold dark:text-white">
                        {{ isEditMode ? $t("structure.teachingStaff.editTeachingStaff") :
                            $t("structure.teachingStaff.addTeachingStaff") }}
                    </h1>
                </div>
                <div class="flex items-center gap-2">
                    <SecondaryButton v-if="!isEditMode" @click="saveAndAddNew">
                        <Plus class="w-4 h-4 me-1" />
                        {{ $t("structure.person.saveAndAddNew") }}
                    </SecondaryButton>
                    <Button @click="saveTeachingStaff">
                        <Save class="w-4 h-4 me-1" />
                        {{ $t("structure.teachingStaff.saveTeachingStaff") }}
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
                            <CommonDataTab ref="personalDataRef" :person="teachingStaffData" :isEdit="isEditMode"
                                :personType="PersonType.TeachingStaff" @errors="(count) => (tabErrors.personal = count)" />
                        </TabPanel>
                        <TabPanel value="additional" class="bg-transparent! p-0!">
                            <AdditionalDataTab ref="additionalDataRef" :person="teachingStaffData"
                                @errors="(count) => (tabErrors.additional = count)" />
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
import { usePersonStore } from "@/projects/structure/stores/personStore";
import { PersonType } from "@/projects/structure/enums";

const { locale } = useI18n();
const router = useRouter();
const route = useRoute();
const personStore = usePersonStore();
const toast = useToast();

const activeTab = ref("personal");
const teachingStaffData = ref({ personType: PersonType.TeachingStaff });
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

// Save teachingStaff
const saveTeachingStaff = async () => {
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
                detail: "تم تحديث بيانات عضو هيئة التدريس بنجاح",
                life: 3000,
            });
        } else {
            const response = await personStore.addPerson(formData);
            personId = response?.data?.id || response?.id;

            toast.add({
                severity: "success",
                summary: "تمت الإضافة",
                detail: "تم إضافة عضو هيئة التدريس بنجاح",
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

        router.push("/structure/teaching-staff");
    } catch (error) {
        toast.add({
            severity: "error",
            summary: "خطأ",
            detail: "حدث خطأ أثناء حفظ البيانات",
            life: 3000,
        });
    }
};

// Save and add new teachingStaff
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
            detail: "تم إضافة عضو هيئة التدريس بنجاح",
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
    teachingStaffData.value = { personType: PersonType.TeachingStaff };
};

// Load teachingStaff data in edit mode or pre-fill nationalId from query
onMounted(async () => {
    await personStore.getPeople();

    if (isEditMode.value) {
        const person = await personStore.getPersonById(parseInt(route.params.personId));
        if (person) {
            teachingStaffData.value = { ...person };
        } else {
            toast.add({
                severity: "error",
                summary: "خطأ",
                detail: "لم يتم العثور على عضو هيئة التدريس",
                life: 3000,
            });
            router.push("/structure/teaching-staff");
        }
    } else if (route.query.nationalId) {
        // Pre-fill nationalId from query parameter (from check dialog)
        teachingStaffData.value = {
            ...teachingStaffData.value,
            nationalId: route.query.nationalId,
        };
    }
});
</script>
