import { createApp } from "vue";
import { createPinia } from "pinia";
import i18n from "./i18n";
import App from "./App.vue";
import PrimeVue from "primevue/config";
import router from "./router";
import "./assets/main.css";
import ToastService from "primevue/toastservice";
import { importIcons } from "@/assets/icons/icons.js";
import Tooltip from "primevue/tooltip";
import Column from "primevue/column";
import TreeSelect from "primevue/treeselect";
import Aura from '@primeuix/themes/aura';
import vueAwesomeSidebar from "vue-awesome-sidebar";
import "vue-awesome-sidebar/dist/vue-awesome-sidebar.css";

// Initialize document direction based on saved locale
const savedLocale = localStorage.getItem("selectedLocale") || "ar";
const isRTL = savedLocale === "ar";
document.documentElement.setAttribute("dir", isRTL ? "rtl" : "ltr");

const app = createApp(App);
app.component("Column", Column);
app.component("TreeSelect", TreeSelect);
app.directive("tooltip", Tooltip);
importIcons(app);
app.use(createPinia());
app.use(router);
app.use(PrimeVue, {
    theme: {
        preset: Aura,
        options: {
            prefix: 'p',
            darkModeSelector: '.dark',
            cssLayer: false
        }
    },
    unstyled: true,
});
app.use(ToastService);
app.use(i18n);
app.use(vueAwesomeSidebar);
app.mount("#app");
