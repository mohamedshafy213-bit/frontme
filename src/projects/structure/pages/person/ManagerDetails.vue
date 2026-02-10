<template>
    <div class="flex flex-col w-full h-full p-4 bg-surface-50/50 dark:bg-surface-950/50">
        <div class="layout-content-container flex flex-col max-w-[1400px] flex-1 w-full mx-auto gap-6">

            <!-- Profile Header -->
            <div class="relative z-10">
                <template v-if="!editingSections.header">
                    <PersonProfileHeader :person="managerData" :status="'active'"
                        :statusLabel="$t('structure.status.active')"
                        :contactLabel="$t('structure.student.emailStudent')" :showEditButton="canEdit"
                        @edit="startEdit('header')" @contact="contactManager" />
                </template>
                <template v-else>
                    <ProfileHeaderForm ref="headerRef" :person="managerData" :showActions="!isAddMode"
                        @save="saveSection('header')" @cancel="cancelEdit('header')" />
                </template>
            </div>

            <!-- Tabs -->
            <div
                class="sticky top-0 z-20 bg-surface-50/95 dark:bg-surface-950/95 backdrop-blur-sm -mx-4 px-4 py-2 border-b border-surface-200/50 dark:border-surface-800/50 mb-2">
                <div class="flex gap-2 overflow-x-auto no-scrollbar max-w-[1400px] mx-auto">
                    <a v-for="tab in currentTabs.filter(t => t.visible !== false)" :key="tab.id"
                        @click="activeTab = tab.id" :class="[
                            'flex items-center gap-2 px-4 py-2 rounded-full cursor-pointer transition-all duration-300 font-medium text-sm select-none border',
                            activeTab === tab.id
                                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20 border-primary-600 transform scale-100'
                                : 'bg-surface-0 dark:bg-surface-900 text-surface-600 dark:text-surface-400 border-surface-200 dark:border-surface-700 hover:bg-surface-100 dark:hover:bg-surface-800 hover:text-surface-900 dark:hover:text-surface-200'
                        ]">
                        <component :is="tab.icon" class="w-4 h-4" />
                        <span>{{ tab.label }}</span>
                    </a>
                </div>
            </div>

            <!-- Tab Content Container -->
            <div class="px-4 pb-10">
                <Transition name="fade-slide" mode="out-in">
                    <!-- OVERVIEW TAB -->
                    <div v-if="activeTab === 'overview'" key="overview" class="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        <!-- Personal Details -->
                        <div class="col-span-1">
                            <template v-if="!editingSections.personal">
                                <InfoCard :title="$t('structure.person.personalData')" :icon="User" :showEdit="canEdit"
                                    :loading="loading" @edit="startEdit('personal')">
                                    <InfoItem :label="$t('sis.students.birthDate')"
                                        :value="formatDate(managerData.birthdate)" />
                                    <InfoItem :label="$t('sis.students.gender')"
                                        :value="managerData.gender == 1 ? $t('structure.genderOptions.male') : $t('structure.genderOptions.female')" />

                                    <InfoItem :label="$t('structure.person.nationalId')" :value="managerData.nationalId"
                                        :isMasked="false" />
                                    <InfoItem :label="$t('structure.person.bloodType')"
                                        :value="locale === 'ar' ? managerData.bloodTypeNameAr : managerData.bloodTypeNameEn" />

                                </InfoCard>
                            </template>
                            <template v-else>
                                <FormCard :title="$t('structure.person.personalData')" :icon="User" :loading="loading">
                                    <PersonalDetailsForm ref="personalDataRef" :person="managerData"
                                        :isEdit="isEditMode" />
                                    <div v-if="!isAddMode"
                                        class="flex justify-end gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                                        <Button variant="text" size="small" @click="cancelEdit('personal')">{{
                                            $t('cancel') }}</Button>
                                        <Button size="small" @click="saveSection('personal')">{{ $t('save') }}</Button>
                                    </div>
                                </FormCard>
                            </template>
                        </div>

                        <!-- Contact Details -->
                        <div class="col-span-1">
                            <template v-if="!editingSections.contact">
                                <InfoCard :title="$t('structure.student.contactDetails')" :icon="Phone"
                                    :loading="loading" :showEdit="canEdit" @edit="startEdit('contact')">
                                    <InfoItem :label="$t('sis.students.email')" :value="managerData.email"
                                        :href="`mailto:${managerData.email}`" :valueIcon="Mail" />
                                    <InfoItem :label="$t('sis.students.phone')" :value="managerData.mobile"
                                        :href="`tel:${managerData.mobile}`" />
                                    <InfoItem :label="$t('sis.students.address')" :value="managerData.address" />
                                </InfoCard>
                            </template>
                            <template v-else>
                                <FormCard :title="$t('structure.student.contactDetails')" :icon="Phone"
                                    :loading="loading">
                                    <ContactDetailsForm ref="contactDataRef" :person="managerData" />
                                    <div v-if="!isAddMode"
                                        class="flex justify-end gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                                        <Button variant="text" size="small" @click="cancelEdit('contact')">{{
                                            $t('cancel') }}</Button>
                                        <Button size="small" @click="saveSection('contact')">{{ $t('save') }}</Button>
                                    </div>
                                </FormCard>
                            </template>
                        </div>

                        <!-- Additional Data -->
                        <div class="col-span-1">
                            <template v-if="!editingSections.additional">
                                <InfoCard :title="$t('structure.person.additionalData')" :icon="FileText"
                                    :loading="loading" :showEdit="canEdit" @edit="startEdit('additional')">
                                    <InfoItem :label="$t('structure.person.nationality')"
                                        :value="locale === 'ar' ? managerData.nationalityNameAr : managerData.nationalityNameEn" />
                                    <InfoItem :label="$t('structure.person.religion')"
                                        :value="locale === 'ar' ? managerData.religionNameAr : managerData.religionNameEn" />

                                    <InfoItem :label="$t('structure.person.governate')"
                                        :value="locale === 'ar' ? managerData.governateNameAr : managerData.governateNameEn" />
                                    <InfoItem :label="$t('structure.district.district')"
                                        :value="locale === 'ar' ? managerData.districtNameAr : managerData.districtNameEn" />
                                    <InfoItem :label="$t('structure.batch.batch')"
                                        :value="locale === 'ar' ? managerData.batchNameAr : managerData.batchNameEn" />
                                </InfoCard>
                            </template>
                            <template v-else>
                                <FormCard :title="$t('structure.person.additionalData')" :icon="FileText"
                                    :loading="loading">
                                    <ExtraDetailsForm ref="additionalDataRef" v-model:person="managerData" />
                                    <div v-if="!isAddMode"
                                        class="flex justify-end gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                                        <Button variant="text" size="small" @click="cancelEdit('additional')">{{
                                            $t('cancel') }}</Button>
                                        <Button size="small" @click="saveSection('additional')">{{
                                            $t('save') }}</Button>
                                    </div>
                                </FormCard>
                            </template>
                        </div>
                    </div>

                    <!-- MILITARY TAB -->
                    <div v-else-if="activeTab === 'military'" key="military" class="grid grid-cols-1">
                        <div class="col-span-1">
                            <template v-if="!editingSections.military">
                                <InfoCard :title="$t('structure.person.militaryData')" :icon="FileText"
                                    :loading="loading" :showEdit="canEdit" @edit="startEdit('military')">
                                    <template v-if="managerData.isMilitary">
                                        <InfoItem :label="$t('structure.person.militaryNumber')"
                                            :value="managerData.militaryNumber" />
                                        <InfoItem :label="$t('structure.person.militaryRank')"
                                            :value="locale === 'ar' ? managerData.militaryRankNameAr : managerData.militaryRankNameEn" />
                                        <InfoItem :label="$t('structure.weapon.weapon')"
                                            :value="locale === 'ar' ? managerData.weaponNameAr : managerData.weaponNameEn" />
                                    </template>
                                    <div v-else class="text-surface-500 text-sm italic p-2">
                                        {{ $t('structure.person.noMilitaryData') }}
                                    </div>
                                </InfoCard>
                            </template>
                            <template v-else>
                                <FormCard :title="$t('structure.person.militaryData')" :icon="FileText"
                                    :loading="loading">
                                    <MilitaryDetailsForm ref="militaryDataRef" :modelValue="managerData"
                                        @update:modelValue="val => Object.assign(managerData, val)" />
                                    <div v-if="!isAddMode"
                                        class="flex justify-end gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                                        <Button variant="text" size="small" @click="cancelEdit('military')">{{
                                            $t('cancel') }}</Button>
                                        <Button size="small" @click="saveSection('military')">{{ $t('save') }}</Button>
                                    </div>
                                </FormCard>
                            </template>
                        </div>
                    </div>

                    <!-- QUALIFICATION TAB -->
                    <div v-else-if="activeTab === 'qualification'" key="qualification" class="animate-fade-in">
                        <template v-if="!editingSections.qualification">
                            <InfoCard :title="$t('structure.person.qualifications')" :icon="GraduationCap"
                                :showEdit="canEdit" :loading="loading" @edit="startEdit('qualification')">
                                <QualificationDataTab :person-id="managerData.id" :person-type="1" :read-only="true" />
                            </InfoCard>
                        </template>
                        <template v-else>
                            <FormCard :title="$t('structure.person.qualifications')" :icon="GraduationCap"
                                :loading="loading">
                                <QualificationDataTab ref="qualificationDataRef" :person-id="managerData.id"
                                    :person-type="1" :read-only="false" />
                                <div v-if="!isAddMode"
                                    class="flex justify-end gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                                    <Button variant="text" size="small" @click="cancelEdit('qualification')">{{
                                        $t('cancel') }}</Button>
                                </div>
                            </FormCard>
                        </template>
                    </div>

                    <!-- JOB HISTORY TAB -->
                    <div v-else-if="activeTab === 'jobHistory'" key="jobHistory"
                        class="bg-surface-0 dark:bg-surface-900 rounded-xl p-6">
                        <JobHistoryTab :personId="managerData.id" :personType="PersonType.Manager" />
                    </div>

                    <!-- attachments -->
                    <div v-else-if="activeTab === 'attachments'" key="attachments">
                        <EnrollmentAttachmentCard :student="managerData" :read-only="!canEdit" />
                    </div>
                </Transition>

                <!-- Add Mode Global Actions -->
                <div v-if="isAddMode"
                    class="flex justify-end gap-3 mt-8 pt-6 border-t border-surface-200 dark:border-surface-700 col-span-full">
                    <Button variant="text" @click="router.push('/structure/managers')">{{ $t('cancel') }}</Button>
                    <SecondaryButton @click="saveAndAddNew">
                        <Plus class="w-4 h-4 me-1" />
                        {{ $t("structure.person.saveAndAddNew") }}
                    </SecondaryButton>
                    <Button @click="saveAll">
                        <Save class="w-4 h-4 me-1" />
                        {{ $t("structure.manager.addManager") }}
                    </Button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import PersonProfileHeader from "./components/shared/PersonProfileHeader.vue";
