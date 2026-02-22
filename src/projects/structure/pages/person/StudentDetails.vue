<template>
    <div class="flex flex-col w-full h-full p-4 bg-surface-50/50 dark:bg-surface-950/50">
        <div class="layout-content-container flex flex-col max-w-[1400px] flex-1 w-full mx-auto gap-6">



            <!-- Profile Header -->
            <div class="relative z-10">
                <template v-if="!editingSections.header">
                    <PersonProfileHeader :person="studentData" :status="studentStatus" :statusLabel="studentStatusLabel"
                        :contactLabel="$t('structure.student.emailStudent')" :showEditButton="canEdit"
                        @edit="startEdit('header')" @contact="contactStudent" />
                </template>
                <template v-else>
                    <ProfileHeaderForm ref="headerRef" :person="studentData" :showActions="!isAddMode"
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
                                <InfoCard :title="$t('structure.person.personalData')" icon="User" :showEdit="canEdit"
                                    :loading="loading" @edit="startEdit('personal')">
                                    <InfoItem :label="$t('sis.students.birthDate')"
                                        :value="formatDate(studentData.birthdate)" />
                                    <InfoItem :label="$t('sis.students.gender')"
                                        :value="studentData.gender == 1 ? $t('structure.genderOptions.male') : $t('structure.genderOptions.female')" />
                                    <InfoItem :label="$t('structure.person.nationalId')" :value="studentData.nationalId"
                                        :isMasked="false" />
                                    <InfoItem :label="$t('structure.person.bloodType')"
                                        :value="locale === 'ar' ? studentData.bloodTypeNameAr : studentData.bloodTypeNameEn" />
                                </InfoCard>
                            </template>
                            <template v-else>
                                <FormCard :title="$t('structure.person.personalData')" icon="User" :loading="loading">
                                    <PersonalDetailsForm ref="personalDataRef" :person="studentData"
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
                                <InfoCard :title="$t('structure.student.contactDetails')" icon="Phone"
                                    :showEdit="canEdit" :loading="loading" @edit="startEdit('contact')">
                                    <InfoItem :label="$t('sis.students.email')" :value="studentData.email"
                                        :href="`mailto:${studentData.email}`" valueIcon="Mail" />
                                    <InfoItem :label="$t('sis.students.phone')" :value="studentData.mobile"
                                        :href="`tel:${studentData.mobile}`" />
                                    <InfoItem :label="$t('sis.students.address')" :value="studentData.address" />
                                </InfoCard>
                            </template>
                            <template v-else>
                                <FormCard :title="$t('structure.student.contactDetails')" icon="Phone"
                                    :loading="loading">
                                    <ContactDetailsForm ref="contactDataRef" :person="studentData" />
                                    <div v-if="!isAddMode"
                                        class="flex justify-end gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                                        <Button variant="text" size="small" @click="cancelEdit('contact')">{{
                                            $t('cancel') }}</Button>
                                        <Button size="small" @click="saveSection('contact')">{{ $t('save') }}</Button>
                                    </div>
                                </FormCard>
                            </template>
                        </div>

                        <!-- Extra Data -->
                        <div class="col-span-1">
                            <template v-if="!editingSections.extra">
                                <InfoCard :title="$t('structure.person.additionalData')" icon="FileText"
                                    :loading="loading" :showEdit="canEdit" @edit="startEdit('extra')">
                                    <InfoItem :label="$t('structure.person.religion')"
                                        :value="locale === 'ar' ? studentData.religionNameAr : studentData.religionNameEn" />

                                    <InfoItem :label="$t('structure.person.nationality')"
                                        :value="locale === 'ar' ? studentData.nationalityNameAr : studentData.nationalityNameEn" />
                                    <InfoItem :label="$t('structure.person.governate')"
                                        :value="locale === 'ar' ? studentData.governateNameAr : studentData.governateNameEn" />
                                    <InfoItem :label="$t('structure.district.district')"
                                        :value="locale === 'ar' ? studentData.districtNameAr : studentData.districtNameEn" />
                                    <InfoItem :label="$t('structure.batch.batch')"
                                        :value="locale === 'ar' ? studentData.batchNameAr : studentData.batchNameEn" />
                                </InfoCard>
                            </template>
                            <template v-else>
                                <FormCard :title="$t('structure.person.additionalData')" icon="FileText"
                                    :loading="loading">
                                    <ExtraDetailsForm ref="extraDataRef" v-model:person="studentData" />
                                    <div v-if="!isAddMode"
                                        class="flex justify-end gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                                        <Button variant="text" size="small" @click="cancelEdit('extra')">{{ $t('cancel')
                                        }}</Button>
                                        <Button size="small" @click="saveSection('extra')">{{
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
                                <InfoCard :title="$t('structure.person.militaryData')" icon="FileText"
                                    :loading="loading" :showEdit="canEdit" @edit="startEdit('military')">
                                    <template v-if="studentData.isMilitary">
                                        <InfoItem :label="$t('structure.person.militaryNumber')"
                                            :value="studentData.militaryNumber" />
                                        <InfoItem :label="$t('structure.person.militaryRank')"
                                            :value="locale === 'ar' ? studentData.militaryRankNameAr : studentData.militaryRankNameEn" />
                                        <InfoItem :label="$t('structure.weapon.weapon')"
                                            :value="locale === 'ar' ? studentData.weaponNameAr : studentData.weaponNameEn" />
                                    </template>
                                    <div v-else class="text-surface-500 text-sm italic p-2">
                                        {{ $t('structure.person.noMilitaryData') }}
                                    </div>
                                </InfoCard>
                            </template>
                            <template v-else>
                                <FormCard :title="$t('structure.person.militaryData')" icon="FileText"
                                    :loading="loading">
                                    <MilitaryDetailsForm ref="militaryDataRef" :modelValue="studentData"
                                        @update:modelValue="val => Object.assign(studentData, val)" />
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
                    <div v-else-if="activeTab === 'qualification'" key="qualification">
                        <template v-if="!editingSections.qualification">
                            <InfoCard :title="$t('structure.person.qualifications')" icon="GraduationCap"
                                :showEdit="canEdit" :loading="loading" @edit="startEdit('qualification')">
                                <QualificationDataTab :person-id="studentData.id" :person-type="2" :read-only="true" />
                            </InfoCard>
                        </template>
                        <template v-else>
                            <FormCard :title="$t('structure.person.qualifications')" icon="GraduationCap"
                                :loading="loading">
                                <QualificationDataTab ref="qualificationDataRef" :person-id="studentData.id"
                                    :person-type="2" :read-only="false" />
                                <div v-if="!isAddMode"
                                    class="flex justify-end gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                                    <Button variant="text" size="small" @click="cancelEdit('qualification')">{{
                                        $t('cancel') }}</Button>
                                </div>
                            </FormCard>
                        </template>
                    </div>

                    <!-- ENROLLMENT TAB -->
                    <div v-else-if="activeTab === 'enrollment'" key="enrollment"
                        class="grid grid-cols-1 lg:grid-cols-4 gap-6">

                        <!-- Enrollment List (Column 1) -->
                        <div class="col-span-1">
                            <template v-if="!editingSections.enrollment">
                                <InfoCard :title="$t('structure.student.enrollments')" icon="Layers"
                                    :showEdit="canEdit" :loading="loading" @edit="startEdit('enrollment')">
                                    <EnrollmentDataTab :student="studentData"
                                        v-model:selectedEnrollment="selectedEnrollment" :readOnly="true" />
                                </InfoCard>
                            </template>
                            <template v-else>
                                <FormCard :title="$t('structure.student.enrollments')" icon="Layers"
                                    :loading="loading">
                                    <EnrollmentDataTab ref="enrollmentDataRef" :student="studentData"
                                        v-model:selectedEnrollment="selectedEnrollment" :readOnly="false"
                                        @enrollment-updated="onEnrollmentUpdated" />
                                    <div v-if="!isAddMode"
                                        class="flex justify-end gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                                        <Button variant="text" size="small" @click="cancelEdit('enrollment')">{{
                                            $t('cancel') }}</Button>
                                        <Button size="small" @click="enrollmentDataRef?.openAddDialog()" class="gap-2">
                                            <Plus class="w-4 h-4" />
                                            {{ $t("structure.student.addEnrollment") }}
                                        </Button>
                                    </div>
                                </FormCard>
                            </template>
                        </div>

                        <!-- Administrative Accommodation (Column 2) -->
                        <div class="col-span-1">
                            <template v-if="!editingSections.adminAccom">
                                <InfoCard :title="$t('structure.student.administrativeAccommodation')" icon="Building"
                                    :showEdit="canEdit" :loading="loading" @edit="startEdit('adminAccom')">
                                    <template v-if="selectedEnrollment">
                                        <InfoItem :label="$t('structure.student.building')"
                                            :value="locale === 'ar' ? selectedEnrollment.buildingNameAr : selectedEnrollment.buildingNameEn" />
                                        <InfoItem :label="$t('structure.student.floor')"
                                            :value="locale === 'ar' ? selectedEnrollment.floorNameAr : selectedEnrollment.floorNameEn" />
                                        <InfoItem :label="$t('structure.student.room')"
                                            :value="locale === 'ar' ? selectedEnrollment.roomNameAr : selectedEnrollment.roomNameEn" />
                                        <InfoItem :label="$t('structure.student.bedNumber')"
                                            :value="selectedEnrollment.bedNumber" />
                                        <InfoItem :label="$t('structure.student.cupboardNumber')"
                                            :value="selectedEnrollment.cupboardNumber" />
                                    </template>
                                    <div v-else class="text-center p-4 text-surface-500 text-sm">
                                        {{ $t('structure.student.selectEnrollmentToViewAccommodation') }}
                                    </div>
                                </InfoCard>
                            </template>
                            <template v-else>
                                <FormCard :title="$t('structure.student.administrativeAccommodation')" icon="Building"
                                    :loading="loading">
                                    <AdministrativeAccommodationCard ref="adminAccomRef"
                                        :enrollment="selectedEnrollment" :showActions="false"
                                        @saved="onEnrollmentUpdated" />
                                    <div v-if="!isAddMode"
                                        class="flex justify-end gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                                        <Button variant="text" size="small" @click="cancelEdit('adminAccom')">{{
                                            $t('cancel') }}</Button>
                                        <Button size="small" @click="saveSection('adminAccom')">{{ $t('save')
                                        }}</Button>
                                    </div>
                                </FormCard>
                            </template>
                        </div>

                        <!-- Military Accommodation (Column 3) -->
                        <div class="col-span-1" v-if="studentData.isMilitary">
                            <template v-if="!editingSections.militaryAccom">
                                <InfoCard :title="$t('structure.student.militaryAccommodation')" icon="Shield"
                                    :showEdit="canEdit" :loading="loading" @edit="startEdit('militaryAccom')">
                                    <template v-if="selectedEnrollment">
                                        <InfoItem :label="$t('structure.student.battalion')"
                                            :value="locale === 'ar' ? selectedEnrollment.battalionNameAr : selectedEnrollment.battalionNameEn" />
                                        <InfoItem :label="$t('structure.student.company')"
                                            :value="locale === 'ar' ? selectedEnrollment.companyNameAr : selectedEnrollment.companyNameEn" />
                                        <InfoItem :label="$t('structure.student.platoon')"
                                            :value="locale === 'ar' ? selectedEnrollment.platoonNameAr : selectedEnrollment.platoonNameEn" />
                                    </template>
                                    <div v-else class="text-center p-4 text-surface-500 text-sm">
                                        {{ $t('structure.student.selectEnrollmentToViewAccommodation') }}
                                    </div>
                                </InfoCard>
                            </template>
                            <template v-else>
                                <FormCard :title="$t('structure.student.militaryAccommodation')" icon="Shield"
                                    :loading="loading">
                                    <MilitaryAccommodationCard ref="militaryAccomRef" :enrollment="selectedEnrollment"
                                        :showActions="false" @saved="onEnrollmentUpdated" />
                                    <div v-if="!isAddMode"
                                        class="flex justify-end gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                                        <Button variant="text" size="small" @click="cancelEdit('militaryAccom')">{{
                                            $t('cancel') }}</Button>
                                        <Button size="small" @click="saveSection('militaryAccom')">{{ $t('save')
                                        }}</Button>
                                    </div>
                                </FormCard>
                            </template>
                        </div>

                        <!-- Medals (Column 4) -->
                        <div class="col-span-1">
                            <template v-if="!editingSections.medals">
                                <InfoCard :title="$t('structure.student.medals')" icon="Award"
                                    :showEdit="canEdit" :loading="loading" @edit="startEdit('medals')">
                                    <EnrollmentMedalsCard :enrollment="selectedEnrollment" :readOnly="true" />
                                </InfoCard>
                            </template>
                            <template v-else>
                                <FormCard :title="$t('structure.student.medals')" icon="Award" :loading="loading">
                                    <EnrollmentMedalsCard ref="medalsRef" :enrollment="selectedEnrollment"
                                        :readOnly="false" @saved="onEnrollmentUpdated" />
                                    <div v-if="!isAddMode"
                                        class="flex justify-end gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                                        <Button variant="text" size="small" @click="cancelEdit('medals')">{{
                                            $t('cancel') }}</Button>
                                    </div>
                                </FormCard>
                            </template>
                        </div>
                    </div>

                    <!-- attachments -->
                    <div v-else-if="activeTab === 'attachments'" key="attachments">
                        <EnrollmentAttachmentCard :student="studentData" :read-only="!canEdit" />
                    </div>
                </Transition>

                <!-- Add Mode Global Actions -->
                <div v-if="isAddMode"
                    class="flex justify-end gap-3 mt-8 pt-6 border-t border-surface-200 dark:border-surface-700 col-span-full">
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
import ExtraDetailsForm from "./components/shared/forms/ExtraDetailsForm.vue";
import MilitaryDetailsForm from "./components/shared/forms/MilitaryDetailsForm.vue";
import QualificationDataTab from "@/projects/structure/pages/person/components/shared/QualificationDataTab.vue";


