const routes = [
    {
        path: "dashboard",
        name: "SIS Dashboard",
        component: () => import("./pages/dashboard/AdminDashboard.vue"),
    },
    {
        path: "admin-dashboard",
        name: "Admin Dashboard",
        component: () => import("./pages/dashboard/AdminDashboard.vue"),
    },
    {
        path: "institute-dashboard",
        name: "Institute Dashboard",
        component: () => import("./pages/dashboards/InstituteDashboard.vue"),
    },
    {
        path: "audit-dashboard",
        name: "Audit Dashboard",
        component: () => import("./pages/dashboards/AuditDashboard.vue"),
    },
    {
        path: "teacher-dashboard",
        name: "Teacher Dashboard",
        component: () => import("./pages/dashboard/TeacherDashboard.vue"),
    },
    {
        path: "teacher-dashboard2",
        name: "Teacher Dashboard 2",
        component: () => import("./pages/dashboard/TeacherDashboard2.vue"),
    },
    {
        path: "student-dashboard",
        name: "Student Dashboard",
        component: () => import("./pages/dashboard/StudentDashboard.vue"),
    },
    {
        path: "student-landing-page",
        name: "Student Landing Page",
        component: () => import("./pages/dashboard/StudentLandingPage.vue"),
    },
    {
        path: "professor-landing-page",
        name: "Professor Landing Page",
        component: () => import("./pages/dashboard/ProfessorLandingPage.vue"),
    },
    {
        path: "admin-landing-page",
        name: "Admin Landing Page",
        component: () => import("./pages/dashboard/AdminLandingPage.vue"),
    },
    {
        path: "academic-years",
        name: "Academic Years",
        component: () => import("./pages/academicYears/academicYearsPage.vue"),
    },
    {
        path: "academic-levels-configuration",
        name: "Academic Levels Configuration",
        component: () => import("./pages/academicLevel/AcademicLevelPage.vue"),
    },
    {
        path: "academic-levels-simple",
        name: "Academic Levels Simple",
        component: () => import("./pages/academicLevelsSimple/academicLevelsSimplePage.vue"),
    },
    {
        path: "grade-scales",
        name: "Grade Scales",
        component: () => import("./pages/gradeScales/gradeScalesPage.vue"),
    },
    {
        path: "rooms",
        name: "Rooms",
        component: () => import("./pages/rooms/roomsPage.vue"),
    },
    {
        path: "enrollment-types",
        name: "Enrollment Types",
        component: () => import("./pages/enrollmentTypes/enrollmentTypesPage.vue"),
    },
    {
        path: "sections",
        name: "Sections",
        component: () => import("./pages/sections/sectionsPage.vue"),
    },
    {
        path: "periods",
        name: "Periods",
        component: () => import("./pages/periods/periodsPage.vue"),
    },
    {
        path: "course-categories",
        name: "Course Categories",
        component: () => import("./pages/courseCategories/courseCategoriesPage.vue"),
    },
    {
        path: "course-types",
        name: "Course Types",
        component: () => import("./pages/courseTypes/courseTypesPage.vue"),
    },
    {
        path: "warning-rules",
        name: "Warning Rules",
        component: () => import("./pages/warnings/WarningRulesPage.vue"),
    },
    {
        path: "student-warnings",
        name: "Student Warnings",
        component: () => import("./pages/warnings/StudentWarningsPage.vue"),
    },
    {
        path: "degree-divisions",
        name: "Degree Divisions",
        component: () => import("./pages/degreeDivisions/degreeDivisionsPage.vue"),
    },
    {
        path: "courses",
        name: "Courses",
        component: () => import("./pages/courses/coursesPage.vue"),
    },
    {
        path: "current-courses",
        name: "Current Courses",
        component: () => import("./pages/courses/coursesPage.vue"),
    },
    {
        path: "current-courses/:courseId",
        name: "Current Course Details",
        component: () => import("./pages/courses/courseDetails.vue"),
    },
    {
        path: "courses/:courseId",
        name: "Course Details",
        component: () => import("./pages/courses/courseDetails/generalDetails.vue"),
    },
    {
        path: "course-attendance/:courseId",
        name: "Course Attendance",
        component: () => import("./pages/courseAttendance/courseAttendance.vue"),
    },
    {
        path: "academic-level-results",
        name: "Academic Level Results",
        component: () => import("./pages/academicLevelResults/AcademicLevelResultsPage.vue"),
    },
    {
        path: "academic-levels",
        name: "Academic Levels",
        component: () => import("./pages/academicLevelsSimple/academicLevelsSimplePage.vue"),
    },
    {
        path: "course-grade-analysis",
        name: "Course Grade Analysis",
        component: () => import("./pages/courseGradeAnalysis/CourseGradeAnalysisPage.vue"),
    },
    {
        path: "exam-results-analysis",
        name: "Exam Results Analysis",
        component: () => import("./pages/examResultsAnalysis/ExamResultsAnalysisPage.vue"),
    },
    {
        path: "attendance-discipline-grades",
        name: "Attendance Discipline Grades",
        component: () => import("./pages/attendanceDisciplineGrades/AttendanceDisciplineGradesPage.vue"),
    },
    {
        path: "calendar",
        name: "Calendar",
        component: () => import("./pages/calendar/calendarPage.vue"),
    },
    {
        path: "lecture-schedule",
        name: "Lecture Schedule",
        component: () => import("./pages/courses/lectureSchedulePage.vue"),
    },
    {
        path: "group-schedule",
        name: "Group Schedule",
        component: () => import("./pages/groupSchedule/GroupSchedulePage.vue"),
    },
    {
        path: "fitness-age-stages",
        name: "Fitness Age Stages",
        component: () => import("./pages/fitness/FitnessAgeStagesPage.vue"),
    },
    {
        path: "fitness-exercises",
        name: "Fitness Exercises",
        component: () => import("./pages/fitness/FitnessExercisesPage.vue"),
    },
    {
        path: "fitness-exercise-evaluations",
        name: "Fitness Exercise Evaluations",
        component: () => import("./pages/fitness/FitnessExerciseEvaluationsPage.vue"),
    },
    {
        path: "admin-master-dashboard",
        name: "SIS Admin Master Dashboard",
        component: () => import("./pages/dashboard/SisAdminMasterDashboard.vue"),
    },
    {
        path: "students/bulk-upload",
        name: "Student Bulk Upload",
        component: () => import("./pages/BulkUpload/PersonBulkUploadPage.vue"),
    },
    {
        path: "academic-regulations2",
        name: "Academic Regulations 2",
        component: () => import("./pages/academicRegulations/AcademicRegulationsPage.vue"),
    },
    // {
    //     path: "pass-fail-regulations",
    //     name: "Pass/Fail Regulations",
    //     component: () => import("./pages/passFailRegulation/PassFailRegulationsPage.vue"),
    // },
    {
        path: "college-regulation-management/:regulationId",
        name: "College Regulation Management",
        component: () => import("./pages/passFailRegulation/CollegeRegulationManagementPage.vue"),
    },
    {
        path: "academic-regulations",
        name: "Academic Regulations",
        component: () => import("./pages/passFailRegulation/PassFailRegulationsPage.vue"),
    },
];

export default routes;
