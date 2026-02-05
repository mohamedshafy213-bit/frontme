const routes = [
    // {
    //     path: "users",
    //     component: () => import("./pages/users/usersPage.vue"),
    // },
    {path: "Pages", component: () => import("./pages/SecPages/Pages_Grid.vue")},
    {path: "PagesPermissions", component: () => import("./pages/PagesPermissions/PagePermissionGrid.vue")},
    {path: "groups-manage", component: () => import("./pages/GroupsManage/index.vue")},
    {path: "modules", component: () => import("./pages/Modules/index.vue")},
    {path: "groups", component: () => import("./pages/Groups/index.vue")},
    {path: "assignServices", component: () => import("./pages/AssignModuleServices/index.vue")},
    {path: "users", component: () => import("./pages/Users/index.vue")},
];
export default routes;
