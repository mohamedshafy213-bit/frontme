<template>
    <div class="flex flex-col w-full h-full p-2">
        <div
            class="card h-full w-full bg-surface-0 dark:bg-surface-900 shadow rounded-xl flex flex-col overflow-hidden">
            <!-- Header -->
            <div
                class="flex items-center justify-between p-3 border-b border-surface-200 dark:border-surface-700 shrink-0">
                <div class="flex items-center gap-3">
                    <Button variant="text" class="p-2!" @click="router.push('/structure/students')"
                        v-tooltip.top="$t('structure.person.back')">
                        <ArrowRight v-if="locale === 'ar'" class="w-5 h-5" />
                        <ArrowLeft v-else class="w-5 h-5" />
                    </Button>
                    <h1 class="text-lg font-bold dark:text-white">
                        {{ isEditMode ? $t("structure.student.editStudent") : $t("structure.student.addStudent") }}
                    </h1>
                </div>
                <div class="flex items-center gap-2">
                    <SecondaryButton v-if="!isEditMode" @click="saveAndAddNew">
                        <Plus class="w-4 h-4 me-1" />
                        {{ $t("structure.person.saveAndAddNew") }}
                    </SecondaryButton>
                    <Button @click="saveStudent">
                        <Save class="w-4 h-4 me-1" />
                        {{ $t("structure.student.saveStudent") }}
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
                        <Tab value="academic" @click="activeTab = 'academic'">
                            <div class="flex items-center gap-2">
                                <GraduationCap class="w-4 h-4" />
                                <span>{{ $t("structure.person.academicData") }}</span>
                                <span v-if="tabErrors.academic > 0"
                                    class="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                                    {{ tabErrors.academic }}
                                </span>
                            </div>
                        </Tab>
                        <Tab value="guardian" @click="activeTab = 'guardian'">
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
                        <Tab value="enrollment" @click="activeTab = 'enrollment'">
                            <div class="flex items-center gap-2">
                                <Layers class="w-4 h-4" />
                                <span>{{ $t("structure.student.enrollmentData") }}</span>
                                <span v-if="tabErrors.enrollment > 0"
                                    class="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                                    {{ tabErrors.enrollment }}
                                </span>
                            </div>
                        </Tab>
                    </TabList>
                </div>

                <div class="bg-surface-50 dark:bg-surface-950 flex-1 overflow-y-auto p-4">
                    <TabPanels class="bg-transparent! p-0! h-full">
                        <TabPanel value="personal" class="bg-transparent! p-0!">
                            <CommonDataTab ref="personalDataRef" :person="studentData" :isEdit="isEditMode"
                                :personType="PersonType.Student" @errors="(count) => (tabErrors.personal = count)" />
                        </TabPanel>
                        <TabPanel value="academic" class="bg-transparent! p-0!">
                            <AcademicDataTab ref="academicDataRef" :student="studentData"
                                @errors="(count) => (tabErrors.academic = count)" />
                        </TabPanel>
                        <TabPanel value="guardian" class="bg-transparent! p-0!">
                            <GuardianDataTab ref="guardianDataRef" :student="studentData"
                                @errors="(count) => (tabErrors.guardian = count)" />
                        </TabPanel>
                        <TabPanel value="additional" class="bg-transparent! p-0!">
                            <AdditionalDataTab ref="additionalDataRef" :person="studentData"
                                @errors="(count) => (tabErrors.additional = count)" />
                        </TabPanel>
                        <TabPanel value="enrollment" class="bg-transparent! p-0!">
                            <EnrollmentDataTab ref="enrollmentDataRef" :student="studentData"
                                @errors="(count) => (tabErrors.enrollment = count)" />
                        </TabPanel>
                    </TabPanels>
                </div>
            </Tabs>
        </div>
    </div>
</template>

<script setup>
import CommonDataTab from "../components/shared/CommonDataTab.vue";
import AcademicDataTab from "../components/student/AcademicDataTab.vue";
import GuardianDataTab from "../components/student/GuardianDataTab.vue";
import AdditionalDataTab from "../components/shared/AdditionalDataTab.vue";
import EnrollmentDataTab from "../components/student/EnrollmentDataTab.vue";
import { usePersonStore } from "@/projects/structure/stores/personStore";
import { PersonType } from "@/projects/structure/enums";

