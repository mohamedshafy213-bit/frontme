import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut } from "@/utilities/fetchApi";

export const useCourseAttendanceStore = defineStore("courseAttendance", {
    state: () => ({
        courseDetails: null,
        attendance: [],
        absenceStatuses: [],
        loading: false,
        attendanceLoading: false,
        // Flag to use dummy data for testing (set to false to use real APIs)
        useDummyData: true,
    }),
    actions: {
        // Dummy data for testing
        getDummyCourseDetails(id) {
            return {
                id: id || 1,
                courseName: "هندسة ميكروويف الرادار",
                name: "هندسة ميكروويف الرادار",
                teacherName: "Dr. Ahmed Hassan",
                teacher: "Dr. Ahmed Hassan",
                date: "2024-01-15",
                periodName: "First Period",
                period: "First Period",
                sectionsAttendant: "Section A, Section B",
                sections: "Section A, Section B",
            };
        },
        getDummyAttendance(id) {
            // All students are Present by default
            return [
                {
                    id: 1,
                    studentName: "Mohammed Ali",
                    studentCode: "STU001",
                    attendanceStatus: "Present",
                    isPresent: true,
                    isAbsent: false,
                    attendanceDate: "2024-01-15",
                    date: "2024-01-15",
                    notes: "",
                },
                {
                    id: 2,
                    studentName: "Fatima Ahmed",
                    studentCode: "STU002",
                    attendanceStatus: "Present",
                    isPresent: true,
                    isAbsent: false,
                    attendanceDate: "2024-01-15",
                    date: "2024-01-15",
                    notes: "",
                },
                {
                    id: 3,
                    studentName: "Omar Ibrahim",
                    studentCode: "STU003",
                    attendanceStatus: "Present",
                    isPresent: true,
                    isAbsent: false,
                    attendanceDate: "2024-01-15",
                    date: "2024-01-15",
                    notes: "",
                },
                {
                    id: 4,
                    studentName: "Sara Mohamed",
                    studentCode: "STU004",
                    attendanceStatus: "Present",
                    isPresent: true,
                    isAbsent: false,
                    attendanceDate: "2024-01-15",
                    date: "2024-01-15",
                    notes: "",
                },
                {
                    id: 5,
                    studentName: "Khalid Abdullah",
                    studentCode: "STU005",
                    attendanceStatus: "Present",
                    isPresent: true,
                    isAbsent: false,
                    attendanceDate: "2024-01-15",
                    date: "2024-01-15",
                    notes: "",
                },
                {
                    id: 6,
                    studentName: "Layla Hassan",
                    studentCode: "STU006",
                    attendanceStatus: "Present",
                    isPresent: true,
                    isAbsent: false,
                    attendanceDate: "2024-01-15",
                    date: "2024-01-15",
                    notes: "",
                },
            ];
        },
        async getCourseAttendanceDetails(id) {
            this.loading = true;
            try {
                // Use dummy data for testing if flag is set
                if (this.useDummyData) {
                    await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate API delay
                    const dummyData = this.getDummyCourseDetails(id);
                    this.courseDetails = dummyData;
                    return dummyData;
                }
                
                // Real API call (uncomment when ready to use real APIs)
                const response = await apiGet(`/sis_api/CourseAttendance/${id}`);
                this.courseDetails = response.data;
                return response.data;
            } catch (error) {
                console.error("Error fetching course attendance details:", error);
                // Fallback to dummy data on error if needed
                if (this.useDummyData) {
                    const dummyData = this.getDummyCourseDetails(id);
                    this.courseDetails = dummyData;
                    return dummyData;
                }
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async getCourseAttendance(id) {
            this.attendanceLoading = true;
            try {
                // Use dummy data for testing if flag is set
                if (this.useDummyData) {
                    await new Promise((resolve) => setTimeout(resolve, 800)); // Simulate API delay
                    const dummyData = this.getDummyAttendance(id);
                    this.attendance = dummyData;
                    return dummyData;
                }
                
                // Real API call (uncomment when ready to use real APIs)
                const response = await apiGet(`/sis_api/CourseAttendance/${id}/attendance`);
                this.attendance = response.data.objects || response.data || [];
                return this.attendance;
            } catch (error) {
                console.error("Error fetching course attendance:", error);
                // Fallback to dummy data on error if needed
                if (this.useDummyData) {
                    const dummyData = this.getDummyAttendance(id);
                    this.attendance = dummyData;
                    return dummyData;
                }
                throw error;
            } finally {
                this.attendanceLoading = false;
            }
        },
        async getAbsenceStatuses() {
            try {
                // Use dummy data for testing if flag is set
                if (this.useDummyData) {
                    await new Promise((resolve) => setTimeout(resolve, 200));
                    this.absenceStatuses = [
                        { id: 1, name: "Excused Absence", is_presence: false },
                        { id: 2, name: "Unexcused Absence", is_presence: false },
                        { id: 3, name: "Late Arrival", is_presence: false },
                        { id: 4, name: "Early Departure", is_presence: false },
                        { id: 5, name: "Present", is_presence: true },
                    ];
                    return this.absenceStatuses;
                }
                
                // Real API call
                const response = await apiGet(`/sis_api/AbsenceStatus`);
                this.absenceStatuses = response.data.objects || response.data || [];
                return this.absenceStatuses;
            } catch (error) {
                console.error("Error fetching absence statuses:", error);
                throw error;
            }
        },
        async saveStudentAttendance(courseId, studentId, attendanceData) {
            try {
                // Use dummy data for testing if flag is set
                if (this.useDummyData) {
                    await new Promise((resolve) => setTimeout(resolve, 300)); // Simulate API delay
                    // Update the attendance in the store
                    const studentIndex = this.attendance.findIndex(s => s.id === studentId);
                    if (studentIndex !== -1) {
                        this.attendance[studentIndex] = {
                            ...this.attendance[studentIndex],
                            ...attendanceData,
                            attendanceStatus: attendanceData.attendanceStatus || (attendanceData.isPresent ? "Present" : "Absent"),
                        };
                    }
                    return { success: true };
                }
                
                // Real API call
                const response = await apiPut(`/sis_api/CourseAttendance/${courseId}/student/${studentId}`, attendanceData);
                // Update local state
                const studentIndex = this.attendance.findIndex(s => s.id === studentId);
                if (studentIndex !== -1) {
                    this.attendance[studentIndex] = {
                        ...this.attendance[studentIndex],
                        ...response.data,
                    };
                }
                return response.data;
            } catch (error) {
                console.error("Error saving student attendance:", error);
                throw error;
            }
        },
    },
});

