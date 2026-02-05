import { defineStore } from "pinia";
import { apiPost } from "@/utilities/fetchApi";

export const useAcademicLevelResultsStore = defineStore("academicLevelResults", {
    state: () => ({
        // Filter selections
        selectedUniversityId: null,
        selectedAcademicYearId: null,
        selectedAcademicLevelId: null,
        selectedAcademicLevelIterationId: null,
        selectedSemesterId: null,
        selectedSectionId: null,

        // Results data
        results: null,
        loading: false,
        searched: false,

        // Iterations data
        iterations: [],
        iterationsLoading: false,

        // Static mock data for demonstration
        mockResults: {
            meta: {
                collegeName: "كلية الدفاع الجوي",
                department: "قسم النتائج والامتحانات",
                academicYear: "2021/2022",
                title: "نتيجة الامتحان النهائي للفصلين الدراسيين الأول والثاني",
                specialRanking: "ترتيب خاص",
                round: "الدور الأول والثاني",
                level: "السنة الدراسية الرابعة",
            },
            subjectGroups: [
                {
                    id: "summary",
                    name: "الإجمالي",
                    nameEn: "Summary",
                    subjects: [
                        { code: "TOTAL", name: "المجموع", nameEn: "Total", maxScore: 100 },
                        { code: "GPA", name: "المعدل", nameEn: "GPA", maxScore: 4 },
                        { code: "GRADE", name: "التقدير", nameEn: "Grade", maxScore: null },
                        { code: "RESULT", name: "النتيجة", nameEn: "Result", maxScore: null },
                    ],
                },
                {
                    id: "airDefense",
                    name: "مجموعة مواد الدفاع الجوي",
                    nameEn: "Air Defense Subjects",
                    subjects: [
                        { code: "AD101", name: "أنظمة الدفاع الجوي", nameEn: "Air Defense Systems", maxScore: 100 },
                        { code: "AD102", name: "الرادار والإنذار", nameEn: "Radar & Warning", maxScore: 100 },
                        { code: "AD103", name: "التكتيكات", nameEn: "Tactics", maxScore: 100 },
                    ],
                },
                {
                    id: "military",
                    name: "مجموعة المواد العسكرية",
                    nameEn: "Military Subjects",
                    subjects: [
                        { code: "MIL101", name: "القيادة والسيطرة", nameEn: "Command & Control", maxScore: 100 },
                        { code: "MIL102", name: "التخطيط العسكري", nameEn: "Military Planning", maxScore: 100 },
                        { code: "MIL103", name: "اللوائح والقوانين", nameEn: "Regulations & Laws", maxScore: 100 },
                    ],
                },
                {
                    id: "engineering",
                    name: "مجموعة المواد الهندسية",
                    nameEn: "Engineering Subjects",
                    subjects: [
                        { code: "EECY101", name: "إلكترونيات رقمية", nameEn: "Digital Electronics", maxScore: 100 },
                        { code: "EECY102", name: "دوائر كهربائية", nameEn: "Electrical Circuits", maxScore: 100 },
                        { code: "EECY103", name: "الاتصالات", nameEn: "Communications", maxScore: 100 },
                        { code: "HUMN101", name: "اللغة الإنجليزية", nameEn: "English Language", maxScore: 100 },
                        { code: "BUS101", name: "إدارة", nameEn: "Management", maxScore: 100 },
                    ],
                },
            ],
            students: [
                {
                    id: 1,
                    sequence: 1,
                    studentNo: "2021001",
                    rank: "ملازم",
                    nameAr: "محمد علي كمال محمود",
                    nameEn: "Mohamed Ali Kamal Mahmoud",
                    scores: {
                        "EECY101": { numeric: 85, letter: "A" },
                        "EECY102": { numeric: 78, letter: "B+" },
                        "EECY103": { numeric: 92, letter: "A+" },
                        "HUMN101": { numeric: 88, letter: "A" },
                        "BUS101": { numeric: 75, letter: "B" },
                        "MIL101": { numeric: 90, letter: "A" },
                        "MIL102": { numeric: 85, letter: "A" },
                        "MIL103": { numeric: 82, letter: "A-" },
                        "AD101": { numeric: 95, letter: "A+" },
                        "AD102": { numeric: 88, letter: "A" },
                        "AD103": { numeric: 91, letter: "A+" },
                        "TOTAL": { numeric: 2405, letter: null },
                        "GPA": { numeric: 3.65, letter: null },
                        "GRADE": { numeric: null, letter: "A" },
                        "RESULT": { numeric: null, letter: "ناجح" },
                    },
                },
                {
                    id: 2,
                    sequence: 2,
                    studentNo: "2021002",
                    rank: "ملازم",
                    nameAr: "حسام محمود ابراهيم التونى",
                    nameEn: "Hossam Mahmoud Ibrahim El-Touni",
                    scores: {
                        "EECY101": { numeric: 90, letter: "A" },
                        "EECY102": { numeric: 85, letter: "A" },
                        "EECY103": { numeric: 88, letter: "A" },
                        "HUMN101": { numeric: 92, letter: "A+" },
                        "BUS101": { numeric: 78, letter: "B+" },
                        "MIL101": { numeric: 85, letter: "A" },
                        "MIL102": { numeric: 90, letter: "A" },
                        "MIL103": { numeric: 87, letter: "A-" },
                        "AD101": { numeric: null, letter: null, na: true },
                        "AD102": { numeric: null, letter: null, na: true },
                        "AD103": { numeric: null, letter: null, na: true },
                        "TOTAL": { numeric: 2330, letter: null },
                        "GPA": { numeric: 3.58, letter: null },
                        "GRADE": { numeric: null, letter: "A-" },
                        "RESULT": { numeric: null, letter: "ناجح" },
                    },
                },
                {
                    id: 3,
                    sequence: 3,
                    studentNo: "2021003",
                    rank: "ملازم",
                    nameAr: "ابراهيم حسن على محمود",
                    nameEn: "Ibrahim Hassan Ali Mahmoud",
                    scores: {
                        "EECY101": { numeric: 72, letter: "B" },
                        "EECY102": { numeric: 68, letter: "C+" },
                        "EECY103": { numeric: 75, letter: "B" },
                        "HUMN101": { numeric: 80, letter: "B+" },
                        "BUS101": { numeric: 85, letter: "A" },
                        "MIL101": { numeric: 78, letter: "B+" },
                        "MIL102": { numeric: 82, letter: "A-" },
                        "MIL103": { numeric: 76, letter: "B+" },
                        "AD101": { numeric: 88, letter: "A" },
                        "AD102": { numeric: 85, letter: "A" },
                        "AD103": { numeric: 80, letter: "B+" },
                        "TOTAL": { numeric: 2070, letter: null },
                        "GPA": { numeric: 3.19, letter: null },
                        "GRADE": { numeric: null, letter: "B+" },
                        "RESULT": { numeric: null, letter: "ناجح" },
                    },
                },
                {
                    id: 4,
                    sequence: 4,
                    studentNo: "2021004",
                    rank: "ملازم",
                    nameAr: "محمد مكرم كرم البحيرى",
                    nameEn: "Mohamed Mokram Karam El-Beheiry",
                    scores: {
                        "EECY101": { numeric: 65, letter: "C" },
                        "EECY102": { numeric: 70, letter: "C+" },
                        "EECY103": { numeric: 68, letter: "C+" },
                        "HUMN101": { numeric: 72, letter: "B" },
                        "BUS101": { numeric: 75, letter: "B" },
                        "MIL101": { numeric: 80, letter: "B+" },
                        "MIL102": { numeric: 78, letter: "B+" },
                        "MIL103": { numeric: 82, letter: "A-" },
                        "AD101": { numeric: 85, letter: "A" },
                        "AD102": { numeric: 80, letter: "B+" },
                        "AD103": { numeric: 78, letter: "B+" },
                        "TOTAL": { numeric: 2261, letter: null },
                        "GPA": { numeric: 2.87, letter: null },
                        "GRADE": { numeric: null, letter: "B" },
                        "RESULT": { numeric: null, letter: "ناجح" },
                    },
                },
            ],
        },
    }),
    actions: {
        async searchResults() {
            this.loading = true;
            this.searched = true;
            try {
                // Prepare payload according to API specification
                const payload = {
                    UniversityId: this.selectedUniversityId,
                    AcademicYearId: this.selectedAcademicYearId,
                    AcademicLevelId: this.selectedAcademicLevelId,
                    AcademicLevelIterationId: this.selectedAcademicLevelIterationId,
                    SemesterId: this.selectedSemesterId || null,
                    SectionId: this.selectedSectionId || null,
                };

                // Make API call
                const response = await apiPost("/sis_api/FinalGrade/ByFilter", payload, false);
                
                // Extract singleObject from response
                if (response.data?.singleObject) {
                    this.results = response.data.singleObject;
                } else {
                    // Fallback: if response structure is different, use the whole response
                    this.results = response.data;
                }
            } catch (error) {
                console.error("Error fetching results:", error);
                this.results = null;
                throw error;
            } finally {
                this.loading = false;
            }
        },
        clearResults() {
            this.results = null;
            this.searched = false;
        },
        async getIterations() {
            // Only fetch if both university and academic level are selected
            if (!this.selectedUniversityId || !this.selectedAcademicLevelId) {
                this.iterations = [];
                return;
            }

            this.iterationsLoading = true;
            try {
                const response = await apiPost("/sis_api/AcademicLevelIteration/ByAcademicLevel", {
                    academicLevelId: this.selectedAcademicLevelId,
                    universityId: this.selectedUniversityId,
                }, false);
                
                this.iterations = response.data.objects || response.data || [];
            } catch (error) {
                console.error("Error fetching iterations:", error);
                this.iterations = [];
                throw error;
            } finally {
                this.iterationsLoading = false;
            }
        },
        resetFilters() {
            this.selectedUniversityId = null;
            this.selectedAcademicYearId = null;
            this.selectedAcademicLevelId = null;
            this.selectedAcademicLevelIterationId = null;
            this.selectedSemesterId = null;
            this.selectedSectionId = null;
            this.iterations = [];
            this.clearResults();
        },
    },
});