import InfoCard from "./components/shared/InfoCard.vue";
import InfoItem from "./components/shared/InfoItem.vue";
import FormCard from "./components/shared/FormCard.vue";
import EnrollmentAttachmentCard from "./components/student/EnrollmentAttachmentCard.vue";

// Granular Forms
import ProfileHeaderForm from "./components/shared/forms/ProfileHeaderForm.vue";
import PersonalDetailsForm from "./components/shared/forms/PersonalDetailsForm.vue";
import ContactDetailsForm from "./components/shared/forms/ContactDetailsForm.vue";
import ExtraDetailsForm from "./components/shared/forms/ExtraDetailsForm.vue";
import MilitaryDetailsForm from "./components/shared/forms/MilitaryDetailsForm.vue";

import JobHistoryTab from "./components/managers/JobHistoryTab.vue";
import QualificationDataTab from "@/projects/structure/pages/person/components/shared/QualificationDataTab.vue";
import AttachmentTab from "@/projects/structure/pages/person/components/shared/AttachmentTab.vue";

import { usePersonStore } from "@/projects/structure/stores/personStore";
import { PersonType } from "@/projects/structure/enums";
import { formatDate } from '@/utilities/functions';

const router = useRouter();
const route = useRoute();
const { t, locale } = useI18n();
const personStore = usePersonStore();
const toast = useToast();

