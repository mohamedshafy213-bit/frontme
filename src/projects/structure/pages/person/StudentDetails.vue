<template>
    <div class="flex flex-col w-full h-full p-2">
        <div class="layout-content-container flex flex-col max-w-[1400px] flex-1 w-full mx-auto">
            <!-- Breadcrumbs -->
            <div class="flex flex-wrap gap-2 px-4 py-2 mb-2">
                <router-link to="/structure"
                    class="text-surface-500 hover:text-primary-500 text-sm font-medium leading-normal transition-colors">
                    {{ $t('home') }}
                </router-link>
                <span class="text-surface-500 text-sm font-medium leading-normal">/</span>
                <router-link to="/structure/students"
                    class="text-surface-500 hover:text-primary-500 text-sm font-medium leading-normal transition-colors">
                    {{ $t('structure.student.title') }}
                </router-link>
                <span class="text-surface-500 text-sm font-medium leading-normal">/</span>
                <span class="text-surface-900 dark:text-surface-100 text-sm font-medium leading-normal">
                    {{ pageTitle }}
                </span>
            </div>

            <!-- Loading State -->
            <div v-if="loading" class="flex items-center justify-center h-64">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
            </div>

            <template v-else>
                <!-- Profile Header -->
                <div class="px-4 mb-6">
                     <template v-if="!editingSections.header">
                        <PersonProfileHeader :person="studentData" :status="studentStatus" :statusLabel="studentStatusLabel"
                            :contactLabel="$t('structure.student.emailStudent')" :showEditButton="canEdit"
                            @edit="startEdit('header')" @contact="contactStudent" />
                     </template>
                     <template v-else>
                        <ProfileHeaderForm ref="headerRef" :person="studentData" />
                         <!-- Header Actions if editing inline -->
                        <div v-if="!isAddMode" class="flex justify-end gap-3 mt-4">
                            <Button variant="text" @click="cancelEdit('header')">{{ $t('cancel') }}</Button>
                            <Button @click="saveSection('header')">{{ $t('save') }}</Button>
                        </div>
                     </template>
                </div>

                <!-- Tabs -->
                <div class="mb-6 px-4">
                    <div
                        class="flex border-b border-surface-200 dark:border-surface-700 gap-8 overflow-x-auto bg-surface-0 dark:bg-surface-900 rounded-t-xl px-4">
                        <a v-for="tab in currentTabs" :key="tab.id" @click="activeTab = tab.id" :class="[
                            'flex items-center gap-2 pb-3 pt-3 px-3 cursor-pointer transition-colors',
                            activeTab === tab.id
                                ? 'border-b-[3px] border-primary-500 text-surface-900 dark:text-surface-100'
                                : 'border-b-[3px] border-transparent text-surface-500 hover:text-surface-700 dark:hover:text-surface-300'
                        ]">
                            <component :is="tab.icon" class="w-5 h-5"
                                :class="activeTab === tab.id ? 'text-primary-500' : ''" />
                            <span class="text-sm font-medium leading-normal">{{ tab.label }}</span>
                        </a>
                    </div>
                </div>

                <!-- Tab Content Container -->
                <div class="px-4 pb-10">
                    <!-- OVERVIEW TAB -->
                    <div v-if="activeTab === 'overview'" class="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        <!-- Personal Details -->
                        <div class="col-span-1">
                            <template v-if="!editingSections.personal">
                                <InfoCard :title="$t('structure.person.personalData')" :icon="User" :showEdit="canEdit"
                                    @edit="startEdit('personal')">
                                    <InfoItem :label="$t('sis.students.birthDate')"
                                        :value="formatDate(studentData.birthdate)" />
                                    <InfoItem :label="$t('sis.students.gender')" :value="studentData.genderName" />
                                    <InfoItem :label="$t('structure.person.militaryRank')"
                                        :value="studentData.militaryRankName" />
                                    <InfoItem :label="$t('structure.person.nationalId')" :value="studentData.nationalId"
                                        :isMasked="true" />
                                </InfoCard>
                            </template>
                            <template v-else>
                                <FormCard :title="$t('structure.person.personalData')" :icon="User">
                                    <PersonalDetailsForm ref="personalDataRef" :person="studentData" :isEdit="isEditMode" />
                                    <div v-if="!isAddMode" class="flex justify-end gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                                        <Button variant="text" size="small" @click="cancelEdit('personal')">{{ $t('cancel') }}</Button>
                                        <Button size="small" @click="saveSection('personal')">{{ $t('save') }}</Button>
                                    </div>
                                </FormCard>
                            </template>
                        </div>

                        <!-- Contact Details -->
                        <div class="col-span-1">
                            <template v-if="!editingSections.contact">
                                <InfoCard :title="$t('structure.student.contactDetails')" :icon="Phone" :showEdit="canEdit"
                                    @edit="startEdit('contact')">
                                    <InfoItem :label="$t('sis.students.email')" :value="studentData.email"
                                        :href="`mailto:${studentData.email}`" :valueIcon="Mail" />
                                    <InfoItem :label="$t('sis.students.phone')" :value="studentData.mobile"
                                        :href="`tel:${studentData.mobile}`" />
                                    <InfoItem :label="$t('sis.students.address')" :value="studentData.address" />
                                </InfoCard>
                            </template>
                            <template v-else>
                                <FormCard :title="$t('structure.student.contactDetails')" :icon="Phone">
                                    <ContactDetailsForm ref="contactDataRef" :person="studentData" />
                                    <div v-if="!isAddMode" class="flex justify-end gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                                        <Button variant="text" size="small" @click="cancelEdit('contact')">{{ $t('cancel') }}</Button>
                                        <Button size="small" @click="saveSection('contact')">{{ $t('save') }}</Button>
                                    </div>
                                </FormCard>
                            </template>
                        </div>
                        

                    </div>

                    <!-- ENROLLMENT TAB -->
                    <div v-else-if="activeTab === 'enrollment'" class="bg-surface-0 dark:bg-surface-900 rounded-xl p-6">
                        <EnrollmentDataTab :student="studentData" :isViewMode="!editingSections.enrollment" />
                         <div v-if="canEdit" class="flex justify-end mt-4">
                              <Button v-if="!editingSections.enrollment" @click="startEdit('enrollment')">{{ $t('edit') }}</Button>
                              <div v-else class="flex gap-2">
                                  <Button variant="text" @click="cancelEdit('enrollment')">{{ $t('cancel') }}</Button>
                                  <Button @click="saveSection('enrollment')">{{ $t('save') }}</Button>
                              </div>
                         </div>
                    </div>



                    <!-- Add Mode Global Actions -->
                    <div v-if="isAddMode" class="flex justify-end gap-3 mt-8 pt-6 border-t border-surface-200 dark:border-surface-700 col-span-full">
                        <Button variant="text" @click="router.push('/structure/students')">{{ $t('cancel') }}</Button>
                        <SecondaryButton @click="saveAndAddNew">
                            <Plus class="w-4 h-4 me-1" />
                            {{ $t("structure.person.saveAndAddNew") }}
                        </SecondaryButton>
                        <Button @click="saveAll">
                            <Save class="w-4 h-4 me-1" />
                            {{ $t("structure.student.addStudent") }}
                        </Button>
                    </div>
                </div>
            </template>
        </div>
    </div>
