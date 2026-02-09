import {
    createRouter,
    createWebHistory,
} from "vue-router";
import structureRoutes from "@/projects/structure/router";
import securityRoutes from "@/projects/security/router";
import sisRoutes from "@/projects/sis/router";
import hrCyclesRoutes from "@/projects/hr_cycles/router";
//import { useBaseStore } from "@/stores/baseStore";

const router = createRouter({
    mode: "hash",
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: "/",
            name: "main",
            component: () => import("../layouts/mainLayoutWithSidebar.vue"),
            children: [
                {
                    path: "/structure",
                    name: "Structure",
                    children: structureRoutes,
                },
                {
                    path: "/sec",
                    name: "Security",
                    children: securityRoutes,
                },
                {
                    path: "/sis",
                    name: "SIS",
                    children: sisRoutes,
                },
                {
                    path: "/hr-cycles",
                    name: "HR Cycles",
                    children: hrCyclesRoutes,
                },
                {
                    path: "/role-select",
                    name: "Role Select",
                    component: () =>
                        import(
                            "@/projects/security/pages/roleSelectPage.vue"
                        ),
                },
                {
                    path: "/landing",
                    name: "Landing",
                    component: () =>
                        import(
                            "@/projects/security/pages/landingPage.vue"
                        ),
                },
                {
                    path: "/user/settings",
                    name: "User Settings",
                    component: () =>
                        import(
                            "@/projects/security/pages/user/userSettings.vue"
                        ),
                },
                {
                    path: "/no-access",
                    name: "No Access",
                    component: () =>
                        import("@/projects/security/pages/noAccess.vue"),
                },
            ],
        },
        {
            path: "/",
            name: "Registration",
            component: () => import("../layouts/loginLayout.vue"),
            children: [
                {
                    path: "/login",
                    name: "Login",
                    component: () =>
                        import(
                            "@/projects/security/pages/login/loginPage.vue"
                        ),
                },
                // {
                //     path: "/login/two-factor",
                //     name: "Two Factor",
                //     component: () =>
                //         import(
                //             "@/projects/security/pages/login/totpPage.vue"
                //         ),
                // },
            ],
        },
    ],
});

router.beforeEach(async (to, from, next) => {
    // const baseStore = useBaseStore();
    // const accessToken = localStorage.getItem("accessToken");
    // const useTotp = localStorage.getItem("useTotp") === "true";
    // const { path } = to;
    // // Allow login page access
    // if (path === "/login") return next();

    // // Allow two-factor page if TOTP is enabled but not authenticated
    // if (path === "/login/two-factor" && !accessToken && useTotp) {
    //     return next();
    // }

    // // Handle unauthenticated users
    // if (!accessToken) {
    //     return next(useTotp ? "/login/two-factor" : "/login");
    // }

    // // Handle authenticated users at root - redirect to first accessible page
    // if (path === "/") {
    //     await baseStore.getUserPages();
    //     await baseStore.getEntityConfigurations();
    //     const firstPage = baseStore.sections?.[0]?.children?.[0]?.path;
    //     return next(firstPage || "/no-access");
    // }
    // // Check page access for authenticated users
    // await baseStore.getEntityConfigurations();
    // if ((await baseStore.checkPageExists(path)) || path === "/no-access") {
    //     return next();
    // }

    // next("/no-access");
    if (to.path === "/") {
        next("/sis/lecture-schedule");
    }        
    next();
});
export default router;
