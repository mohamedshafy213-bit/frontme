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
                    {{ $t('structure.person.view') }}
                </span>
            </div>

            <!-- Loading State -->
            <div v-if="loading" class="flex items-center justify-center h-64">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
            </div>

            <template v-else-if="student">
                <!-- Profile Header -->
                <div class="px-4 mb-6">
                    <PersonProfileHeader :person="student" :status="studentStatus" :statusLabel="studentStatusLabel"
                        :contactLabel="$t('structure.student.emailStudent')" @edit="editStudent"
                        @contact="contactStudent" />
                </div>

                <!-- Tabs -->
                <div class="mb-6 px-4">
                    <div
                        class="flex border-b border-surface-200 dark:border-surface-700 gap-8 overflow-x-auto bg-surface-0 dark:bg-surface-900 rounded-t-xl">
                        <a v-for="tab in tabs" :key="tab.id" @click="activeTab = tab.id" :class="[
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

                <!-- Tab Content -->
                <div class="px-4 pb-10">
                    <!-- Overview Tab -->
                    <div v-if="activeTab === 'overview'" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <!-- Personal Information -->
                        <InfoCard :title="$t('structure.person.personalData')" :icon="User">
                            <InfoItem :label="$t('sis.students.birthDate')" :value="formatDate(student.birthdate)" />
                            <InfoItem :label="$t('sis.students.gender')" :value="student.genderName" />
                            <InfoItem :label="$t('structure.person.militaryRank')" :value="student.militaryRankName" />
                            <InfoItem :label="$t('structure.person.nationalId')" :value="student.nationalId"
                                :isMasked="true" />
                        </InfoCard>

                        <!-- Contact Details -->
                        <InfoCard :title="$t('structure.student.contactDetails')" :icon="Phone">
                            <InfoItem :label="$t('sis.students.email')" :value="student.email"
                                :href="`mailto:${student.email}`" :valueIcon="Mail" />
                            <InfoItem :label="$t('sis.students.phone')" :value="student.mobile"
                                :href="`tel:${student.mobile}`" />
                            <InfoItem :label="$t('sis.students.address')" :value="student.address" />
                        </InfoCard>

                        <!-- Academic Info -->
                        <InfoCard :title="$t('structure.student.academicInfo')" :icon="GraduationCap">
                            <div class="grid grid-cols-2 gap-4">
                                <InfoItem :label="$t('structure.student.academicLevel')"
                                    :value="student.academicLevelName" :isBold="true" />
                                <InfoItem :label="$t('structure.student.section')" :value="student.sectionName" />
                            </div>
                            <InfoItem v-if="student.advisorName" :label="$t('structure.student.advisor')">
                                <template #default>
                                    <div class="flex items-center gap-3 mt-1">
                                        <div
                                            class="w-8 h-8 rounded-full bg-surface-200 dark:bg-surface-700 flex items-center justify-center">
                                            <User class="w-4 h-4 text-surface-500" />
                                        </div>
                                        <span
                                            class="text-primary-500 font-medium hover:underline cursor-pointer">{{
                                                    student.advisorName }}</span>
                                    </div>
                                </template>
                            </InfoItem>
                            <div
                                class="grid grid-cols-2 gap-4 border-t border-surface-100 dark:border-surface-700 pt-4 mt-2">
                                <InfoItem v-if="student.gpa" :label="$t('structure.student.currentGpa')"
                                    :value="student.gpa" :isLarge="true" />
                                <InfoItem v-if="student.classYear" :label="$t('structure.student.classYear')"
                                    :value="student.classYear" />
                            </div>
                            <InfoItem v-if="student.creditsEarned !== undefined"
                                :label="$t('structure.student.creditsEarned')" :showProgress="true"
                                :progressCurrent="student.creditsEarned" :progressTotal="student.creditsRequired || 120"
                                :progressLabel="$t('structure.student.earned')"
                                :progressTotalLabel="$t('structure.student.required')" />
                        </InfoCard>
                    </div>

                    <!-- Enrollments Tab -->
                    <div v-else-if="activeTab === 'enrollments'" class="bg-surface-0 dark:bg-surface-900 rounded-xl p-6">
                        <EnrollmentDataTab :student="student" :isViewMode="true" />
                    </div>

                    <!-- Additional Tab -->
                    <div v-else-if="activeTab === 'additional'" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <InfoCard :title="$t('structure.person.guardianData')" :icon="Users">
                            <InfoItem :label="$t('structure.person.guardianName')" :value="student.guardianName" />
                            <InfoItem :label="$t('structure.person.guardianPhone')" :value="student.guardianPhone"
                                :href="`tel:${student.guardianPhone}`" />
                            <InfoItem :label="$t('structure.person.guardianRelation')"
                                :value="student.guardianRelation" />
                        </InfoCard>
                        <InfoCard :title="$t('structure.person.additionalData')" :icon="FileText">
                            <InfoItem :label="$t('structure.person.religion')" :value="student.religionName" />
                            <InfoItem :label="$t('structure.person.bloodType')" :value="student.bloodTypeName" />
                            <InfoItem :label="$t('structure.person.maritalStatus')" :value="student.maritalStatusName" />
                        </InfoCard>
                    </div>
                </div>
            </template>

            <!-- Not Found -->
            <div v-else class="flex flex-col items-center justify-center h-64 text-center">
                <UserX class="w-16 h-16 text-surface-400 mb-4" />
                <h3 class="text-xl font-bold text-surface-900 dark:text-surface-100 mb-2">
                    {{ $t('structure.student.notFound') }}
                </h3>
                <p class="text-surface-500 mb-4">{{ $t('structure.student.notFoundDescription') }}</p>
                <Button @click="router.push('/structure/students')">
                    {{ $t('structure.person.back') }}
                </Button>
            </div>
        </div>
    </div>