</template>

<script setup>
import PersonProfileHeader from "./components/shared/PersonProfileHeader.vue";
import InfoCard from "./components/shared/InfoCard.vue";
import InfoItem from "./components/shared/InfoItem.vue";
import FormCard from "./components/shared/FormCard.vue";

// Granular Forms
import ProfileHeaderForm from "./components/shared/forms/ProfileHeaderForm.vue";
import PersonalDetailsForm from "./components/shared/forms/PersonalDetailsForm.vue";
import ContactDetailsForm from "./components/shared/forms/ContactDetailsForm.vue";



import EnrollmentDataTab from "./components/student/EnrollmentDataTab.vue";

import { usePersonStore } from "@/projects/structure/stores/personStore";
import { PersonType } from "@/projects/structure/enums";
import { formatDate } from '@/utilities/functions';

const router = useRouter();
const route = useRoute();
const { t } = useI18n();
const personStore = usePersonStore();
const toast = useToast();

const User = resolveComponent('User');
const Phone = resolveComponent('Phone');
const Mail = resolveComponent('Mail');


const Layers = resolveComponent('Layers');


// State
const loading = ref(true);
const studentData = ref({ personType: PersonType.Student });
const activeTab = ref('overview'); 
const isAddMode = computed(() => route.meta.mode === 'add');
const isEditMode = computed(() => !!route.params.personId); 
const canEdit = computed(() => !isAddMode.value);

const editingSections = ref({
    header: false,
    personal: false,
    contact: false,


    enrollment: false
});

// Form Refs
const headerRef = ref(null);
const personalDataRef = ref(null);
const contactDataRef = ref(null);


const enrollmentDataRef = ref(null);

const tabErrors = ref({
    personal: 0,


    enrollment: 0,
});

// Tab Definitions
const viewTabs = computed(() => [
    { id: 'overview', label: t('structure.student.overview'), icon: User },
    { id: 'enrollment', label: t('structure.student.enrollments'), icon: Layers },

]);

const currentTabs = viewTabs; 

const pageTitle = computed(() => {
    if (isAddMode.value) return t('structure.student.addStudent');
    return t('structure.person.view');
});

// Status Helpers
const studentStatus = computed(() => {
    if (!studentData.value || !studentData.value.academicStatusId) return 'active';
    const statusMap = { 1: 'enrolled', 2: 'suspended', 3: 'graduated', 4: 'inactive' };
    return statusMap[studentData.value.academicStatusId] || 'enrolled';
});

