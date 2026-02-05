import { createI18n } from "vue-i18n";
import constants from "./constants";
import securityTranslations from "@/projects/security/translations/secTranslations";
import structureTranslations from "@/projects/structure/translations/structureTranslations";
import sisTranslations from "@/projects/sis/translations/sisTranslations";

// Get saved locale from localStorage or default to 'ar'
const savedLocale = localStorage.getItem("selectedLocale") || "ar";

const i18n = createI18n({
    legacy: false,
    // default locale from localStorage
    locale: savedLocale,
    // fallback locale
    fallbackLocale: "ar",
    // translations
    messages: {
        en: {
            ...constants.en,
            ...securityTranslations.en,
            ...structureTranslations.en,
            ...sisTranslations.en,
        },
        ar: {
            ...constants.ar,
            ...securityTranslations.ar,
            ...structureTranslations.ar,
            ...sisTranslations.ar,
        },
    },
});

export const supportedLocales = {
    en: { name: "English" },
    ar: { name: "العربية (Arabic)" },
};

// Function to change locale and save to localStorage
export function setLocale(locale) {
    if (supportedLocales[locale]) {
        i18n.global.locale.value = locale;
        localStorage.setItem("selectedLocale", locale);

        // Update document direction based on locale
        const isRTL = locale === "ar";
        document.documentElement.setAttribute("dir", isRTL ? "rtl" : "ltr");
    }
}

// Get current locale
export function getCurrentLocale() {
    return i18n.global.locale.value;
}

export default i18n;