</template>

<script setup>
import PersonProfileHeader from '../components/PersonProfileHeader.vue';
import InfoCard from '../components/InfoCard.vue';
import InfoItem from '../components/InfoItem.vue';
import EnrollmentDataTab from '../components/EnrollmentDataTab.vue';
import { usePersonStore } from '@/projects/structure/stores/personStore';
import { formatDate } from '@/utilities/functions';

const router = useRouter();
const route = useRoute();
const { t } = useI18n();
const personStore = usePersonStore();

const loading = ref(true);
const student = ref(null);
const activeTab = ref('overview');

// Resolve globally registered icons for use in dynamic components
const IdCardIcon = resolveComponent('IdCard');
const LayersIcon = resolveComponent('Layers');
const FileTextIcon = resolveComponent('FileText');
const UserIcon = resolveComponent('User');
const PhoneIcon = resolveComponent('Phone');
const MailIcon = resolveComponent('Mail');
const GraduationCapIcon = resolveComponent('GraduationCap');
const UsersIcon = resolveComponent('Users');

// Expose icons for template
const User = UserIcon;
const Phone = PhoneIcon;
const Mail = MailIcon;
const GraduationCap = GraduationCapIcon;
const Users = UsersIcon;
const FileText = FileTextIcon;

const tabs = computed(() => [
    { id: 'overview', label: t('structure.student.mainData'), icon: IdCardIcon },
    { id: 'enrollments', label: t('structure.student.enrollments'), icon: LayersIcon },
    { id: 'additional', label: t('structure.person.additionalData'), icon: FileTextIcon },
]);

const studentStatus = computed(() => {
    if (!student.value) return 'inactive';
    // Map academic status to display status
    const statusMap = {
        1: 'enrolled', // Active
        2: 'suspended', // Suspended
        3: 'graduated', // Graduated
        4: 'inactive', // Withdrawn
    };
    return statusMap[student.value.academicStatusId] || 'enrolled';
});

const studentStatusLabel = computed(() => {
    if (!student.value) return '';
    const labels = {
        enrolled: t('structure.student.statusEnrolled'),
        suspended: t('structure.student.statusSuspended'),
        graduated: t('structure.student.statusGraduated'),
        inactive: t('structure.student.statusWithdrawn'),
    };
    return labels[studentStatus.value] || t('structure.student.statusEnrolled');
});

const editStudent = () => {
    router.push(`/structure/students/edit/${route.params.personId}`);
};

const contactStudent = () => {
    if (student.value?.email) {
        window.location.href = `mailto:${student.value.email}`;
    }
};

onMounted(async () => {
    try {
        const personId = parseInt(route.params.personId);
        const personData = await personStore.getPersonById(personId);
        if (personData) {
            // Map gender name
            const genderObj = personStore.genders.find(g => g.id === personData.gender);
            student.value = {
                ...personData,
                genderName: genderObj?.name || '',
            };
        }
    } catch (error) {
        console.error('Error loading student:', error);
    } finally {
        loading.value = false;
    }
});
</script>
