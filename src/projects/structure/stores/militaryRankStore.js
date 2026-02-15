import { defineStore } from "pinia";

export const useMilitaryRankStore = defineStore("militaryRank", {
    state: () => ({
        militaryRanks: [
            { id: 3, nameAr: "عريف", nameEn: "Corporal" },
            { id: 4, nameAr: "رقيب", nameEn: "Sergeant" },
            { id: 5, nameAr: "رقيب أول", nameEn: "Staff Sergeant" },
        ],
    }),
    getters: {
        getMilitaryRanks: (state) => state.militaryRanks,
    },
});
