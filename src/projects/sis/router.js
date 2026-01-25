const routes = [
    {
        path: "dashboard",
        name: "SIS Dashboard",
        component: () => import("./pages/dashboard/dashboardPage.vue"),
    },
    {
        path: "academic-years",
        name: "Academic Years",
        component: () => import("./pages/academicYears/academicYearsPage.vue"),
    },
    {
        path: "grade-scales",
        name: "Grade Scales",
        component: () => import("./pages/gradeScales/gradeScalesPage.vue"),
    },
    {
        path: "rooms",
        name: "Rooms",
        component: () => import("./pages/rooms/roomsPage.vue"),
    },
    {
        path: "sections",
        name: "Sections",
        component: () => import("./pages/sections/sectionsPage.vue"),
    },
    // Add more SIS routes here
];

export default routes;