import AdministrativeAccommodationCard from "./components/student/AdministrativeAccommodationCard.vue";
import MilitaryAccommodationCard from "./components/student/MilitaryAccommodationCard.vue";
import EnrollmentMedalsCard from "./components/student/EnrollmentMedalsCard.vue";

import EnrollmentDataTab from "./components/student/EnrollmentDataTab.vue";

import EnrollmentAttachmentCard from "./components/student/EnrollmentAttachmentCard.vue";

import { usePersonStore } from "@/projects/structure/stores/personStore";
import { PersonType } from "@/projects/structure/enums";
import { formatDate } from '@/utilities/functions';

const router = useRouter();
const route = useRoute();
const { t, locale } = useI18n();
const personStore = usePersonStore();
const toast = useToast();

// State
const loading = ref(true);
const studentData = ref({ personType: PersonType.Student, isMilitary: true });
const activeTab = ref('overview');
const isAddMode = computed(() => route.meta.mode === 'add');
const isEditMode = computed(() => !!route.params.personId);
const canEdit = computed(() => !isAddMode.value);

const selectedEnrollment = ref(null);

const editingSections = ref({
    header: false,
    personal: false,
    contact: false,
    extra: false,
    military: false,
    qualification: false,

    enrollment: false,
    adminAccom: false,
    militaryAccom: false,
    medals: false
});

