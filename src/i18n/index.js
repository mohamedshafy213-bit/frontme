import { createI18n } from "vue-i18n";
import constants from "./constants";
import securityTranslations from "@/projects/security/translations/secTranslations";
import structureTranslations from "@/projects/structure/translations/structureTranslations";
import sisTranslations from "@/projects/sis/translations/sisTranslations";
import warningsTranslations from "@/projects/sis/translations/warningsTranslations";
import studentDistributionTranslations from "@/projects/sis/translations/studentDistributionTranslations";
import attendanceDisciplineGradesTranslations from "@/projects/sis/translations/attendanceDisciplineGradesTranslations";
import passFailRegulationTranslations from "@/projects/sis/translations/passFailRegulationTranslations";
import hrCyclesTranslations from "@/projects/hr_cycles/translations/hrCyclesTranslations";

// Get saved locale from localStorage or default to 'ar'
const savedLocale = localStorage.getItem("selectedLocale") || "ar";

const mergeSisMessages = (locale) => ({
    ...(sisTranslations[locale]?.sis || {}),
    ...(warningsTranslations[locale]?.sis || {}),
    ...(studentDistributionTranslations[locale]?.sis || {}),
    ...(attendanceDisciplineGradesTranslations[locale]?.sis || {}),
    ...(passFailRegulationTranslations[locale]?.sis || {}),
});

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
            ...hrCyclesTranslations.en,
            sis: mergeSisMessages("en"),
        },
        ar: {
            ...constants.ar,
            ...securityTranslations.ar,
            ...structureTranslations.ar,
            ...sisTranslations.ar,
            ...hrCyclesTranslations.ar,
            sis: mergeSisMessages("ar"),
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
