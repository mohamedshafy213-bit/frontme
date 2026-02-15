import { defineStore } from "pinia";

export const useMedallionStore = defineStore("medallion", {
    state: () => ({
        medallions: [
            { id: 1, nameAr: "ذهبية", nameEn: "Gold" },
            { id: 2, nameAr: "فضية", nameEn: "Silver" },
            { id: 3, nameAr: "برونزية", nameEn: "Bronze" },
            { id: 4, nameAr: "ميدالية الشرف", nameEn: "Honor Medal" },
            { id: 5, nameAr: "ميدالية التميز", nameEn: "Excellence Medal" },
        ],
    }),
    getters: {
        getMedallions: (state) => state.medallions,
    },
});

