import { defineStore } from "pinia";

export const UseApprovedStore = defineStore("ApprovedStore", {
    state: () => ({
        data: [],
        selected_data: {},
        fullFilteredData: [],
        data_filter:"0",
    }),
    actions: {
        update_data(payload) {
            this.data = [
                ...payload.map((x, index) => {
                    return { index: index, ...x };
                }),
            ];
        },
        update_selected_data(payload) {
            this.selected_data = { ...payload };
            this.selected_data["DOC_ID_REFRESH"] =
                this.selected_data["DOC_ID_REFRESH"] + Math.random();
        },
    },
});