const { locale } = useI18n();
const router = useRouter();
const route = useRoute();
const personStore = usePersonStore();
const toast = useToast();

const activeTab = ref("personal");
const studentData = ref({ personType: PersonType.Student });
const isEditMode = computed(() => !!route.params.personId);

const tabErrors = ref({
    personal: 0,
    academic: 0,
    guardian: 0,
    additional: 0,
    enrollment: 0,
});

const personalDataRef = ref(null);
const academicDataRef = ref(null);
const guardianDataRef = ref(null);
const additionalDataRef = ref(null);
const enrollmentDataRef = ref(null);

// Validate all tabs
const validateAllTabs = async () => {
    const personalErrors = await personalDataRef.value?.validate() || 0;
    const academicErrors = await academicDataRef.value?.validate() || 0;
    const guardianErrors = await guardianDataRef.value?.validate() || 0;
    const additionalErrors = await additionalDataRef.value?.validate() || 0;
    const enrollmentErrors = await enrollmentDataRef.value?.validate() || 0;

    tabErrors.value = {
        personal: personalErrors,
        academic: academicErrors,
        guardian: guardianErrors,
        additional: additionalErrors,
        enrollment: enrollmentErrors,
    };

    const totalErrors = personalErrors + academicErrors + guardianErrors + additionalErrors + enrollmentErrors;

    // Navigate to first tab with errors
    if (totalErrors > 0) {
        if (personalErrors > 0) activeTab.value = "personal";
        else if (academicErrors > 0) activeTab.value = "academic";
        else if (guardianErrors > 0) activeTab.value = "guardian";
        else if (additionalErrors > 0) activeTab.value = "additional";
        else if (enrollmentErrors > 0) activeTab.value = "enrollment";
    }

    return totalErrors === 0;
};

// Collect data from all tabs
const collectFormData = () => {
    return {
        ...personalDataRef.value?.getData(),
        ...academicDataRef.value?.getData(),
        ...guardianDataRef.value?.getData(),
        ...additionalDataRef.value?.getData(),
        ...enrollmentDataRef.value?.getData(),
    };
};

// Save student
const saveStudent = async () => {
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
    // Remove imageFile from payload sent to create/update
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
                detail: "تم تحديث بيانات الطالب بنجاح",
                life: 3000,
            });
        } else {
            const response = await personStore.addPerson(formData);
            // Assuming response contains the created object or ID. 
            // Based on store, it returns response.
            // If response.data is the object, it should have an id.
            personId = response?.data?.id || response?.id; 

            toast.add({
                severity: "success",
                summary: "تمت الإضافة",
                detail: "تم إضافة الطالب بنجاح",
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

        router.push("/structure/students");
    } catch (error) {
        toast.add({
            severity: "error",
            summary: "خطأ",
            detail: "حدث خطأ أثناء حفظ البيانات",
            life: 3000,
        });
    }
};

// Save and add new student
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
            detail: "تم إضافة الطالب بنجاح",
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
    academicDataRef.value?.reset();
    guardianDataRef.value?.reset();
    additionalDataRef.value?.reset();
    enrollmentDataRef.value?.reset();
    tabErrors.value = { personal: 0, academic: 0, guardian: 0, additional: 0, enrollment: 0 };
    studentData.value = { personType: PersonType.Student };
};

// Load student data in edit mode or pre-fill nationalId from query
onMounted(async () => {
    await personStore.getPeople();

    if (isEditMode.value) {
        const person = await personStore.getPersonById(parseInt(route.params.personId));
        if (person) {
            studentData.value = { ...person };
        } else {
            toast.add({
                severity: "error",
                summary: "خطأ",
                detail: "لم يتم العثور على الطالب",
                life: 3000,
            });
            router.push("/structure/students");
        }
    } else if (route.query.nationalId) {
        // Pre-fill nationalId from query parameter (from check dialog)
        studentData.value = {
            ...studentData.value,
            nationalId: route.query.nationalId,
        };
    }
});
</script>