// Form Refs
const headerRef = ref(null);
const personalDataRef = ref(null);
const contactDataRef = ref(null);
const extraDataRef = ref(null);
const militaryDataRef = ref(null);
const qualificationDataRef = ref(null);

const enrollmentDataRef = ref(null);
const adminAccomRef = ref(null);
const militaryAccomRef = ref(null);
const medalsRef = ref(null);

const tabErrors = ref({
    personal: 0,
    qualification: 0,

    enrollment: 0,
});

// Tab Definitions
const viewTabs = computed(() => [
    { id: 'overview', label: t('structure.student.mainData'), icon: 'User' },
    { id: 'military', label: t('structure.person.militaryData'), icon: 'FileText', visible: studentData.value.isMilitary },
    { id: 'qualification', label: t('structure.person.qualifications'), icon: 'GraduationCap' },
    { id: 'enrollment', label: t('structure.student.enrollments'), icon: 'Layers' },
    { id: 'attachments', label: t('structure.person.attachments'), icon: 'Paperclip' },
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
        editingSections.value = {
            header: true, personal: true, contact: true, extra: true,
            enrollment: true, military: true, qualification: true,
            adminAccom: false, militaryAccom: false
        };
        activeTab.value = 'overview';
    } else {
        editingSections.value = {
            header: false, personal: false, contact: false, extra: false,
            enrollment: false, military: false, qualification: false,
            adminAccom: false, militaryAccom: false
        };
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
    // For accommodation, we might reload data, but typically cancelling just hides form.
    // If specific reload needed:
    // fetchStudent(studentData.value.id);
};

const contactStudent = () => {
    if (studentData.value?.email) {
        window.location.href = `mailto:${studentData.value.email}`;
    }
};

const onEnrollmentUpdated = () => {
    editingSections.value.adminAccom = false;
    editingSections.value.militaryAccom = false;
    editingSections.value.enrollment = false;
    editingSections.value.medals = false;
}

// Section Saving
const getRef = (section) => {
    switch (section) {
        case 'header': return headerRef.value;
        case 'personal': return personalDataRef.value;
        case 'contact': return contactDataRef.value;
        case 'extra': return extraDataRef.value;
        case 'military': return militaryDataRef.value;
        case 'qualification': return qualificationDataRef.value;

        case 'enrollment': return enrollmentDataRef.value;
        case 'adminAccom': return adminAccomRef.value;
        case 'militaryAccom': return militaryAccomRef.value;
        case 'medals': return medalsRef.value;
    }
    return null;
}

const saveSection = async (section) => {
    // Special handling for accommodation cards which have their own state/save logic
    if (section === 'adminAccom' || section === 'militaryAccom') {
        const refComp = getRef(section);
        if (refComp && refComp.save) {
            await refComp.save();
            editingSections.value[section] = false;
        }
        return;
    }

    const refComp = getRef(section);
    if (!refComp) return;

    if (refComp.validate && await refComp.validate() > 0) return;

    let sectionData = refComp.getData ? refComp.getData() : {};

    // Special handling for military section
    if (section === 'military') {
        sectionData = { ...sectionData, isMilitary: true };
    }

    const payload = {
        ...studentData.value,
        ...sectionData,
        id: studentData.value.id,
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
        studentData.value = payload;
        editingSections.value[section] = false;
        await fetchStudent(payload.id);

    } catch (error) {
        toast.add({ severity: "error", summary: "Error", detail: "Failed to update", life: 3000 });
    }
};

const saveAll = async () => {
    let hasError = false;
    const refs = ['header', 'personal', 'contact', 'extra', 'enrollment'];

    // Check if military data should be validated
    const militaryRef = getRef('military');
    let shouldValidateMilitary = studentData.value.isMilitary;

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

    let fullData = { ...studentData.value, universityId: 2 };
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
        const newId = response.data?.singleObject?.id;

        if (newId) {

            // Handle Image Upload
            const headerData = getRef('header')?.getData();
            if (headerData?.imageFile) {
                try {
                    await personStore.uploadImage(newId, headerData.imageFile);
                } catch (imgError) {
                    console.error("Image upload failed", imgError);
                    toast.add({ severity: "warn", summary: "Warning", detail: "Person added but image upload failed", life: 5000 });
                }
            }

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
    const refs = ['header', 'personal', 'contact', 'extra', 'enrollment'];

    // Check if military data should be validated
    const militaryRef = getRef('military');
    let shouldValidateMilitary = studentData.value.isMilitary;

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

    let fullData = { ...studentData.value, universityId: 2 };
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
