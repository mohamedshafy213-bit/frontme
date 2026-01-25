import { defineStore } from "pinia";

export const useStudentsStore = defineStore("students", {
    state: () => ({
        students: [],
        student: null,
        loading: false,
        page: 1,
        pageSize: 10,
        totalCount: 0,
        viewType: "grid", // 'grid' or 'card'
        // Lookups (static for now)
        nationalities: [
            { id: 1, name: "مصري", nameEn: "Egyptian" },
            { id: 2, name: "سعودي", nameEn: "Saudi" },
            { id: 3, name: "إماراتي", nameEn: "Emirati" },
            { id: 4, name: "أردني", nameEn: "Jordanian" },
            { id: 5, name: "سوري", nameEn: "Syrian" },
        ],
        genders: [
            { id: 1, name: "ذكر", nameEn: "Male" },
            { id: 2, name: "أنثى", nameEn: "Female" },
        ],
        maritalStatuses: [
            { id: 1, name: "أعزب", nameEn: "Single" },
            { id: 2, name: "متزوج", nameEn: "Married" },
            { id: 3, name: "مطلق", nameEn: "Divorced" },
            { id: 4, name: "أرمل", nameEn: "Widowed" },
        ],
        bloodTypes: [
            { id: 1, name: "A+" },
            { id: 2, name: "A-" },
            { id: 3, name: "B+" },
            { id: 4, name: "B-" },
            { id: 5, name: "AB+" },
            { id: 6, name: "AB-" },
            { id: 7, name: "O+" },
            { id: 8, name: "O-" },
        ],
        religions: [
            { id: 1, name: "مسلم", nameEn: "Muslim" },
            { id: 2, name: "مسيحي", nameEn: "Christian" },
        ],
        academicStatuses: [
            { id: 1, name: "نشط", nameEn: "Active" },
            { id: 2, name: "موقوف", nameEn: "Suspended" },
            { id: 3, name: "متخرج", nameEn: "Graduated" },
            { id: 4, name: "منسحب", nameEn: "Withdrawn" },
        ],
        academicLevels: [
            { id: 1, name: "السنة الأولى", nameEn: "First Year" },
            { id: 2, name: "السنة الثانية", nameEn: "Second Year" },
            { id: 3, name: "السنة الثالثة", nameEn: "Third Year" },
            { id: 4, name: "السنة الرابعة", nameEn: "Fourth Year" },
            { id: 5, name: "السنة الخامسة", nameEn: "Fifth Year" },
        ],
        departments: [
            { id: 1, name: "علوم الحاسب", nameEn: "Computer Science" },
            { id: 2, name: "الهندسة المدنية", nameEn: "Civil Engineering" },
            { id: 3, name: "الطب البشري", nameEn: "Medicine" },
            { id: 4, name: "إدارة الأعمال", nameEn: "Business Administration" },
            { id: 5, name: "الصيدلة", nameEn: "Pharmacy" },
        ],
        governorates: [
            { id: 1, name: "القاهرة", nameEn: "Cairo" },
            { id: 2, name: "الجيزة", nameEn: "Giza" },
            { id: 3, name: "الإسكندرية", nameEn: "Alexandria" },
            { id: 4, name: "الدقهلية", nameEn: "Dakahlia" },
            { id: 5, name: "الشرقية", nameEn: "Sharqia" },
        ],
        relationships: [
            { id: 1, name: "أب", nameEn: "Father" },
            { id: 2, name: "أم", nameEn: "Mother" },
            { id: 3, name: "أخ", nameEn: "Brother" },
            { id: 4, name: "أخت", nameEn: "Sister" },
            { id: 5, name: "عم/خال", nameEn: "Uncle" },
            { id: 6, name: "آخر", nameEn: "Other" },
        ],
    }),
    getters: {
        getPaginator() {
            return {
                page: this.page,
                pageSize: this.pageSize,
                totalCount: this.totalCount,
            };
        },
    },
    actions: {
        // Initialize with static data
        async initStaticData() {
            this.loading = true;
            try {
                // Static student data for development
                this.students = [
                    {
                        id: 1,
                        studentCode: "STU-2024-001",
                        nameAr: "أحمد محمد علي",
                        nameEn: "Ahmed Mohamed Ali",
                        nationalId: "29901011234567",
                        birthDate: "1999-01-01",
                        genderId: 1,
                        genderName: "ذكر",
                        nationalityId: 1,
                        nationalityName: "مصري",
                        religionId: 1,
                        bloodTypeId: 7,
                        maritalStatusId: 1,
                        phone: "01012345678",
                        email: "ahmed.mohamed@email.com",
                        address: "15 شارع النيل، القاهرة",
                        governorateId: 1,
                        governorateName: "القاهرة",
                        imageUrl: null,
                        // Academic
                        enrollmentDate: "2022-09-01",
                        departmentId: 1,
                        departmentName: "علوم الحاسب",
                        academicLevelId: 3,
                        academicLevelName: "السنة الثالثة",
                        gpa: 3.45,
                        academicStatusId: 1,
                        academicStatusName: "نشط",
                        // Guardian
                        guardianName: "محمد علي أحمد",
                        guardianRelationshipId: 1,
                        guardianRelationshipName: "أب",
                        guardianPhone: "01098765432",
                        guardianNationalId: "26501011234567",
                        guardianAddress: "15 شارع النيل، القاهرة",
                        emergencyContact: "01111111111",
                        // Additional
                        notes: "",
                        specialNeeds: false,
                        previousEducation: "الثانوية العامة - 95%",
                    },
                    {
                        id: 2,
                        studentCode: "STU-2024-002",
                        nameAr: "فاطمة أحمد حسن",
                        nameEn: "Fatma Ahmed Hassan",
                        nationalId: "30001151234567",
                        birthDate: "2000-01-15",
                        genderId: 2,
                        genderName: "أنثى",
                        nationalityId: 1,
                        nationalityName: "مصري",
                        religionId: 1,
                        bloodTypeId: 1,
                        maritalStatusId: 1,
                        phone: "01123456789",
                        email: "fatma.ahmed@email.com",
                        address: "25 شارع الهرم، الجيزة",
                        governorateId: 2,
                        governorateName: "الجيزة",
                        imageUrl: null,
                        // Academic
                        enrollmentDate: "2023-09-01",
                        departmentId: 3,
                        departmentName: "الطب البشري",
                        academicLevelId: 2,
                        academicLevelName: "السنة الثانية",
                        gpa: 3.85,
                        academicStatusId: 1,
                        academicStatusName: "نشط",
                        // Guardian
                        guardianName: "أحمد حسن محمود",
                        guardianRelationshipId: 1,
                        guardianRelationshipName: "أب",
                        guardianPhone: "01087654321",
                        guardianNationalId: "27001011234567",
                        guardianAddress: "25 شارع الهرم، الجيزة",
                        emergencyContact: "01222222222",
                        // Additional
                        notes: "طالبة متفوقة",
                        specialNeeds: false,
                        previousEducation: "الثانوية العامة - 98%",
                    },
                    {
                        id: 3,
                        studentCode: "STU-2024-003",
                        nameAr: "عمر خالد السيد",
                        nameEn: "Omar Khaled ElSayed",
                        nationalId: "29805201234567",
                        birthDate: "1998-05-20",
                        genderId: 1,
                        genderName: "ذكر",
                        nationalityId: 1,
                        nationalityName: "مصري",
                        religionId: 1,
                        bloodTypeId: 3,
                        maritalStatusId: 2,
                        phone: "01234567890",
                        email: "omar.khaled@email.com",
                        address: "10 شارع فوزي، الإسكندرية",
                        governorateId: 3,
                        governorateName: "الإسكندرية",
                        imageUrl: null,
                        // Academic
                        enrollmentDate: "2020-09-01",
                        departmentId: 2,
                        departmentName: "الهندسة المدنية",
                        academicLevelId: 5,
                        academicLevelName: "السنة الخامسة",
                        gpa: 3.20,
                        academicStatusId: 1,
                        academicStatusName: "نشط",
                        // Guardian
                        guardianName: "خالد السيد محمد",
                        guardianRelationshipId: 1,
                        guardianRelationshipName: "أب",
                        guardianPhone: "01076543210",
                        guardianNationalId: "26805201234567",
                        guardianAddress: "10 شارع فوزي، الإسكندرية",
                        emergencyContact: "01333333333",
                        // Additional
                        notes: "",
                        specialNeeds: false,
                        previousEducation: "الثانوية العامة - 90%",
                    },
                    {
                        id: 4,
                        studentCode: "STU-2024-004",
                        nameAr: "مريم إبراهيم عبدالله",
                        nameEn: "Mariam Ibrahim Abdullah",
                        nationalId: "30106101234567",
                        birthDate: "2001-06-10",
                        genderId: 2,
                        genderName: "أنثى",
                        nationalityId: 1,
                        nationalityName: "مصري",
                        religionId: 2,
                        bloodTypeId: 5,
                        maritalStatusId: 1,
                        phone: "01056789012",
                        email: "mariam.ibrahim@email.com",
                        address: "5 شارع الجمهورية، الدقهلية",
                        governorateId: 4,
                        governorateName: "الدقهلية",
                        imageUrl: null,
                        // Academic
                        enrollmentDate: "2023-09-01",
                        departmentId: 5,
                        departmentName: "الصيدلة",
                        academicLevelId: 2,
                        academicLevelName: "السنة الثانية",
                        gpa: 3.65,
                        academicStatusId: 1,
                        academicStatusName: "نشط",
                        // Guardian
                        guardianName: "إبراهيم عبدالله سعيد",
                        guardianRelationshipId: 1,
                        guardianRelationshipName: "أب",
                        guardianPhone: "01065432109",
                        guardianNationalId: "27106101234567",
                        guardianAddress: "5 شارع الجمهورية، الدقهلية",
                        emergencyContact: "01444444444",
                        // Additional
                        notes: "",
                        specialNeeds: false,
                        previousEducation: "الثانوية العامة - 93%",
                    },
                    {
                        id: 5,
                        studentCode: "STU-2024-005",
                        nameAr: "يوسف محمود سالم",
                        nameEn: "Youssef Mahmoud Salem",
                        nationalId: "30203151234567",
                        birthDate: "2002-03-15",
                        genderId: 1,
                        genderName: "ذكر",
                        nationalityId: 1,
                        nationalityName: "مصري",
                        religionId: 1,
                        bloodTypeId: 2,
                        maritalStatusId: 1,
                        phone: "01167890123",
                        email: "youssef.mahmoud@email.com",
                        address: "30 شارع السلام، الشرقية",
                        governorateId: 5,
                        governorateName: "الشرقية",
                        imageUrl: null,
                        // Academic
                        enrollmentDate: "2024-09-01",
                        departmentId: 4,
                        departmentName: "إدارة الأعمال",
                        academicLevelId: 1,
                        academicLevelName: "السنة الأولى",
                        gpa: 0,
                        academicStatusId: 1,
                        academicStatusName: "نشط",
                        // Guardian
                        guardianName: "محمود سالم أحمد",
                        guardianRelationshipId: 1,
                        guardianRelationshipName: "أب",
                        guardianPhone: "01054321098",
                        guardianNationalId: "27203151234567",
                        guardianAddress: "30 شارع السلام، الشرقية",
                        emergencyContact: "01555555555",
                        // Additional
                        notes: "طالب مستجد",
                        specialNeeds: false,
                        previousEducation: "الثانوية العامة - 88%",
                    },
                ];
                this.totalCount = this.students.length;
            } finally {
                this.loading = false;
            }
        },
        // Get paginated students
        async getStudents(pageNum = 1, pageSizeNum = 10) {
            this.loading = true;
            this.page = pageNum;
            this.pageSize = pageSizeNum;
            try {
                // TODO: Replace with API call when ready
                // const response = await apiGet(`/Student?page=${pageNum}&pageSize=${pageSizeNum}`);
                // this.students = response.data.data || [];
                // this.totalCount = response.data.totalCount || 0;
                
                // For now, return static data
                await this.initStaticData();
            } catch (error) {
                console.error("Error fetching students:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        // Get single student by ID
        async getStudentById(id) {
            try {
                // TODO: Replace with API call when ready
                // const response = await apiGet(`/Student/${id}`);
                // this.student = response.data;
                
                // For now, find from static data
                this.student = this.students.find(s => s.id === id) || null;
                return this.student;
            } catch (error) {
                console.error("Error fetching student:", error);
                throw error;
            }
        },
        // Add new student
        async addStudent(studentData) {
            try {
                // TODO: Replace with API call when ready
                // const response = await apiPost("/Student", studentData);
                // await this.getStudents();
                // return response.data;
                
                // For now, add to static data
                const newStudent = {
                    id: this.students.length + 1,
                    studentCode: `STU-2024-${String(this.students.length + 1).padStart(3, '0')}`,
                    ...studentData,
                };
                this.students.push(newStudent);
                this.totalCount = this.students.length;
                return newStudent;
            } catch (error) {
                console.error("Error adding student:", error);
                throw error;
            }
        },
        // Update student
        async updateStudent(studentData) {
            try {
                // TODO: Replace with API call when ready
                // const response = await apiPut("/Student", studentData);
                // await this.getStudents();
                // return response.data;
                
                // For now, update static data
                const index = this.students.findIndex(s => s.id === studentData.id);
                if (index !== -1) {
                    this.students[index] = { ...this.students[index], ...studentData };
                }
                return studentData;
            } catch (error) {
                console.error("Error updating student:", error);
                throw error;
            }
        },
        // Delete student
        async deleteStudent(id) {
            try {
                // TODO: Replace with API call when ready
                // const response = await apiDelete(`/Student/${id}`);
                // await this.getStudents();
                // return response.data;
                
                // For now, remove from static data
                this.students = this.students.filter(s => s.id !== id);
                this.totalCount = this.students.length;
            } catch (error) {
                console.error("Error deleting student:", error);
                throw error;
            }
        },
        // Set view type
        setViewType(type) {
            this.viewType = type;
        },
    },
});
