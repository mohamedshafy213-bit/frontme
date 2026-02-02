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
        component: () => import("./pages/person/AddEditManager/Index.vue"),
    },
    {
        path: "managers/edit/:personId",
        name: "manager-edit",
        component: () => import("./pages/person/AddEditManager/Index.vue"),
    },
    {
        path: "students/add",
        name: "student-add",
        component: () => import("./pages/person/AddEditStudent/Index.vue"),
    },
    {
        path: "students/edit/:personId",
        name: "student-edit",
        component: () => import("./pages/person/AddEditStudent/Index.vue"),
    },
    {
        path: "teaching-staff/add",
        name: "teaching-staff-add",
        component: () => import("./pages/person/AddEditTeachingStaff/Index.vue"),
    },
    {
        path: "teaching-staff/edit/:personId",
        name: "teaching-staff-edit",
        component: () => import("./pages/person/AddEditTeachingStaff/Index.vue"),
    },
    {
        path: "person",
        name: "person-list",
        component: () => import("./pages/person/PersonPage.vue"),
    },
    {
        path: "person/add",
        name: "person-add",
        component: () => import("./pages/person/AddEditPerson/Index.vue"),
    },
    {
        path: "person/edit/:personId",
        name: "person-edit",
        component: () => import("./pages/person/AddEditPerson/Index.vue"),
    },

    {
        path: "jobs",
        name: "jobs-list",
        component: () => import("./pages/jobs/JobsPage.vue"),
    },
];
export default routes;
