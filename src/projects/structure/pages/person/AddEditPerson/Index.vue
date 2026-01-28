<template>
    <div class="flex flex-col w-full h-full p-2">
        <div
            class="card h-full w-full bg-surface-0 dark:bg-surface-900 shadow rounded-xl flex flex-col overflow-hidden">
            <!-- Header -->
            <div
                class="flex items-center justify-between p-3 border-b border-surface-200 dark:border-surface-700 shrink-0">
                <div class="flex items-center gap-3">
                    <Button variant="text" class="p-2!" @click="router.push('/hierarchy/person')"
                        v-tooltip.top="$t('structure.person.back')">
                        <ArrowRight v-if="locale === 'ar'" class="w-5 h-5" />
                        <ArrowLeft v-else class="w-5 h-5" />
                    </Button>
                    <h1 class="text-lg font-bold dark:text-white">
                        {{ isEditMode ? $t("structure.person.editPerson") : $t("structure.person.addPerson") }}
                    </h1>
                </div>
                <div class="flex items-center gap-2">
                    <SecondaryButton v-if="!isEditMode" @click="saveAndAddNew">
                        <Plus class="w-4 h-4 me-1" />
                        {{ $t("structure.person.saveAndAddNew") }}
                    </SecondaryButton>
                    <Button @click="savePerson">
                        <Save class="w-4 h-4 me-1" />
                        {{ $t("structure.person.savePerson") }}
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
                        <Tab value="academic" @click="activeTab = 'academic'" v-if="isStudent">
                            <div class="flex items-center gap-2">
                                <GraduationCap class="w-4 h-4" />
                                <span>{{ $t("structure.person.academicData") }}</span>
                                <span v-if="tabErrors.academic > 0"
                                    class="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                                    {{ tabErrors.academic }}
                                </span>
                            </div>
                        </Tab>
                        <Tab value="guardian" @click="activeTab = 'guardian'" v-if="isStudent">
                            <div class="flex items-center gap-2">
                                <Users class="w-4 h-4" />
                                <span>{{ $t("structure.person.guardianData") }}</span>
                                <span v-if="tabErrors.guardian > 0"
                                    class="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                                    {{ tabErrors.guardian }}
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
                            <PersonalDataTab ref="personalDataRef" :student="personData" :isEdit="isEditMode"
                                @errors="(count) => (tabErrors.personal = count)"
                                @type-change="(type) => (personData.personType = type)" />
                        </TabPanel>
                        <TabPanel value="academic" v-if="isStudent" class="bg-transparent! p-0!">
                            <AcademicDataTab ref="academicDataRef" :student="personData"
                                @errors="(count) => (tabErrors.academic = count)" />
                        </TabPanel>
                        <TabPanel value="guardian" v-if="isStudent" class="bg-transparent! p-0!">
                            <GuardianDataTab ref="guardianDataRef" :student="personData"
                                @errors="(count) => (tabErrors.guardian = count)" />
                        </TabPanel>
                        <TabPanel value="additional" class="bg-transparent! p-0!">
                            <AdditionalDataTab ref="additionalDataRef" :student="personData"
                                @errors="(count) => (tabErrors.additional = count)" />
                        </TabPanel>
                    </TabPanels>
                </div>
            </Tabs>
        </div>
    </div>
</template>

<script setup>
import PersonalDataTab from "./components/PersonalDataTab.vue";
import AcademicDataTab from "./components/AcademicDataTab.vue";
import GuardianDataTab from "./components/GuardianDataTab.vue";
import AdditionalDataTab from "./components/AdditionalDataTab.vue";
import { usePersonStore } from "@/projects/structure/stores/personStore";
import { PersonType } from "@/projects/structure/enums";
const { locale } = useI18n();

const router = useRouter();
const route = useRoute();
const personStore = usePersonStore();
const toast = useToast();

const activeTab = ref("personal");
const personData = ref({});
const isEditMode = computed(() => !!route.params.personId);

// Check if the person is a student to show academic/guardian tabs
// In create mode, we need to know the type being created. 
// Maybe we can infer from a route query param or default to hiding them, or assume user selects type in PersonalDataTab.
// Actually, `PersonalDataTab` typically has the Type selection if it's new, or we show all tabs.
// Let's assume PersonalDataTab has a `personType` field.
const isStudent = computed(() => {
    // If we have data, check its type
    if (personData.value.personType === PersonType.Student) return true;
    // If not, maybe we can resort to checking the PersonalDataTab's current form value if consistent?
    // For now, let's keep it simple: if data says generic, show all? No, if Student, show.
    // If creating, we might want to watch the type change in PersonalDataTab.
    // However, simplest is to react to personData updates.
    return personData.value.personType === PersonType.Student;
});