const User = resolveComponent('User');
const Phone = resolveComponent('Phone');
const Mail = resolveComponent('Mail');
const FileText = resolveComponent('FileText');
const GraduationCap = resolveComponent('GraduationCap');
const Briefcase = resolveComponent('Briefcase');
const Paperclip = resolveComponent('Paperclip');


// State
const loading = ref(true);
const managerData = ref({ personType: PersonType.Manager });
const activeTab = ref('overview');
const isAddMode = computed(() => route.meta.mode === 'add');
const isEditMode = computed(() => !!route.params.personId);
const canEdit = computed(() => !isAddMode.value);

const editingSections = ref({
    header: false,
    personal: false,
    contact: false,
    additional: false,
    military: false,
    qualification: false,
});

// Form Refs
const headerRef = ref(null);
const personalDataRef = ref(null);
const contactDataRef = ref(null);
const additionalDataRef = ref(null);
const militaryDataRef = ref(null);
const qualificationDataRef = ref(null);

// Tab Definitions
const viewTabs = computed(() => {
    const tabs = [
        { id: 'overview', label: t('structure.student.mainData'), icon: User },
        { id: 'military', label: t('structure.person.militaryData'), icon: FileText, visible: managerData.value.isMilitary },
        { id: 'qualification', label: t('structure.person.qualifications'), icon: GraduationCap },
    ];
    if (!isAddMode.value) {
        tabs.push({ id: 'jobHistory', label: t('structure.manager.jobHistory'), icon: Briefcase });
        tabs.push({ id: 'attachments', label: t('structure.person.attachments'), icon: Paperclip });
    }
    return tabs;
});

