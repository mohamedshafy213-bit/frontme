<template>
    <div class="flex flex-col gap-4 p-4 w-full h-full">
        <!-- Header -->
        <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
                <Button variant="text" class="p-2!" @click="router.push('/sis/students')" v-tooltip.top="$t('back')">
                    <ArrowRight class="w-5 h-5" />
                </Button>
                <h1 class="text-2xl font-bold dark:text-white">
                    {{ isEditMode ? $t("sis.students.editStudent") : $t("sis.students.addStudent") }}
                </h1>
            </div>
            <div class="flex items-center gap-2">
                <SecondaryButton v-if="!isEditMode" @click="saveAndAddNew">
                    <Plus class="w-4 h-4 me-2" />
                    {{ $t("sis.students.saveAndAddNew") }}
                </SecondaryButton>
                <Button @click="saveStudent">
                    <Save class="w-4 h-4 me-2" />
                    {{ $t("sis.students.saveStudent") }}
                </Button>
            </div>
        </div>

        <!-- Tabs -->
        <Tabs :value="activeTab">
            <TabList>
                <Tab value="personal" @click="activeTab = 'personal'">
                    <div class="flex items-center gap-2">
                        <User class="w-4 h-4" />
                        <span>{{ $t("sis.students.personalData") }}</span>
                        <span v-if="tabErrors.personal > 0"
                            class="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                            {{ tabErrors.personal }}
                        </span>
                    </div>
                </Tab>
                <Tab value="academic" @click="activeTab = 'academic'">
                    <div class="flex items-center gap-2">
                        <GraduationCap class="w-4 h-4" />
                        <span>{{ $t("sis.students.academicData") }}</span>
                        <span v-if="tabErrors.academic > 0"
                            class="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                            {{ tabErrors.academic }}
                        </span>
                    </div>
                </Tab>
                <Tab value="guardian" @click="activeTab = 'guardian'">
                    <div class="flex items-center gap-2">
                        <Users class="w-4 h-4" />
                        <span>{{ $t("sis.students.guardianData") }}</span>
                        <span v-if="tabErrors.guardian > 0"
                            class="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                            {{ tabErrors.guardian }}
                        </span>
                    </div>
                </Tab>
                <Tab value="additional" @click="activeTab = 'additional'">
                    <div class="flex items-center gap-2">
                        <FileText class="w-4 h-4" />
                        <span>{{ $t("sis.students.additionalData") }}</span>
                        <span v-if="tabErrors.additional > 0"
                            class="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                            {{ tabErrors.additional }}
                        </span>
                    </div>
                </Tab>
            </TabList>
            <TabPanels class="mt-4">
                <TabPanel value="personal">
                    <PersonalDataTab ref="personalDataRef" :student="studentData"
                        @errors="(count) => (tabErrors.personal = count)" />
                </TabPanel>
                <TabPanel value="academic">
                    <AcademicDataTab ref="academicDataRef" :student="studentData"
                        @errors="(count) => (tabErrors.academic = count)" />
                </TabPanel>
                <TabPanel value="guardian">
                    <GuardianDataTab ref="guardianDataRef" :student="studentData"
                        @errors="(count) => (tabErrors.guardian = count)" />
                </TabPanel>
                <TabPanel value="additional">
                    <AdditionalDataTab ref="additionalDataRef" :student="studentData"
                        @errors="(count) => (tabErrors.additional = count)" />
                </TabPanel>
            </TabPanels>
        </Tabs>
    </div>
</template>

<script setup>
import PersonalDataTab from "./components/PersonalDataTab.vue";
import AcademicDataTab from "./components/AcademicDataTab.vue";
import GuardianDataTab from "./components/GuardianDataTab.vue";
import AdditionalDataTab from "./components/AdditionalDataTab.vue";
import { useStudentsStore } from "@/projects/sis/stores/studentsStore";

const router = useRouter();
const route = useRoute();
const studentsStore = useStudentsStore();
const toast = useToast();

const activeTab = ref("personal");
const studentData = ref({});
const isEditMode = computed(() => !!route.params.studentId);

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
    const academicErrors = await academicDataRef.value?.validate() || 0;
    const guardianErrors = await guardianDataRef.value?.validate() || 0;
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
        else if (academicErrors > 0) activeTab.value = "academic";
        else if (guardianErrors > 0) activeTab.value = "guardian";
        else if (additionalErrors > 0) activeTab.value = "additional";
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

    try {
        if (isEditMode.value) {
            await studentsStore.updateStudent({
                id: parseInt(route.params.studentId),
                ...formData,
            });
            toast.add({
                severity: "success",
                summary: "تم التحديث",
                detail: "تم تحديث بيانات الطالب بنجاح",
                life: 3000,
            });
        } else {
            await studentsStore.addStudent(formData);
            toast.add({
                severity: "success",
                summary: "تمت الإضافة",
                detail: "تم إضافة الطالب بنجاح",
                life: 3000,
            });
        }
        router.push("/sis/students");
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

    try {
        await studentsStore.addStudent(formData);
        toast.add({
            severity: "success",
            summary: "تمت الإضافة",
            detail: "تم إضافة الطالب بنجاح",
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
};

// Load student data in edit mode
onMounted(async () => {
    await studentsStore.getStudents();

    if (isEditMode.value) {
        const student = await studentsStore.getStudentById(parseInt(route.params.studentId));
        if (student) {
            studentData.value = student;
        } else {
            toast.add({
                severity: "error",
                summary: "خطأ",
                detail: "لم يتم العثور على الطالب",
                life: 3000,
            });
            router.push("/sis/students");
        }
    }
});
</script>