// Watch for changes in child component data if we can
// Alternatively, we can pass personData as v-model or rely on it being an object reference that gets updated (which is risky if one-way flow).
// In the original, `:student="studentData"` was passed.
// `PersonalDataTab` likely binds to `student.personType`.

const tabErrors = ref({
    personal: 0,
    academic: 0,
    guardian: 0,
    additional: 0,
});

const personalDataRef = ref(null);
const academicDataRef = ref(null);
const guardianDataRef = ref(null);
const additionalDataRef = ref(null);

// Validate all tabs
const validateAllTabs = async () => {
    const personalErrors = await personalDataRef.value?.validate() || 0;
    const academicErrors = isStudent.value ? (await academicDataRef.value?.validate() || 0) : 0;
    const guardianErrors = isStudent.value ? (await guardianDataRef.value?.validate() || 0) : 0;
    const additionalErrors = await additionalDataRef.value?.validate() || 0;

    tabErrors.value = {
        personal: personalErrors,
        academic: academicErrors,
        guardian: guardianErrors,
        additional: additionalErrors,
    };

    const totalErrors = personalErrors + academicErrors + guardianErrors + additionalErrors;

    // Navigate to first tab with errors
    if (totalErrors > 0) {
        if (personalErrors > 0) activeTab.value = "personal";
        else if (academicErrors > 0 && isStudent.value) activeTab.value = "academic";
        else if (guardianErrors > 0 && isStudent.value) activeTab.value = "guardian";
        else if (additionalErrors > 0) activeTab.value = "additional";
    }

    return totalErrors === 0;
};

// Collect data from all tabs
const collectFormData = () => {
    return {
        ...personalDataRef.value?.getData(),
        ...(isStudent.value ? academicDataRef.value?.getData() : {}),
        ...(isStudent.value ? guardianDataRef.value?.getData() : {}),
        ...additionalDataRef.value?.getData(),
    };
};

// Save person
const savePerson = async () => {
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

    try {
        if (isEditMode.value) {
            await personStore.updatePerson({
                id: parseInt(route.params.personId),
                ...formData,
            });
            toast.add({
                severity: "success",
                summary: "تم التحديث",
                detail: "تم تحديث بيانات الشخص بنجاح",
                life: 3000,
            });
        } else {
            await personStore.addPerson(formData);
            toast.add({
                severity: "success",
                summary: "تمت الإضافة",
                detail: "تم إضافة الشخص بنجاح",
                life: 3000,
            });
        }
        router.push("/hierarchy/person");
    } catch (error) {
        toast.add({
            severity: "error",
            summary: "خطأ",
            detail: "حدث خطأ أثناء حفظ البيانات",
            life: 3000,
        });
    }
};

// Save and add new person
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

    try {
        await personStore.addPerson(formData);
        toast.add({
            severity: "success",
            summary: "تمت الإضافة",
            detail: "تم إضافة الشخص بنجاح",
            life: 3000,
        });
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
    academicDataRef.value?.reset();
    guardianDataRef.value?.reset();
    additionalDataRef.value?.reset();
    tabErrors.value = { personal: 0, academic: 0, guardian: 0, additional: 0 };
    personData.value = {}; // Reset data
};

// Load person data in edit mode
onMounted(async () => {
    await personStore.getPeople();

    if (isEditMode.value) {
        const person = await personStore.getPersonById(parseInt(route.params.personId));
        if (person) {
            personData.value = { ...person };
        } else {
            toast.add({
                severity: "error",
                summary: "خطأ",
                detail: "لم يتم العثور على الشخص",
                life: 3000,
            });
            router.push("/hierarchy");
        }
    } else if (route.query.type) {
        // Initialize with type from query param
        personData.value = { personType: parseInt(route.query.type) };
    }
});

// Update person data when PersonalDataTab updates it (if we implement a proper event there)
// But typically, we can react to changes in the subcomponent if we pass a reactive object.
// The subcomponents `getData()` approach means they might hold their own state. 
// If we want dynamic tabs, `PersonalDataTab` should emit changes to `personType`.

watch(() => personalDataRef.value?.getData()?.personType, (newType) => {
    if (newType) {
        personData.value.personType = newType;
    }
});
</script>
