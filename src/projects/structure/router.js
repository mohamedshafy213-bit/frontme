const routes = [
    {
        path: "hierarchy",
        name: "hierarchy",
        component: () => import("./pages/hierachy/HierarchyPage.vue"),
    },
    {
        path: "employees",
        name: "employees-list",
        component: () => import("./pages/person/EmployeePage.vue"),
    },
    {
        path: "students",
        name: "students-list",
        component: () => import("./pages/person/StudentPage.vue"),
    },
    {
        path: "instructors",
        name: "instructors-list",
        component: () => import("./pages/person/InstructorPage.vue"),
    },
    {
        path: "employees/add",
        name: "employee-add",
        component: () => import("./pages/person/AddEditEmployee/Index.vue"),
    },
    {
        path: "employees/edit/:personId",
        name: "employee-edit",
        component: () => import("./pages/person/AddEditEmployee/Index.vue"),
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
        path: "instructors/add",
        name: "instructor-add",
        component: () => import("./pages/person/AddEditInstructor/Index.vue"),
    },
    {
        path: "instructors/edit/:personId",
        name: "instructor-edit",
        component: () => import("./pages/person/AddEditInstructor/Index.vue"),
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
    {
        path: "militaryHousing",
        name: "Military Housing",
        component: () => import("./pages/militaryHousing/militaryHousingPage.vue"),
   },
];
export default routes;