const currentTabs = viewTabs;

// Methods
const init = async () => {
    loading.value = true;
    const mode = route.meta.mode;

    // Reset Editing State
    if (mode === 'add') {
        editingSections.value = { header: true, personal: true, contact: true, additional: true, military: true };
        activeTab.value = 'overview';
    } else {
        editingSections.value = { header: false, personal: false, contact: false, additional: false, military: false };
        activeTab.value = 'overview';
    }

    if (route.params.personId) {
        await fetchManager(route.params.personId);
    } else if (route.query.nationalId) {
        managerData.value.nationalId = route.query.nationalId;
    }

    if (personStore.genders.length === 0) {
        await personStore.getPeople();
    }

    if (managerData.value.gender && !managerData.value.genderName) {
        const g = personStore.genders.find(x => x.id === managerData.value.gender);
        if (g) managerData.value.genderName = g.name;
    }

    loading.value = false;
};

const fetchManager = async (id) => {
    try {
        const data = await personStore.getPersonById(parseInt(id));
        if (data) {
            managerData.value = { ...data, personType: PersonType.Manager };
        } else {
            toast.add({ severity: 'error', summary: 'Error', detail: 'Manager not found' });
            router.push('/structure/managers');
        }
    } catch (e) {
        console.error(e);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load manager' });
    }
};

const startEdit = (section) => {
    editingSections.value[section] = true;
};

const cancelEdit = (section) => {
    if (isAddMode.value) return;
    editingSections.value[section] = false;
    fetchManager(managerData.value.id);
};

const contactManager = () => {
    if (managerData.value?.email) {
        window.location.href = `mailto:${managerData.value.email}`;
    }
};

// Section Saving
const getRef = (section) => {
    switch (section) {
        case 'header': return headerRef.value;
        case 'personal': return personalDataRef.value;
        case 'contact': return contactDataRef.value;
        case 'additional': return additionalDataRef.value;
        case 'military': return militaryDataRef.value;
    }
    return null;
}

const saveSection = async (section) => {
    const refComp = getRef(section);
    if (!refComp) return;

    if (await refComp.validate() > 0) return;

    let sectionData = refComp.getData();

    // Special handling for military section
    if (section === 'military') {
        sectionData = { ...sectionData, isMilitary: true };
    }

    const payload = {
        ...managerData.value,
        ...sectionData,
        id: managerData.value.id,
        personType: PersonType.Manager,
        universityId: 2
    };
    /// remove imagePath from payload
    delete payload.imagePath;

    try {
        await personStore.updatePerson(payload);

        // Handle Image Upload if Header section
        if (section === 'header' && sectionData.imageFile) {
            try {
                await personStore.uploadImage(payload.id, sectionData.imageFile);
            } catch (imgError) {
                console.error("Image upload failed", imgError);
                toast.add({ severity: "warn", summary: "Warning", detail: "Person updated but image upload failed", life: 5000 });
            }
        }

        toast.add({ severity: "success", summary: "Success", detail: "Updated successfully", life: 3000 });
        managerData.value = payload;
        editingSections.value[section] = false;
        await fetchManager(payload.id);

    } catch (error) {
        toast.add({ severity: "error", summary: "Error", detail: "Failed to update", life: 3000 });
    }
};

