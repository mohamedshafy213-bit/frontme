import { defineStore } from "pinia";
import { PersonType } from "../enums";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

export const usePersonStore = defineStore("person", {
    state: () => ({
        // Separate arrays for each person type
        managers: [],
        students: [],
        teachingStaff: [],

        // Separate loading states
        managersLoading: false,
        studentsLoading: false,
        teachingStaffLoading: false,

        // Separate total counts
        managersTotalCount: 0,
        studentsTotalCount: 0,
        teachingStaffTotalCount: 0,

        // Keep existing properties for backward compatibility
        people: [],
        person: null,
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
        personTypes: [
            { id: PersonType.Manager, name: "مدير", nameEn: "Manager" },
            { id: PersonType.Student, name: "طالب", nameEn: "Student" },
            { id: PersonType.TeachingStaff, name: "عضو هيئة تدريس", nameEn: "Teaching Staff" },
        ],
        militaryRanks: [
            { id: 1, name: "جندي", nameEn: "Soldier" },
            { id: 2, name: "ملازم", nameEn: "Lieutenant" },
            { id: 3, name: "نقيب", nameEn: "Captain" },
            { id: 4, name: "رائد", nameEn: "Major" },
        ]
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
        // Initialize with static data (Keep for lookups if needed, but main data from API)
        async initStaticData() {
            // Static lookups can remain or be fetched from specific APIs if available
        },
        // Get paginated people
        async getPeople(page = 1, pageSize = 10, filters = {}) {
            this.loading = true;
            this.page = page;
            this.pageSize = pageSize;
            try {
                // Construct query parameters
                // Using standard query params if applicable, or adapt as needed
                const response = await apiGet("sis_api/Person");
                if (response.data.objects) {
                    // Map the API objects to the structure expected by the UI
                    const mappedPeople = response.data.objects.map(p => {
                        // Construct full name
                        const fullName = [p.firstName, p.middleName, p.lastName].filter(Boolean).join(" ");

                        // Map gender
                        const genderObj = this.genders.find(g => g.id === p.gender);
                        const genderName = genderObj ? genderObj.name : (p.gender === 1 ? "ذكر" : "أنثى");

                        return {
                            ...p,
                            nameAr: fullName, // Use constructed name for nameAr
                            nameEn: fullName, // Fallback for English name
                            phone: p.mobile,
                            genderName: genderName,
                            code: p.nationalId, // Map nationalId to code for compatibility or use nationalId directly
                            // Infer personType if possible, or leave null
                            personTypeName: "", // Missing from API
                            departmentName: "", // Missing from API
                        };
                    });

                    this.people = mappedPeople;
                    this.totalCount = mappedPeople.length; // Or response.totalCount if available separately
                } else {
                    this.people = [];
                    this.totalCount = 0;
                }

                return this.people;
            } catch (error) {
                console.error("Error fetching people:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        // Get people by person type using new API
        async getPeopleByType(personType, page = 1, pageSize = 10) {
            const loadingKey = this.getLoadingKey(personType);
            const dataKey = this.getDataKey(personType);
            const countKey = this.getCountKey(personType);

            this[loadingKey] = true;
            try {
                const response = await apiPost("sis_api/Person/FindByUniversityAndPersonType", {
                    universityId: 2,
                    personType: personType,
                    page: page,
                    pageSize: pageSize
                }, false);

                if (response.data.objects.results) {
                    // Map the API objects to the structure expected by the UI
                    const mappedPeople = response.data.objects.results.map(p => {
                        // Construct full name
                        const fullName = [p.firstName, p.middleName, p.lastName].filter(Boolean).join(" ");

                        // Map gender
                        const genderObj = this.genders.find(g => g.id === p.gender);
                        const genderName = genderObj ? genderObj.name : (p.gender === 1 ? "ذكر" : "أنثى");

                        return {
                            ...p,
                            nameAr: fullName,
                            nameEn: fullName,
                            phone: p.mobile,
                            genderName: genderName,
                            code: p.nationalId,
                            personTypeName: "",
                            departmentName: "",
                        };
                    });

                    this[dataKey] = mappedPeople;
                    this[countKey] = response.data.objects.totalCount || 0;

                    return mappedPeople;
                } else {
                    this[dataKey] = [];
                    this[countKey] = 0;
                    return [];
                }
            } catch (error) {
                console.error(`Error fetching ${personType} people:`, error);
                throw error;
            } finally {
                this[loadingKey] = false;
            }
        },

        // Helper methods to map person type to state keys
        getLoadingKey(personType) {
            const map = {
                [PersonType.Manager]: 'managersLoading',
                [PersonType.Student]: 'studentsLoading',
                [PersonType.TeachingStaff]: 'teachingStaffLoading',
            };
            return map[personType];
        },

        getDataKey(personType) {
            const map = {
                [PersonType.Manager]: 'managers',
                [PersonType.Student]: 'students',
                [PersonType.TeachingStaff]: 'teachingStaff',
            };
            return map[personType];
        },

        getCountKey(personType) {
            const map = {
                [PersonType.Manager]: 'managersTotalCount',
                [PersonType.Student]: 'studentsTotalCount',
                [PersonType.TeachingStaff]: 'teachingStaffTotalCount',
            };
            return map[personType];
        },

        // Convenience methods for each person type
        async getManagers(page = 1, pageSize = 10) {
            return this.getPeopleByType(PersonType.Manager, page, pageSize);
        },

        async getStudents(page = 1, pageSize = 10) {
            return this.getPeopleByType(PersonType.Student, page, pageSize);
        },

        async getTeachingStaff(page = 1, pageSize = 10) {
            return this.getPeopleByType(PersonType.TeachingStaff, page, pageSize);
        },
        // Get single person by ID
        async getPersonById(id) {
            this.loading = true;
            try {
                // Correctly call the API to get person by ID
                const response = await apiGet(`sis_api/Person/${id}`, {}, false);

                // Safety check and logging
                if (response && response.data && response.data.singleObject) {
                    this.person = response.data.singleObject;
                    return this.person;
                }

                console.warn(`getPersonById(${id}): Person not found in response`, response);
                return null;
            } catch (error) {
                console.error("Error fetching person:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        // Add new person
        async addPerson(personData) {
            this.loading = true;
            try {
                // Map to 
                // PersonCreateDto
                // Require: firstName, middleName, lastName, gender, personType, universityId
                const payload = {
                    ...personData,
                    universityId: 2,
                    firstName: personData.firstName || "",
                    middleName: personData.middleName || "",
                    lastName: personData.lastName || "",
                    // Ensure int32 for IDs
                    personType: personData.personType,
                    gender: personData.genderId, // Schema says Gender ref enum, likely int
                };

                // Using generic apiPost
                const response = await apiPost("sis_api/Person", payload);
                if (response) {
                    // Update local state is complex with pagination, better to refresh invalidating cache or similar.
                    // But strictly speaking:
                    this.people.push(response.data || response);
                    this.totalCount++;
                }
                return response;
            } catch (error) {
                console.error("Error adding person:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        // Update person
        async updatePerson(personData) {
            this.loading = true;
            try {
                const payload = {
                    id: personData.id,
                    universityId: 2, // Included just in case, though UpdateDto might not need it if not updatable
                    ...personData,
                    firstName: personData.firstName || "",
                    middleName: personData.middleName || "",
                    lastName: personData.lastName || "",
                    gender: personData.genderId,
                };

                const response = await apiPut("sis_api/Person", payload);
                // Update local
                const index = this.people.findIndex(p => p.id === personData.id);
                if (index !== -1) {
                    this.people[index] = { ...this.people[index], ...response };
                }
                return response;
            } catch (error) {
                console.error("Error updating person:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        // Delete person
        async deletePerson(id) {
            this.loading = true;
            try {
                await apiDelete(`sis_api/Person/${id}`);
                this.people = this.people.filter(p => p.id !== id);
                this.totalCount--;
            } catch (error) {
                console.error("Error deleting person:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
        // Set view type
        setViewType(type) {
            this.viewType = type;
        },

        // Check National ID - returns full person data if found
        async checkNationalId(nationalId) {
            try {
                const response = await apiGet(`sis_api/Person/CheckNationalId/${nationalId}`, {}, false);
                if (response.data.singleObject) {
                    // Person exists
                    return {
                        found: true,
                        person: response.data.singleObject,
                        message: response.data.returnMessage
                    };
                }
                // Person not found
                return {
                    found: false,
                    person: null,
                    message: response.data.returnMessage
                };
            } catch (error) {
                console.error("Error checking national ID", error);
                return {
                    found: false,
                    person: null,
                    message: "Error checking national ID"
                };
            }
        },

        // Create person with new type (register existing person as new type)
        async createPersonWithType(personId, personType) {
            this.loading = true;
            try {
                // First get the existing person data
                const existingPerson = await this.getPersonById(personId);
                if (!existingPerson) {
                    throw new Error("Person not found");
                }

                // Create new person record with the new type
                const payload = {
                    nationalId: existingPerson.nationalId,
                    firstName: existingPerson.firstName,
                    middleName: existingPerson.middleName,
                    lastName: existingPerson.lastName,
                    gender: existingPerson.gender,
                    birthdate: existingPerson.birthdate,
                    email: existingPerson.email,
                    mobile: existingPerson.mobile,
                    address: existingPerson.address,
                    militaryRankId: existingPerson.militaryRankId,
                    personType: personType,
                    universityId: 2,
                };

                const response = await apiPost("sis_api/Person", payload);
                return response;
            } catch (error) {
                console.error("Error creating person with type:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        // Upload Person Image
        async uploadImage(personId, file) {
            this.loading = true;
            try {
                const formData = new FormData();
                formData.append("id", personId);
                formData.append("file", file);

                const response = await apiPost("sis_api/Person/UploadImage", formData);
                return response;
            } catch (error) {
                console.error("Error uploading image:", error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        // Get Person Image
        async getPersonImage(personId) {
            try {
                // This might return a blob or a URL depending on API, assuming it returns the image URL or base64 in a response structure based on swagger
                // Swagger says it returns OK, so likely it returns the image file directly or a URL. 
                // If it returns the file directly, we might need a different handling in fetchApi or here.
                // For now, let's assume it might be used as a src URL if the API serves it directly ?? 
                // Or maybe we use this to fetch and create a local blob URL.
                // Given the swagger definition "/Person/GetImage/{id}", it's a GET. 
                // Let's assume standard behavior for now.
                const response = await apiGet(`sis_api/Person/GetImage/${personId}`, {}, false);
                return response; 
            } catch (error) {
                console.error("Error getting person image:", error);
                // Don't throw, just return null so UI can show placeholder
                return null;
            }
        }
    },
});
