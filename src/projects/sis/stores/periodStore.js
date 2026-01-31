import { defineStore } from "pinia";

export const usePeriodStore = defineStore("period", {
    state: () => ({
        periods: [],
        loading: false,
    }),
    getters: {
        sortedPeriods: (state) => {
            return [...state.periods].sort((a, b) => {
                // Sort by start time, then by sortOrder
                const timeA = a.startTime || "00:00";
                const timeB = b.startTime || "00:00";
                if (timeA !== timeB) {
                    return timeA.localeCompare(timeB);
                }
                return (a.sortOrder || 0) - (b.sortOrder || 0);
            });
        },
    },
    actions: {
        async getPeriods() {
            this.loading = true;
            try {
                const response = await apiGet("/sis_api/Period");
                this.periods = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching periods:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async createPeriod(period) {
            try {
                const response = await apiPost("/sis_api/Period", period);
                await this.getPeriods();
                return response.data;
            } catch (error) {
                console.error("Error creating period:", error);
                throw error;
            }
        },
        async updatePeriod(period) {
            try {
                const response = await apiPut("/sis_api/Period", period);
                await this.getPeriods();
                return response.data;
            } catch (error) {
                console.error("Error updating period:", error);
                throw error;
            }
        },
        async deletePeriod(id) {
            try {
                const response = await apiDelete(`/sis_api/Period/${id}`);
                await this.getPeriods();
                return response.data;
            } catch (error) {
                console.error("Error deleting period:", error);
                throw error;
            }
        },
        /**
         * Check if a new period would overlap with existing periods
         * @param {string} startTime - Start time in HH:MM format
         * @param {string} endTime - End time in HH:MM format  
         * @param {string|null} excludeId - ID to exclude (for editing)
         * @returns {object|null} - The overlapping period or null
         */
        checkOverlap(startTime, endTime, excludeId = null) {
            const toMinutes = (time) => {
                const [h, m] = time.split(":").map(Number);
                return h * 60 + m;
            };

            const newStart = toMinutes(startTime);
            const newEnd = toMinutes(endTime);

            for (const period of this.periods) {
                if (excludeId && period.id === excludeId) continue;
                
                const existingStart = toMinutes(period.startTime);
                const existingEnd = toMinutes(period.endTime);

                // Check for overlap: periods overlap if one starts before the other ends
                // and the other starts before this one ends
                if (newStart < existingEnd && newEnd > existingStart) {
                    return period;
                }
            }
            return null;
        },
        /**
         * Calculate end time from start time and length in minutes
         * @param {string} startTime - Start time in HH:MM format
         * @param {number} lengthMinutes - Duration in minutes
         * @returns {string} - End time in HH:MM format
         */
        calculateEndTime(startTime, lengthMinutes) {
            if (!startTime || !lengthMinutes) return "";
            const [h, m] = startTime.split(":").map(Number);
            const totalMinutes = h * 60 + m + lengthMinutes;
            const endH = Math.floor(totalMinutes / 60) % 24;
            const endM = totalMinutes % 60;
            return `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`;
        },
        /**
         * Calculate length in minutes from start and end times
         * @param {string} startTime - Start time in HH:MM format
         * @param {string} endTime - End time in HH:MM format
         * @returns {number} - Duration in minutes
         */
        calculateLength(startTime, endTime) {
            if (!startTime || !endTime) return 0;
            const [startH, startM] = startTime.split(":").map(Number);
            const [endH, endM] = endTime.split(":").map(Number);
            const startMinutes = startH * 60 + startM;
            const endMinutes = endH * 60 + endM;
            return endMinutes - startMinutes;
        },
        /**
         * Find the next available time slot
         * @param {number} lengthMinutes - Desired duration
         * @returns {object} - { startTime, endTime }
         */
        findNextAvailableSlot(lengthMinutes = 50) {
            if (this.periods.length === 0) {
                return {
                    startTime: "08:00",
                    endTime: this.calculateEndTime("08:00", lengthMinutes),
                };
            }

            // Get sorted periods by end time
            const sorted = [...this.periods].sort((a, b) => 
                a.endTime.localeCompare(b.endTime)
            );

            // Start after the last period ends
            const lastPeriod = sorted[sorted.length - 1];
            const startTime = lastPeriod.endTime;
            const endTime = this.calculateEndTime(startTime, lengthMinutes);

            return { startTime, endTime };
        },
    },
});