const saveAll = async () => {
    let hasError = false;
    const refs = ['header', 'personal', 'contact', 'additional'];

    // Check if military data should be validated
    const militaryRef = getRef('military');
    let shouldValidateMilitary = managerData.value.isMilitary;

    if (militaryRef && !shouldValidateMilitary) {
        const mData = militaryRef.getData ? militaryRef.getData() : {};
        if (mData.militaryNumber || mData.weaponId || mData.militaryRankId) {
            shouldValidateMilitary = true;
        }
    }

    if (shouldValidateMilitary) refs.push('military');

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

    let fullData = { ...managerData.value, universityId: 2 };
    for (const section of refs) {
        const refComp = getRef(section);
        if (refComp) {
            fullData = { ...fullData, ...refComp.getData() };
        }
    }

    // Force isMilitary true if we validated it (meaning it has data or was already true)
    if (shouldValidateMilitary) {
        fullData.isMilitary = true;
    }

    try {
        const response = await personStore.addPerson(fullData);
        const newId = response.data?.singleObject?.id; // Assuming API returns this structure

        if (newId || response.data?.id) {
            const id = newId || response.data.id;

            // Handle Image Upload
            const headerData = getRef('header')?.getData();
            if (headerData?.imageFile) {
                try {
                    await personStore.uploadImage(id, headerData.imageFile);
                } catch (imgError) {
                    console.error("Image upload failed", imgError);
                    toast.add({ severity: "warn", summary: "Warning", detail: "Person added but image upload failed", life: 5000 });
                }
            }

            toast.add({ severity: "success", summary: "Success", detail: "Manager added", life: 3000 });
            router.push(`/structure/managers/view/${id}`);
        } else {
            // If ID is not returned, try to find it or just go back to list
            toast.add({ severity: "success", summary: "Success", detail: "Manager added", life: 3000 });
            router.push('/structure/managers');
        }
    } catch (error) {
        toast.add({ severity: "error", summary: "Error", detail: "Failed to save data", life: 3000 });
    }
};

const saveAndAddNew = async () => {
    let hasError = false;
    const refs = ['header', 'personal', 'contact', 'additional'];

    // Check if military data should be validated
    const militaryRef = getRef('military');
    let shouldValidateMilitary = managerData.value.isMilitary;

    if (militaryRef && !shouldValidateMilitary) {
        const mData = militaryRef.getData ? militaryRef.getData() : {};
        if (mData.militaryNumber || mData.weaponId || mData.militaryRankId) {
            shouldValidateMilitary = true;
        }
    }

    if (shouldValidateMilitary) refs.push('military');

    for (const section of refs) {
        const refComp = getRef(section);
        if (refComp && await refComp.validate() > 0) {
            hasError = true;
        }
    }

    if (hasError) return;

    let fullData = { ...managerData.value, universityId: 2 };
    for (const section of refs) {
        const refComp = getRef(section);
        if (refComp) {
            fullData = { ...fullData, ...refComp.getData() };
        }
    }

    if (shouldValidateMilitary) {
        fullData.isMilitary = true;
    }

    try {
        const response = await personStore.addPerson(fullData);

        const newId = response.data?.singleObject?.id || response.data?.id;

        // Handle Image Upload
        if (newId) {
            const headerData = getRef('header')?.getData();
            if (headerData?.imageFile) {
                try {
                    await personStore.uploadImage(newId, headerData.imageFile);
                } catch (imgError) {
                    console.error("Image upload failed", imgError);
                    toast.add({ severity: "warn", summary: "Warning", detail: "Person added but image upload failed", life: 5000 });
                }
            }
        }

        toast.add({ severity: "success", summary: "Success", detail: "Manager added", life: 3000 });

        managerData.value = { personType: PersonType.Manager };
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

<style scoped>
/* Transition Effects */
.fade-slide-enter-active,
.fade-slide-leave-active {
    transition: all 0.3s ease;
}

.fade-slide-enter-from {
    opacity: 0;
    transform: translateY(10px);
}

.fade-slide-leave-to {
    opacity: 0;
    transform: translateY(-10px);
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

/* Hide scrollbar for Chrome, Safari and Opera */
.no-scrollbar::-webkit-scrollbar {
    display: none;
}

/* Hide scrollbar for IE, Edge and Firefox */
.no-scrollbar {
    -ms-overflow-style: none;
    /* IE and Edge */
    scrollbar-width: none;
    /* Firefox */
}
</style>
