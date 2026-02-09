import { defineStore } from "pinia";
import { apiGet, apiPost, apiDelete } from "@/utilities/fetchApi.js";

export const usePersonUniversityAttachmentStore = defineStore("personUniversityAttachment", {
    state: () => ({
        attachments: [],
        attachmentTypes: [],
        loading: false,
        typesLoading: false,
        currentAttachment: null,
    }),

    getters: {
        getAttachmentsByPersonId: (state) => (personId) => {
            return state.attachments.filter(a => a.personUniversityId === personId);
        },
    },

    actions: {
        /**
         * Fetch attachment types from LookupAttachmentType
         */
        async fetchAttachmentTypes() {
            if (this.attachmentTypes.length > 0) return this.attachmentTypes;
            this.typesLoading = true;
            try {
                const response = await apiGet("/sis_api/LookupAttachmentType");
                const data = response?.data?.listOfObjects || response?.data?.objects || [];
                if (data.length > 0) {
                    this.attachmentTypes = data
                        .filter(t => t.isActive)
                        .sort((a, b) => a.sortOrder - b.sortOrder);
                } else {
                    this.attachmentTypes = [];
                }
                return this.attachmentTypes;
            } catch (error) {
                console.error("Error fetching attachment types:", error);
                this.attachmentTypes = [];
                throw error;
            } finally {
                this.typesLoading = false;
            }
        },

        /**
         * Fetch all attachments for a specific person university (enrollment)
         * @param {number} personUniversityId - The person university (enrollment) ID
         */
        async fetchAttachmentsByPersonId(personUniversityId) {
            this.loading = true;
            try {
                const response = await apiGet(`/sis_api/PersonUniversityAttachment/personUniversity/${personUniversityId}`);
                if (response?.data?.listOfObjects) {
                    this.attachments = response.data.listOfObjects;
                } else {
                    this.attachments = [];
                }
                return this.attachments;
            } catch (error) {
                console.error("Error fetching attachments:", error);
                this.attachments = [];
                throw error;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Upload a new attachment for a specific type
         * @param {number} personUniversityId - The enrollment ID
         * @param {number} attachmentTypeId - The LookupAttachmentType ID
         * @param {File} file - The file to upload
         */
        async uploadAttachment(personUniversityId, file, attachmentTypeId = null) {
            this.loading = true;
            try {
                const formData = new FormData();
                formData.append("file", file);
                formData.append("personUniversityId", personUniversityId);
                if (attachmentTypeId) {
                    formData.append("attachmentId", attachmentTypeId);
                }

                const response = await apiPost(
                    "/sis_api/PersonUniversityAttachment/AddPersonUniversityAttachment",
                    formData,
                    true,
                    {
                        headers: {
                            "Content-Type": "multipart/form-data",
                        },
                    }
                );

                await this.fetchAttachmentsByPersonId(personUniversityId);
                return response;
            } catch (error) {
                console.error("Error uploading attachment:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Download an attachment
         * @param {number} attachmentId - The attachment ID
         * @param {string} fileName - The file name
         */
        async downloadAttachment(attachmentId, fileName) {
            try {
                const response = await fetch(
                    `${import.meta.env.VITE_ROOT_URL}/sis_api/PersonUniversityAttachment/${attachmentId}/download`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
                        },
                    }
                );

                if (!response.ok) {
                    throw new Error("Download failed");
                }

                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.style.display = "none";
                a.href = url;
                a.download = fileName || "attachment";
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            } catch (error) {
                console.error("Error downloading attachment:", error);
                throw error;
            }
        },

        /**
         * Delete an attachment (soft delete)
         * @param {number} attachmentId - The attachment ID
         * @param {number} personUniversityId - The person university ID (for refresh)
         */
        async deleteAttachment(attachmentId, personUniversityId) {
            this.loading = true;
            try {
                await apiDelete(
                    `/sis_api/PersonUniversityAttachment/${attachmentId}?softDelete=true`,
                    {},
                    true
                );

                await this.fetchAttachmentsByPersonId(personUniversityId);
            } catch (error) {
                console.error("Error deleting attachment:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        clearAttachments() {
            this.attachments = [];
            this.currentAttachment = null;
        },
    },
});
