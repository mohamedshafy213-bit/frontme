import { ref, computed } from "vue";
import { defineStore } from "pinia";

export const useUserStore = defineStore("user", {
    state: () => ({
        users: [],
        employees: [],
        pagination: {
            currentPage: 1,
            pageSize: 10,
            totalCount: 0,
            totalPages: 0,
        },
        filters: {
            searchTerm: "",
            isActive: null,
        },
        loading: false,
        roles: [],
    }),
    actions: {
        async getRoles() {
            const response = await apiGet("/auth/roles");
            this.roles = response.data.data.roles;
        },
        async getUsers() {
            try {
                this.loading = true;
                const response = await apiGet("/users", {
                    params: {
                        PageNumber: this.pagination.currentPage,
                        PageSize: this.pagination.pageSize,
                        SearchTerm: this.filters.searchTerm,
                        IsActive: this.filters.isActive,
                    },
                });
                if (response.data) {
                    this.users = response.data.users;
                    this.pagination.totalCount = response.data.totalCount;
                    this.pagination.totalPages = response.data.totalPages;
                    this.pagination.currentPage = response.data.pageNumber;
                    this.pagination.pageSize = response.data.pageSize;
                }
            } catch (error) {
                this.loading = false;
                console.error("Error fetching users:", error);
            } finally {
                this.loading = false;
            }
        },
        async getUser(id) {
            const response = await apiGet(`/auth/users/${id}`);
            return response.data;
        },
        async createUser(user) {
            const response = await apiPost("/auth/register", user);
            this.users.push(response.data.data.user);
            return response.data;
        },
        async getEmployees() {
            const response = await apiGet("/employees");
            this.employees = response.data.data.data;
        },
        async updateUser(id, user) {
            const response = await apiPut(`/auth/users/${id}`, user);
            this.users.find((user) => user.id === id).roles = this.roles.filter(
                (role) => user.roleIds.includes(role.id)
            );
            this.users.find((user) => user.id === id).email = user.email;
            return response.data;
        },
        async resetPassword(id, data) {
            const response = await apiPost(
                `/auth/users/${id}/reset-password`,
                data
            );
            return response.data;
        },
        async deleteUser(id) {
            const response = await apiDelete(`/auth/users/${id}`);
            return response.data;
        },
    },
});
