const routes = [
    // HR Agaza Request Group
    {
        path: "hr-agaza-group/:catId",
        name: "hr-agaza-group",
        component: () => import("./pages/HR_AGAZA_REQUEST_GROUP/HrAgazaGroup.vue"),
    },
    // HR Abs Employees Det
    {
        path: "hr-abs-employees-det/:categoryId",
        name: "hr-abs-employees-det",
        component: () => import("./pages/HR_ABS_EMPLOYEES_DET/HR_ABS_EMPLOYEES_DET.vue"),
        meta: {
            title: "التصديق علي الطلبات",
        },
    },
    // HR Abs Employees (Regular User)
    {
        path: "hr-abs-employees/:categoryId",
        name: "hr-abs-employees",
        component: () => import("./pages/HR_ABS_EMPLOYEES/HR_ABS_EMPLOYEES.vue"),
        meta: {
            title: "الطلبات",
            isAdmin: false,
        },
    },
    // HR Abs Employees Admin
    {
        path: "hr-abs-employees-admin/:categoryId",
        name: "hr-abs-employees-admin",
        component: () => import("./pages/HR_ABS_EMPLOYEES/HR_ABS_EMPLOYEES.vue"),
        meta: {
            title: "الطلبات (مدير)",
            isAdmin: true,
        },
    },
    // HR Interrupt Leave Return (Request Mode)
    {
        path: "hr-interrupt-leave-return",
        name: "hr-interrupt-leave-return",
        component: () => import("./pages/HR_ABS_EMPLOYEES/InterruptLeaveReturn.vue"),
        meta: {
            title: "قطع الإجازة والعودة للعمل",
            mode: "request",
        },
    },
    // HR Interrupt Leave Return (Decision Mode)
    {
        path: "hr-interrupt-leave-return/decision",
        name: "hr-interrupt-leave-return-decision",
        component: () => import("./pages/HR_ABS_EMPLOYEES/InterruptLeaveReturn.vue"),
        meta: {
            title: "اتخاذ قرارات قطع الإجازة",
            mode: "decision",
        },
    },
    // Employee Leave Balance
    {
        path: "emp-leave-balance",
        name: "emp-leave-balance",
        component: () => import("./pages/EMP_LEAVE_BALANCE/grid.vue"),
        meta: {
            title: "أرصدة الإجازات",
        },
    },
    // Punish Data (Discipline Management)
    {
        path: "punish-data",
        name: "punish-data",
        component: () => import("./pages/punishData/grid.vue"),
        meta: {
            title: "بيانات العقوبات",
        },
    },

    // Recruitment: Jobs / Requirements / Hiring
    {
        path: "jobs",
        name: "jobs",
        component: () => import("./pages/Jobs/index.vue"),
        meta: { title: "الوظائف" },
    },
    {
        path: "requirements",
        name: "requirements",
        component: () => import("./pages/Requirements/index.vue"),
        meta: { title: "المتطلبات" },
    },
    {
        path: "job-requirements",
        name: "job-requirements",
        component: () => import("./pages/JobRequirements/index.vue"),
        meta: { title: "متطلبات الوظائف" },
    },
    {
        path: "hiring-jobs",
        name: "hiring-jobs",
        component: () => import("./pages/HiringJobs/index.vue"),
        meta: { title: "وظائف التوظيف" },
    },
    // Lookups
    {
        path: "lookup-cycle-category",
        name: "lookup-cycle-category",
        component: () => import("./pages/lookups/cycleCategory/CycleCategoryPage.vue"),
        meta: { title: "فئات الدورات" },
    },
    {
        path: "lookup-action-code",
        name: "lookup-action-code",
        component: () => import("./pages/lookups/actionCode/ActionCodePage.vue"),
        meta: { title: "أكواد الإجراءات" },
    },

];
export default routes;
