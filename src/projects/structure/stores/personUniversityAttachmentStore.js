import { defineStore } from "pinia";
import { apiGet, apiPost, apiDelete } from "@/utilities/fetchApi.js";

export const usePersonUniversityAttachmentStore = defineStore("personUniversityAttachment", {
    state: () => ({
        attachments: [],
        loading: false,
        currentAttachment: null,
    }),

    getters: {
        getAttachmentsByPersonId: (state) => (personId) => {
            return state.attachments.filter(a => a.personUniversityId === personId);
        },
    },

    actions: {
        /**
         * Fetch all attachments for a specific person
         * @param {number} personId - The person's ID
         */
        async fetchAttachmentsByPersonId(personId) {
            this.loading = true;
            try {
                const response = await apiGet(`/PersonUniversityAttachment/personUniversity/${personId}`);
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
         * Upload a new attachment
         * @param {number} personUniversityId - The person university ID
         * @param {File} file - The file to upload
         * @param {Object} metadata - Additional metadata (optional)
         */
        async uploadAttachment(personUniversityId, file, metadata = {}) {
            this.loading = true;
            try {
                const formData = new FormData();
                formData.append("file", file);
                formData.append("personUniversityId", personUniversityId);

                // Add any additional metadata
                if (metadata.description) {
                    formData.append("description", metadata.description);
                }

                const response = await apiPost(
                    "/PersonUniversityAttachment/AddPersonUniversityAttachment",
                    formData,
                    true, // Show success toast
                    {
                        headers: {
                            "Content-Type": "multipart/form-data",
                        },
                    }
                );

                // Refresh the attachments list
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
                    `${import.meta.env.VITE_ROOT_URL}/PersonUniversityAttachment/${attachmentId}/download`,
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
                    `/PersonUniversityAttachment/${attachmentId}?softDelete=true`,
                    {},
                    true // Show success toast
                );

                // Refresh the attachments list
                await this.fetchAttachmentsByPersonId(personUniversityId);
            } catch (error) {
                console.error("Error deleting attachment:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Clear attachments from state
         */
        clearAttachments() {
            this.attachments = [];
            this.currentAttachment = null;
        },
    },
});
