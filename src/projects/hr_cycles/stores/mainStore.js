import { defineStore } from "pinia";

export const useMainStore = defineStore("main", {
    // State: The data of your application
    state: () => ({
        currentSearch: {
            toDate: new Date(),
            fromDate: new Date(new Date().setMonth(new Date().getMonth() - 10)),
        },
        // Basic user and config state
        _activeUser: null,
        _config: {},
    }),
    // Getters: Compute derived state based on the current state
    getters: {
        activeUser: (state) => {
            return state._activeUser;
        },
        config: (state) => {
            return state._config;
        },
    },
    // Actions
    actions: {
        setActiveUser(user) {
            this._activeUser = user;
        },
        setConfig(config) {
            this._config = config;
        },
    },
});
