const routes = [
    {
        path: "dashboard",
        name: "SIS Dashboard",
        component: () => import("./pages/dashboard/dashboardPage.vue"),
    },
    {
        path: "admin-dashboard",
        name: "Admin Dashboard",
        component: () => import("./pages/dashboard/AdminDashboard.vue"),
    },
    {
        path: "teacher-dashboard",
        name: "Teacher Dashboard",
        component: () => import("./pages/dashboard/TeacherDashboard.vue"),
    },
    {
        path: "teacher-dashboard2",
        name: "Teacher Dashboard 2",
        component: () => import("./pages/dashboard/TeacherDashboard2.vue"),
    },
    {
        path: "student-dashboard",
        name: "Student Dashboard",
        component: () => import("./pages/dashboard/StudentDashboard.vue"),
    },
    {
        path: "academic-years",
        name: "Academic Years",
        component: () => import("./pages/academicYears/academicYearsPage.vue"),
    },
    {
        path: "academic-levels",
        name: "Academic Levels",
        component: () => import("./pages/academicLevel/AcademicLevelPage.vue"),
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
        path: "enrollment-types",
        name: "Enrollment Types",
        component: () => import("./pages/enrollmentTypes/enrollmentTypesPage.vue"),
    },
    {
        path: "sections",
        name: "Sections",
        component: () => import("./pages/sections/sectionsPage.vue"),
    },
    {
        path: "periods",
        name: "Periods",
        component: () => import("./pages/periods/periodsPage.vue"),
    },
    {
        path: "course-categories",
        name: "Course Categories",
        component: () => import("./pages/courseCategories/courseCategoriesPage.vue"),
    },
    // {
    //     path: "students",
    //     name: "Students",
    //     component: () => import("./pages/students/studentsPage.vue"),
    // },
    // {
    //     path: "students/add",
    //     name: "Add Student",
    //     component: () => import("./pages/students/AddEditStudent/Index.vue"),
    // },
    // {
    //     path: "students/edit/:studentId",
    //     name: "Edit Student",
    //     component: () => import("./pages/students/AddEditStudent/Index.vue"),
    // },
    // Add more SIS routes here
];

export default routes;
