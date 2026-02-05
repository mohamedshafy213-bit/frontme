const routes = [
    {
        path: "/hierarchy",
        name: "hierarchy",
        component: () => import("./pages/HierarchyPage.vue"),
    },
    {
        path: "/hierarchy/person",
        name: "person-list",
        component: () => import("./pages/person/PersonPage.vue"),
    },
    {
        path: "/hierarchy/person/add",
        name: "person-add",
        component: () => import("./pages/person/AddEditPerson/Index.vue"),
    },
    {
        path: "/hierarchy/person/edit/:personId",
        name: "person-edit",
        component: () => import("./pages/person/AddEditPerson/Index.vue"),
    },
    {
        path: "/hierarchy/housing",
        name: "housing",
        component: () => import("./pages/housing/HousingPage.vue"),
    },

];
export default routes;
