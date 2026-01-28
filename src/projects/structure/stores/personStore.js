import { defineStore } from "pinia";
import { PersonType } from "../enums";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi";

export const usePersonStore = defineStore("person", {
    state: () => ({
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
            { id: PersonType.Employee, name: "موظف", nameEn: "Employee" },
            { id: PersonType.Student, name: "طالب", nameEn: "Student" },
            { id: PersonType.Instructor, name: "محاضر", nameEn: "Instructor" },
            { id: PersonType.Instructor, name: "محاضر", nameEn: "Instructor" },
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
                const response = await apiGet("/Person"); 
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
        // Get single person by ID
        async getPersonById(id) {
            this.loading = true;
            try {
                // Should be apiGet(`/Person/${id}`) but Swagger only shows DELETE /Person/{id} ? 
                // Wait, typically GET /Person/{id} exists. 
                // The implementation plan note said: "Confirmed /Person/{id} only supports DELETE. Will implement client-side lookup".
                // So we stick to finding in `people` list or fetching all.
                
                let person = this.people.find(p => p.id === id);
                if (!person) {
                     await this.getPeople();
                     person = this.people.find(p => p.id === id);
                }
                this.person = person;
                return this.person;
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
                // Map to PersonCreateDto
                // Require: firstName, middleName, lastName (split nameAr?), gender, personType, universityId
                // Require: firstName, middleName, lastName, gender, personType, universityId
                const payload = {
                    ...personData,
                    universityId: 2,
                     firstName: personData.firstName || "",
                     middleName: personData.middleName || "",
                     lastName: personData.lastName || "",
                     // Ensure int32 for IDs
                     personType: personData.personTypeId,
                     gender: personData.genderId, // Schema says Gender ref enum, likely int
                };
                
                // Using generic apiPost
                const response = await apiPost("/Person", payload);
                if(response) {
                     // Update local state
                     this.people.push(response); 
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
                 
                const response = await apiPut("/Person", payload);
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
                await apiDelete(`/Person/${id}`);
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

        // Check National ID
        async checkNationalId(nationalId) {
             try {
                const response = await apiGet(`/Person/CheckNationalId/${nationalId}`);
                if ( response.data.singleObject) {
                    return false;
                }
                return true; 
             } catch (error) {
                console.error("Error checking national ID", error);
                return false; 
             }
        },
    },
});
