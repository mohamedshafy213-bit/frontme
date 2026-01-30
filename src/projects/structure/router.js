const routes = [
    {
        path: "hierarchy",
        name: "hierarchy",
        component: () => import("./pages/HierarchyPage.vue"),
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

];
export default routes;
