const routes = [
    {
        path: "hierarchy",
        name: "hierarchy",
        component: () => import("./pages/hierachy/HierarchyPage.vue"),
    },
    {
        path: "managers",
        name: "managers-list",
        component: () => import("./pages/person/ManagersPage.vue"),
    },
    {
        path: "students",
        name: "students-list",
        component: () => import("./pages/person/StudentPage.vue"),
    },
    {
        path: "teaching-staff",
        name: "teaching-staff-list",
        component: () => import("./pages/person/TeachingStaffPage.vue"),
    },
    {
        path: "managers/add",
        name: "manager-add",
        component: () => import("./pages/person/ManagerDetails.vue"),
        meta: { mode: 'add' }
    },
    {
        path: "managers/edit/:personId",
        name: "manager-edit",
        component: () => import("./pages/person/ManagerDetails.vue"),
        meta: { mode: 'edit' }
    },
    {
        path: "managers/view/:personId",
        name: "manager-view",
        component: () => import("./pages/person/ManagerDetails.vue"),
        meta: { mode: 'view' }
    },
    {
        path: "students/add",
        name: "student-add",
        component: () => import("./pages/person/StudentDetails.vue"),
        meta: { mode: 'add' }
    },
    {
        path: "students/edit/:personId",
        name: "student-edit",
        component: () => import("./pages/person/StudentDetails.vue"),
        meta: { mode: 'edit' }
    },
    {
        path: "students/view/:personId",
        name: "student-view",
        component: () => import("./pages/person/StudentDetails.vue"),
        meta: { mode: 'view' }
    },
    {
        path: "teaching-staff/add",
        name: "teaching-staff-add",
        component: () => import("./pages/person/TeachingStaffDetails.vue"),
        meta: { mode: 'add' }
    },
    {
        path: "teaching-staff/edit/:personId",
        name: "teaching-staff-edit",
        component: () => import("./pages/person/TeachingStaffDetails.vue"),
        meta: { mode: 'edit' }
    },
    {
        path: "teaching-staff/view/:personId",
        name: "teaching-staff-view",
        component: () => import("./pages/person/TeachingStaffDetails.vue"),
        meta: { mode: 'view' }
    },
    {
        path: "jobs",
        name: "jobs-list",
        component: () => import("./pages/jobs/JobsPage.vue"),
    },
    {
        path: "militaryHousing",
        name: "Military Housing",
        component: () => import("./pages/militaryHousing/militaryHousingPage.vue"),
    },
    {
        path: "blood-types",
        name: "blood-types-list",
        component: () => import("./pages/mainData/bloodType/BloodTypePage.vue"),
    },
    {
        path: "religions",
        name: "religions-list",
        component: () => import("./pages/mainData/religion/ReligionPage.vue"),
    },
    {
        path: "batches",
        name: "batches-list",
        component: () => import("./pages/mainData/batch/BatchPage.vue"),
    },
    {
        path: "military-ranks",
        name: "military-ranks-list",
        component: () => import("./pages/mainData/militaryRank/MilitaryRankPage.vue"),
    },
    {
        path: "weapons",
        name: "weapons-list",
        component: () => import("./pages/mainData/weapon/WeaponPage.vue"),
    },
    {
        path: "nationalities",
        name: "nationalities-list",
        component: () => import("./pages/mainData/nationality/NationalityPage.vue"),
    },
    {
        path: "governates",
        name: "governates-list",
        component: () => import("./pages/mainData/governate/GovernatePage.vue"),
    },
    {
        path: "lookup-colleges",
        name: "lookup-colleges-list",
        component: () => import("./pages/mainData/lookupCollege/LookupCollegePage.vue"),
    },
    {
        path: "lookup-qualifications",
        name: "lookup-qualifications-list",
        component: () => import("./pages/mainData/lookupQualification/LookupQualificationPage.vue"),
    },
    {
        path: "/hierarchy/housing",
        name: "housing",
        component: () => import("./pages/housing/HousingPage.vue"),
    },

];
export default routes;
