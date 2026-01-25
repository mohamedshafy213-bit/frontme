import {
    createRouter,
    createWebHistory,
    createWebHashHistory,
} from "vue-router";
import structureRoutes from "@/projects/structure/router";
import authRoutes from "@/projects/authentication/router";
import sisRoutes from "@/projects/sis/router";
import { useBaseStore } from "@/stores/baseStore";

const router = createRouter({
    mode: "hash",
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: "/",
            name: "main",
            component: () => import("../layouts/mainLayout.vue"),
            children: [
                {
                    path: "/structure",
                    name: "Structure",
                    children: structureRoutes,
                },
                {
                    path: "/auth",
                    name: "Authentication",
                    children: authRoutes,
                },
                {
                    path: "/sis",
                    name: "SIS",
                    children: sisRoutes,
                },
                {
                    path: "/user/calendar",
                    name: "Calendar",
                    component: () =>
                        import(
                            "../projects/correspondence/pages/userCalendar.vue"
                        ),
                },
                {
                    path: "/user/chatbot",
                    name: "ChatBot",
                    component: () =>
                        import(
                            "../projects/correspondence/pages/chatBot.vue"
                        ),
                },
                {
                    path: "/user/settings",
                    name: "User Settings",
                    component: () =>
                        import(
                            "../projects/authentication/pages/user/userSettings.vue"
                        ),
                },
                {
                    path: "/no-access",
                    name: "No Access",
                    component: () =>
                        import("../projects/authentication/pages/noAccess.vue"),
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
                            "@/projects/authentication/pages/login/loginPage.vue"
                        ),
                },
                {
                    path: "/login/two-factor",
                    name: "Two Factor",
                    component: () =>
                        import(
                            "@/projects/authentication/pages/login/totpPage.vue"
                        ),
                },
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
    next();
});
export default router;