const studentStatusLabel = computed(() => {
    const labels = {
        enrolled: t('structure.student.statusEnrolled'),
        suspended: t('structure.student.statusSuspended'),
        graduated: t('structure.student.statusGraduated'),
        inactive: t('structure.student.statusWithdrawn'),
    };
    return labels[studentStatus.value] || t('structure.student.statusEnrolled');
});

// Methods
const init = async () => {
    loading.value = true;
    const mode = route.meta.mode;

    // Reset Editing State
    if (mode === 'add') {
        editingSections.value = { header: true, personal: true, contact: true, enrollment: true };
        activeTab.value = 'overview';
    } else {
        editingSections.value = { header: false, personal: false, contact: false, enrollment: false };
        activeTab.value = 'overview';
    }

    if (route.params.personId) {
        await fetchStudent(route.params.personId);
    } else if (route.query.nationalId) {
        studentData.value.nationalId = route.query.nationalId;
    }
    
    if (personStore.genders.length === 0) {
        await personStore.getPeople();
    }
    
     if (studentData.value.gender && !studentData.value.genderName) {
         const g = personStore.genders.find(x => x.id === studentData.value.gender);
         if (g) studentData.value.genderName = g.name;
    }

    loading.value = false;
};

const fetchStudent = async (id) => {
    try {
        const data = await personStore.getPersonById(parseInt(id));
        if (data) {
            studentData.value = { ...data, personType: PersonType.Student };
        } else {
            toast.add({ severity: 'error', summary: 'Error', detail: 'Student not found' });
            router.push('/structure/students');
        }
    } catch (e) {
        console.error(e);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load student' });
    }
};

const startEdit = (section) => {
    editingSections.value[section] = true;
};

const cancelEdit = (section) => {
    if (isAddMode.value) return; 
    editingSections.value[section] = false;
    fetchStudent(studentData.value.id);
};

const contactStudent = () => {
     if (studentData.value?.email) {
        window.location.href = `mailto:${studentData.value.email}`;
    }
};

// Section Saving
const getRef = (section) => {
    switch (section) {
        case 'header': return headerRef.value;
        case 'personal': return personalDataRef.value;
        case 'contact': return contactDataRef.value;


        case 'enrollment': return enrollmentDataRef.value;
    }
    return null;
}

const saveSection = async (section) => {
    const refComp = getRef(section);
    if (!refComp) return;

    if (await refComp.validate() > 0) return;
    
    const sectionData = refComp.getData();
    
    const payload = {
        ...studentData.value,
        ...sectionData,
        id: studentData.value.id
    };

    try {
        await personStore.updatePerson(payload);
        toast.add({ severity: "success", summary: "Success", detail: "Updated successfully", life: 3000 });
        studentData.value = payload; 
        editingSections.value[section] = false;
        await fetchStudent(payload.id);
        
    } catch (error) {
        toast.add({ severity: "error", summary: "Error", detail: "Failed to update", life: 3000 });
    }
};

const saveAll = async () => {
    let hasError = false;
    const refs = ['header', 'personal', 'contact', 'enrollment'];
    
    for (const section of refs) {
        const refComp = getRef(section);
        if (refComp && await refComp.validate() > 0) {
            hasError = true;
        }
    }

    if (hasError) {
        toast.add({ severity: "error", summary: "Error", detail: "Please check form errors", life: 3000 });
        return;
    }

    let fullData = { ...studentData.value };
     for (const section of refs) {
        const refComp = getRef(section);
        if (refComp) {
            fullData = { ...fullData, ...refComp.getData() };
        }
    }

    try {
        const response = await personStore.addPerson(fullData);
        const newId = response.data?.singleObject?.id;
        
        if (newId) {
            toast.add({ severity: "success", summary: "Success", detail: "Student added", life: 3000 });
            router.push(`/structure/students/view/${newId}`);
        } else {
             // Fallback or error if ID not found
             throw new Error("ID not returned");
        }
    } catch (error) {
        toast.add({ severity: "error", summary: "Error", detail: "Failed to save data", life: 3000 });
    }
};

const saveAndAddNew = async () => {
    let hasError = false;
    const refs = ['header', 'personal', 'contact', 'enrollment'];
    
    for (const section of refs) {
        const refComp = getRef(section);
        if (refComp && await refComp.validate() > 0) {
            hasError = true;
        }
    }

    if (hasError) return;
    
     let fullData = { ...studentData.value };
     for (const section of refs) {
        const refComp = getRef(section);
        if (refComp) {
            fullData = { ...fullData, ...refComp.getData() };
        }
    }

    try {
        await personStore.addPerson(fullData);
         toast.add({ severity: "success", summary: "Success", detail: "Student added", life: 3000 });
         
         studentData.value = { personType: PersonType.Student };
         refs.forEach(s => getRef(s)?.reset());
         activeTab.value = 'overview';

    } catch (error) {
         toast.add({ severity: "error", summary: "Error", detail: "Failed to save data", life: 3000 });
    }
}

watch(() => route.params.personId, () => {
    init();
});

watch(() => route.meta.mode, () => {
    init();
});


onMounted(() => {
    init();
});

</script>
