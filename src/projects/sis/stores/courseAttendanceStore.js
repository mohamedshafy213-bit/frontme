import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut } from "@/utilities/fetchApi";
import apiClient from "@/utilities/apiClient";

export const useCourseAttendanceStore = defineStore("courseAttendance", {
    state: () => ({
        courseDetails: null,
        attendance: [],
        absenceStatuses: [],
        loading: false,
        attendanceLoading: false,
    }),
    actions: {
        async getCourseAttendanceDetails(courseSectionMeetingId) {
            this.loading = true;
            try {
                const numericMeetingId = Number(courseSectionMeetingId);
                const response = await apiGet(`/sis_api/AttendancePeriod/GetCourseDataByCourseSectionMeetingId/${numericMeetingId}`);
                const data = response.data.singleObject || response.data;
                this.courseDetails = data;
                return data;
            } catch (error) {
                console.error("Error fetching course attendance details:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        async createAttendancePeriodsForAllStudentEnrollments(courseSectionMeetingId, courseId) {
            this.attendanceLoading = true;
            try {
                const numericMeetingId = Number(courseSectionMeetingId);
                const numericCourseId = Number(courseId);
                // API expects [FromBody] int, so send the raw number value with explicit Content-Type
                const response = await apiClient.post(
                    `/sis_api/AttendancePeriod/CreateAttendancePeriodsForAllStudentEnrollments/${numericMeetingId}`,
                    numericCourseId,
                    {
                        headers: {
                            "Content-Type": "application/json",
                            disableToast: true,
                        },
                    }
                );
                const attendanceList = response.data.objects || [];
                
                // Transform the attendance data to match the component's expected structure
                this.attendance = attendanceList.map(item => ({
                    id: item.id,
                    studentName: item.studentName || item.personName || "-",
                    studentCode: item.studentCode || item.personCode || "-",
                    attendanceStatus: item.isPresent ? "Present" : "Absent",
                    isPresent: item.isPresent || false,
                    isAbsent: !item.isPresent,
                    attendanceDate: item.attendanceDate || item.date || "-",
                    date: item.attendanceDate || item.date || "-",
                    notes: item.comment || item.reason || "",
                    attendanceCodeId: item.attendanceCodeId || null,
                }));
                
                return this.attendance;
            } catch (error) {
                console.error("Error creating attendance periods:", error);
                throw error;
            } finally {
                this.attendanceLoading = false;
            }
        },
        async getAbsenceStatuses() {
            try {
                const response = await apiGet(`/sis_api/AttendancePeriod/GetAllAttendanceCodes`);
                const attendanceCodes = response.data.objects || response.data || [];
                
                // Get current locale from localStorage or default to 'ar'
                const currentLocale = localStorage.getItem("selectedLocale") || "ar";
                
                // Transform the data to match component's expected structure
                this.absenceStatuses = attendanceCodes.map(code => ({
                    id: code.id || code.Id,
                    name: currentLocale === "ar" 
                        ? (code.nameAr || code.NameAr || code.nameEn || code.NameEn || "")
                        : (code.nameEn || code.NameEn || code.nameAr || code.NameAr || ""),
                    nameAr: code.nameAr || code.NameAr || "",
                    nameEn: code.nameEn || code.NameEn || "",
                    isPresence: code.isPresence !== undefined ? code.isPresence : (code.IsPresence !== undefined ? code.IsPresence : false),
                    is_presence: code.isPresence !== undefined ? code.isPresence : (code.IsPresence !== undefined ? code.IsPresence : false),
                }));
                
                return this.absenceStatuses;
            } catch (error) {
                console.error("Error fetching absence statuses:", error);
                throw error;
            }
        },
        async updateAttendanceStatus(attendancePeriodId, attendanceCodeId) {
            try {
                const numericPeriodId = Number(attendancePeriodId);
                const numericCodeId = Number(attendanceCodeId);
                const response = await apiPut(`/sis_api/AttendancePeriod/UpdateAttendanceStatus/${numericPeriodId}?attendanceCodeId=${numericCodeId}`, null, false);
                const updatedData = response.data.singleObject || response.data;
                
                // Update local state
                const studentIndex = this.attendance.findIndex(s => s.id === attendancePeriodId);
                if (studentIndex !== -1) {
                    this.attendance[studentIndex] = {
                        ...this.attendance[studentIndex],
                        isPresent: updatedData.isPresent || false,
                        isAbsent: !updatedData.isPresent,
                        attendanceStatus: updatedData.isPresent ? "Present" : "Absent",
                        attendanceCodeId: updatedData.attendanceCodeId || null,
                    };
                }
                
                return updatedData;
            } catch (error) {
                console.error("Error updating attendance status:", error);
                throw error;
            }
        },
    },
});

