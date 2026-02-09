import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi.js";

export const useGroupScheduleStore = defineStore("groupSchedule", {
    // ... (start of state) ...


    state: () => ({
        // Filter selections
        selectedUniversityId: null,
        selectedAcademicYearId: null,
        selectedAcademicLevelId: null,
        selectedSemesterId: null,
        selectedSectionId: null, // Group

        // Data lists for filters
        universities: [],
        academicYears: [],
        academicLevels: [],
        semesters: [],
        sections: [], // Groups

        // Schedule data
        availablePeriods: [],
        scheduledEvents: [],
        availableCourses: [],
        availableInstructors: [],
        availableHalls: [],
        periods: [], // All periods for week grid rows

        // Loading states
        loading: false,
        periodsLoading: false,
        eventsLoading: false,
        coursesLoading: false,
        instructorsLoading: false,
        hallsLoading: false,

        // Calendar date range
        calendarFromDate: null,
        calendarToDate: null,
        currentView: "week", // 'week' or 'month'
        currentWeekStart: null, // Start date of current week
    }),

    getters: {
        // Check if all required filters are selected
        canLoadSchedule: (state) => {
            return state.selectedAcademicYearId &&
                state.selectedAcademicLevelId &&
                state.selectedSemesterId &&
                state.selectedSectionId;
        },

        sortedPeriods: (state) => {
            // Filter only Lecture periods (Type 1)
            const lecturePeriods = state.periods.filter(p => p.periodType === 1);

            return [...lecturePeriods].sort((a, b) => {
                const timeA = a.startTime || "00:00";
                const timeB = b.startTime || "00:00";
                if (timeA !== timeB) return timeA.localeCompare(timeB);
                return (a.sortOrder || 0) - (b.sortOrder || 0);
            });
        },

        // Get calendar events formatted for vue-cal
        calendarEvents: (state) => {
            return state.scheduledEvents.map(event => {
                const startDate = new Date(event.meetingDate);
                const [startHour, startMin] = event.startTime ? event.startTime.split(":") : [9, 0];
                const [endHour, endMin] = event.endTime ? event.endTime.split(":") : [10, 0];

                startDate.setHours(parseInt(startHour), parseInt(startMin), 0, 0);
                const endDate = new Date(event.meetingDate);
                endDate.setHours(parseInt(endHour), parseInt(endMin), 0, 0);

                return {
                    id: event.id,
                    start: startDate,
                    end: endDate,
                    title: event.courseShortName || event.courseName || "مقرر",
                    class: event.eventType === 2 ? "exam" : "course",
                    content: {
                        sectionName: event.sectionName,
                        instructorName: event.instructorName,
                        hallName: event.hallName,
                        periodTitle: event.periodTitle,
                        eventType: event.eventType,
                    },
                    // For tooltips
                    tooltip: `${event.instructorName || "بدون مدرس"} - ${event.hallName || "بدون قاعة"}`,
                };
            });
        },
    },

    actions: {
        // Reset all filters and data
        resetState() {
            this.selectedUniversityId = null;
            this.selectedAcademicYearId = null;
            this.selectedAcademicLevelId = null;
            this.selectedSemesterId = null;
            this.selectedSectionId = null;
            this.academicYears = [];
            this.academicLevels = [];
            this.semesters = [];
            this.sections = [];
            this.availablePeriods = [];
            this.scheduledEvents = [];
            this.availableCourses = [];
        },

        // Filter Actions
        async getUniversities() {
            try {
                const response = await apiGet("/sis_api/University");
                this.universities = response.data?.objects || [];
            } catch (error) {
                console.error("Error fetching universities:", error);
                this.universities = [];
            }
        },

        async getAcademicYears() {
            try {
                const response = await apiGet("/sis_api/AcademicYear");
                this.academicYears = response.data?.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching academic years:", error);
                this.academicYears = [];
            }
        },

        async getAcademicLevels() {
            try {
                const response = await apiGet("/sis_api/AcademicLevel");
                this.academicLevels = response.data?.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching academic levels:", error);
                this.academicLevels = [];
            }
        },

        async getSemesters(academicYearId, academicLevelId) {
            try {
                // Fetch all semesters then filter
                const response = await apiGet("/sis_api/Semester");
                const allSemesters = response.data?.objects || response.data || [];

                const targetYearId = academicYearId || this.selectedAcademicYearId;
                const targetLevelId = academicLevelId || this.selectedAcademicLevelId;

                this.semesters = allSemesters.filter(s => {
                    let match = true;
                    if (targetYearId) match = match && s.academicYearId === targetYearId;
                    if (targetLevelId) match = match && s.academicLevelId === targetLevelId;
                    return match;
                });
            } catch (error) {
                console.error("Error fetching semesters:", error);
                this.semesters = [];
            }
        },

        async getSections(academicLevelId, academicYearId) {
            try {
                this.sections = []; // Clear previous sections

                const targetLevelId = academicLevelId || this.selectedAcademicLevelId;
                const targetYearId = academicYearId || this.selectedAcademicYearId;

                if (!targetLevelId || !targetYearId) return;

                // 1. Get Iterations for this Level
                // Assuming universityId is 2 or fetched from somewhere. Since we don't have universityId in args easily, 
                // we might default to 2 or check if previously selected. The store has selectedUniversityId.
                const uniId = this.selectedUniversityId || 2;

                const iterationResponse = await apiPost("/sis_api/AcademicLevelIteration/ByAcademicLevel", {
                    academicLevelId: targetLevelId,
                    universityId: uniId,
                }, false);

                const iterations = iterationResponse.data?.objects || iterationResponse.data || [];
                const matchingIteration = iterations.find(it => it.academicYearId === targetYearId);

                if (!matchingIteration) {
                    console.warn("No matching iteration found for level/year");
                    return;
                }

                // 2. Get Sections for this Iteration using the specific endpoint
                const response = await apiGet(`/sis_api/AcademicLevelIteration/${matchingIteration.id}/Sections`);
                this.sections = response.data?.objects || response.data || [];

            } catch (error) {
                console.error("Error fetching sections:", error);
                this.sections = [];
            }
        },

        // Schedule Data Actions
        async getAvailablePeriods(sectionId, fromDate, toDate) {
            this.periodsLoading = true;
            try {
                const response = await apiPost("/sis_api/CourseSectionMeeting/GetAvailablePeriods", {
                    sectionId: sectionId || this.selectedSectionId,
                    fromDate: fromDate || this.calendarFromDate,
                    toDate: toDate || this.calendarToDate,
                }, false);
                this.availablePeriods = response.data?.objects || [];
                return this.availablePeriods;
            } catch (error) {
                console.error("Error fetching available periods:", error);
                this.availablePeriods = [];
                throw error;
            } finally {
                this.periodsLoading = false;
            }
        },

        async getScheduledEvents(sectionId, fromDate, toDate) {
            this.eventsLoading = true;
            try {
                const response = await apiPost("/sis_api/CourseSectionMeeting/GetScheduledEvents", {
                    sectionId: sectionId || this.selectedSectionId,
                    fromDate: fromDate || this.calendarFromDate,
                    toDate: toDate || this.calendarToDate,
                }, false);
                this.scheduledEvents = response.data?.objects || [];
                return this.scheduledEvents;
            } catch (error) {
                console.error("Error fetching scheduled events:", error);
                this.scheduledEvents = [];
                throw error;
            } finally {
                this.eventsLoading = false;
            }
        },

        async getAvailableCourses(sectionId) {
            this.coursesLoading = true;
            try {
                const response = await apiPost("/sis_api/CourseSectionMeeting/GetAvailableCourses", {
                    sectionId: sectionId || this.selectedSectionId,
                }, false);
                this.availableCourses = response.data?.objects || [];
                return this.availableCourses;
            } catch (error) {
                console.error("Error fetching available courses:", error);
                this.availableCourses = [];
                throw error;
            } finally {
                this.coursesLoading = false;
            }
        },

        async getAvailableInstructors(courseId, periodId, meetingDate) {
            this.instructorsLoading = true;
            try {
                const response = await apiPost("/sis_api/CourseSectionMeeting/GetAvailableInstructors", {
                    courseId,
                    periodId,
                    meetingDate,
                }, false);
                this.availableInstructors = response.data?.objects || [];
                return this.availableInstructors;
            } catch (error) {
                console.error("Error fetching available instructors:", error);
                this.availableInstructors = [];
                throw error;
            } finally {
                this.instructorsLoading = false;
            }
        },

        async getAvailableHalls(periodId, meetingDate) {
            this.hallsLoading = true;
            try {
                const response = await apiPost("/sis_api/CourseSectionMeeting/GetAvailableHalls", {
                    periodId,
                    meetingDate,
                }, false);
                this.availableHalls = response.data?.objects || [];
                return this.availableHalls;
            } catch (error) {
                console.error("Error fetching available halls:", error);
                this.availableHalls = [];
                throw error;
            } finally {
                this.hallsLoading = false;
            }
        },

        async createSchedule(payload) {
            try {
                const response = await apiPost("/sis_api/CourseSectionMeeting/CreateWithCourseId", payload);
                return response.data;
            } catch (error) {
                console.error("Error creating schedule:", error);
                throw error;
            }
        },

        async updateGroupSchedule(payload) {
            try {
                const response = await apiPut("/sis_api/CourseSectionMeeting/UpdateWithCourseId", payload, true);
                return response.data;
            } catch (error) {
                console.error("Error updating schedule:", error);
                throw error;
            }
        },

        async deleteGroupSchedule(id) {
            try {
                const response = await apiDelete(`/sis_api/CourseSectionMeeting/${id}`, {}, true);
                return response.data;
            } catch (error) {
                console.error("Error deleting schedule:", error);
                throw error;
            }
        },

        async getSemesterCalendar(semesterId, fromDate, toDate) {
            try {
                const response = await apiPost("/sis_api/CourseSectionMeeting/GetSemesterCalendar", {
                    semesterId: semesterId,
                    fromDate: fromDate,
                    toDate: toDate,
                }, false);
                return response.data;
            } catch (error) {
                console.error("Error fetching semester calendar:", error);
                throw error;
            }
        },

        async getAllPeriods() {
            try {
                const response = await apiGet("/sis_api/Period");
                this.periods = response.data?.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching all periods:", error);
                this.periods = [];
            }
        },

        // Helper to load all schedule data for the selected section
        async loadScheduleData() {
            if (!this.selectedSectionId || !this.calendarFromDate || !this.calendarToDate) {
                return;
            }

            this.loading = true;
            try {
                await Promise.all([
                    this.getAllPeriods(), // Fetch all periods for row headers
                    this.getAvailablePeriods(), // Fetch available slots (optional context)
                    this.getScheduledEvents(),
                    this.getAvailableCourses(),
                ]);
            } finally {
                this.loading = false;
            }
        },

        // Update calendar date range
        setCalendarDateRange(fromDate, toDate) {
            this.calendarFromDate = fromDate;
            this.calendarToDate = toDate;
        },

        // Set view type
        setCurrentView(view) {
            this.currentView = view;
        },
    },
});
