import { createApp } from "vue";
import { createPinia } from "pinia";
import i18n from "./i18n";
import App from "./App.vue";
import PrimeVue from "primevue/config";
// import "primeicons/primeicons.css";
import router from "./router";
import "./assets/main.css";
//import "primeicons/primeicons.css";
import ToastService from "primevue/toastservice";
import { importIcons } from "@/assets/icons/icons.js";
import Tooltip from "primevue/tooltip";
import Column from "primevue/column";

// Initialize document direction based on saved locale
const savedLocale = localStorage.getItem("selectedLocale") || "ar";
const isRTL = savedLocale === "ar";
document.documentElement.setAttribute("dir", isRTL ? "rtl" : "ltr");

const app = createApp(App);
app.component("Column", Column);
app.directive("tooltip", Tooltip);
importIcons(app);
app.use(createPinia());
app.use(router);
app.use(PrimeVue, {
    unstyled: true,
});
app.use(ToastService);
app.use(i18n);
app.mount("#app");
