export default {
  en: {
    // ✅ Global keys used directly مثل t('actions')
    actions: "Actions",

    // ✅ Common global keys used directly مثل t('description')
    description: "Description",

    // ================== Administrative Assignment ==================
    administrativeAssignment: {
      // ================== GENERAL ==================
      administrativeAssignment: "Administrative Assignment",
      administrativeAssignments: "Administrative Assignment Management",
      noData: "No data available",
      noDataDescription: "There is no data registered in the system",

      add: "Add",
      edit: "Edit",
      delete: "Delete",
      view: "View",
      save: "Save",
      cancel: "Cancel",
      confirm: "Confirm",

      isActive: "Active",
      active: "Active",
      inactive: "Inactive",

      expandAll: "Expand All",
      collapseAll: "Collapse All",

      // ================== BUILDINGS ==================
      buildings: "Buildings",
      building: "Building",
      building1: "The Building",
      addBuilding: "Add Building",
      addBuildingSubtitle: "Add a new building",
      editBuilding: "Edit Building",
      editBuildingSubtitle: "Edit an existing building",
      noBuildings: "No buildings found",
      noBuildingsDescription: "No buildings have been added yet",

      buildingName: "Building Name",
      buildingCode: "Building Code",
      buildingDescription: "Building Description",

      // ================== FLOORS ==================
      floors: "Floors",
      floor: "Floor",
      floor1: "The Floor",
      addFloor: "Add Floor",
      addFloorSubtitle: "Add a new floor under the building",
      editFloor: "Edit Floor",
      editFloorSubtitle: "Edit an existing floor",
      noFloors: "No floors found",
      noFloorsDescription: "No floors have been added to this building",

      floorName: "Floor Name",
      floorCode: "Floor Code",
      floorDescription: "Floor Description",

      // ================== ROOMS ==================
      rooms: "Rooms",
      room: "Room",
      room1: "The Room",
      addRoom: "Add Room",
      addRoomSubtitle: "Add a new room under the floor",
      editRoom: "Edit Room",
      editRoomSubtitle: "Edit an existing room",
      noRooms: "No rooms found",
      noRoomsDescription: "No rooms have been added to this floor",

      roomTitle: "Room Title",
      roomCode: "Room Code",
      capacity: "Capacity",

      // ================== VALIDATION & MESSAGES ==================
      requiredField: "This field is required",
      confirmDelete: "Are you sure you want to delete?",
      deleteSuccess: "Deleted successfully",
      saveSuccess: "Saved successfully",
      updateSuccess: "Updated successfully",
      operationFailed: "Operation failed, please try again",
    },

    // ✅ Military Housing keys used directly مثل t('militaryHousing.addBattalion')
    militaryHousing: {
      // ================== GENERAL ==================
      militaryHousing: "Military Housing",
      militaryHousings: "Military Housing Management",
      noData: "No data available",
      noDataDescription: "There is no data registered in the system",

      add: "Add",
      edit: "Edit",
      delete: "Delete",
      view: "View",
      save: "Save",
      cancel: "Cancel",
      confirm: "Confirm",

      isActive: "Active",
      active: "Active",
      inactive: "Inactive",

      expandAll: "Expand All",
      collapseAll: "Collapse All",

      // ================== BATTALIONS ==================
      battalions: "Battalions",
      battalion: "Battalion",
      battalion1: "The Battalion",
      addBattalion: "Add Battalion",
      addBattalionSubtitle: "Add a new battalion to military housing",
      editBattalion: "Edit Battalion",
      editBattalionSubtitle: "Edit an existing battalion",
      noBattalions: "No battalions found",
      noBattalionsDescription: "No battalions have been added yet",

      battalionName: "Battalion Name",
      battalionCode: "Battalion Code",
      battalionCommander: "Battalion Commander",
      battalionDescription: "Battalion Description",

      // ================== COMPANIES ==================
      companies: "Companies",
      company: "Company",
      company1: "The Company",
      addCompany: "Add Company",
      addCompanySubtitle: "Add a new company under the battalion",
      editCompany: "Edit Company",
      editCompanySubtitle: "Edit an existing company",
      noCompanies: "No companies found",
      noCompaniesDescription: "No companies have been added to this battalion",

      companyName: "Company Name",
      companyCode: "Company Code",
      companyCommander: "Company Commander",
      companyDescription: "Company Description",

      // ================== PLATOONS ==================
      platoons: "Platoons",
      platoon: "Platoon",
      platoon1: "The Platoon",
      addPlatoon: "Add Platoon",
      addPlatoonSubtitle: "Add a new platoon under the company",
      editPlatoon: "Edit Platoon",
      editPlatoonSubtitle: "Edit an existing platoon",
      noPlatoons: "No platoons found",
      noPlatoonsDescription: "No platoons have been added to this company",

      platoonName: "Platoon Name",
      platoonCode: "Platoon Code",
      platoonLeader: "Platoon Leader",
      platoonDescription: "Platoon Description",

      // ================== ROOMS / UNITS ==================
      rooms: "Rooms",
      room: "Room",
      addRoom: "Add Room",
      addRoomSubtitle: "Add a new room to the platoon",
      editRoom: "Edit Room",
      editRoomSubtitle: "Edit an existing room",
      noRooms: "No rooms found",
      noRoomsDescription: "No rooms have been added to this platoon",

      roomNumber: "Room Number",
      floorNumber: "Floor Number",
      capacity: "Capacity",
      availableBeds: "Available Beds",
      roomStatus: "Room Status",

      // ================== RESIDENTS / SOLDIERS ==================
      residents: "Residents",
      resident: "Resident",
      addResident: "Add Resident",
      addResidentSubtitle: "Add a new resident to military housing",
      editResident: "Edit Resident",
      editResidentSubtitle: "Edit resident information",
      noResidents: "No residents found",
      noResidentsDescription: "No residents are assigned to this unit",

      militaryNumber: "Military Number",
      nationalId: "National ID",
      rank: "Rank",
      fullName: "Full Name",
      phoneNumber: "Phone Number",
      assignmentDate: "Assignment Date",
      releaseDate: "Release Date",

      // ================== VALIDATION & MESSAGES ==================
      requiredField: "This field is required",
      confirmDelete: "Are you sure you want to delete?",
      deleteSuccess: "Deleted successfully",
      saveSuccess: "Saved successfully",
      updateSuccess: "Updated successfully",
      operationFailed: "Operation failed, please try again",
    },

    // ================== EXISTING (keep your current structure) ==================
    structure: {
      personTypeOptions: {
        employee: "Employee",
        student: "Student",
      },
      genderOptions: {
        male: "Male",
        female: "Female",
      },
      person: {
        title: "Person Management",
        searchPlaceholder: "Search by Name, Code, Phone, or National ID",
        noPeople: "No People Found",
        noPeopleDescription: "There are no people matching your criteria.",
        addPerson: "Add Person",
        editPerson: "Edit Person",
        savePerson: "Save",
        nationalId: "National ID",
        saveAndAddNew: "Save & Add New",
        personalData: "Personal Data",
        academicData: "Academic Data",
        guardianData: "Guardian Data",
        additionalData: "Additional Data",
        code: "Code",
        name: "Name",
        firstName: "First Name",
        middleName: "Middle Name",
        lastName: "Last Name",
        type: "Type",
        phone: "Phone",
        gender: "Gender",
        view: "View",
        cardView: "Card View",
        gridView: "List View",
        deleteConfirmTitle: "Confirm Delete",
        deleteConfirmMessage: "Are you sure you want to delete {name}?",
        filterByType: "Filter by Type",
        person: "Person",
        personType: "Person Type",
        militaryRank: "Military Rank",
        idAlreadyExists: "National ID is already registered",
        back: "Back",
        checkDialog: {
          title: "National ID Check",
          check: "Check",
          checking: "Checking...",
          personFound: "Person Found",
          personFoundMessage: "This person already exists in the system.",
          createAs: "Create as {type}",
          personNotFound: "Person Not Found",
          personNotFoundMessage:
            "This National ID is not registered. You can add a new person.",
          addNew: "Add New",
        },
      },
      employee: {
        title: "Employee Management",
        searchPlaceholder:
          "Search employees by Name, Code, Phone, or National ID",
        noEmployees: "No Employees Found",
        noEmployeesDescription:
          "There are no employees matching your criteria.",
        addEmployee: "Add Employee",
        editEmployee: "Edit Employee",
        saveEmployee: "Save Employee",
        employee: "Employee",
        jobHistory: "Job History",
        addJob: "Add Job",
        editJob: "Edit Job",
        startDate: "Start Date",
        endDate: "End Date",
        isCurrent: "Current Job",
        noJobHistory: "No job history found",
      },
      student: {
        title: "Student Management",
        searchPlaceholder:
          "Search students by Name, Code, Phone, or National ID",
        noStudents: "No Students Found",
        noStudentsDescription:
          "There are no students matching your criteria.",
        addStudent: "Add Student",
        editStudent: "Edit Student",
        saveStudent: "Save Student",
        student: "Student",
      },
      instructor: {
        title: "Instructor Management",
        searchPlaceholder:
          "Search instructors by Name, Code, Phone, or National ID",
        noInstructors: "No Instructors Found",
        noInstructorsDescription:
          "There are no instructors matching your criteria.",
        addInstructor: "Add Instructor",
        editInstructor: "Edit Instructor",
        saveInstructor: "Save Instructor",
        instructor: "Instructor",
      },
      job: {
        title: "Job Management",
        searchPlaceholder: "Search by Name",
        noJobs: "No Jobs Found",
        noJobsDescription: "There are no jobs matching your criteria.",
        addJob: "Add Job",
        editJob: "Edit Job",
        saveJob: "Save Job",
        job: "Job",
        name: "Job Name",
      },
    },

    hierarchy: {
      title: "Organization Hierarchy",
      search: "Search...",
      addRootUnit: "Add Root Unit",
      addUnit: "Add Unit",
      editUnit: "Edit Unit",
      addChild: "Add Child Unit",
      unit: "Unit",
      nameAr: "Arabic Name",
      nameEn: "English Name",
      code: "Code",
      parentUnit: "Parent Unit",
      selectParent: "Select Parent Unit",
      path: "Hierarchy Path",
      level: "Level",
      childrenCount: "Children Count",
      selectUnit: "Select a unit to view details",
      deleteConfirm: "Are you sure you want to delete this unit?",
      shortName: "Short Name",
      noUnits: "No units found",
    },

    common: {
      add: "Add",
      edit: "Edit",
      delete: "Delete",
      save: "Save",
      cancel: "Cancel",
      error: "Error",
      requiredFields: "Please fill in all required fields",
    },

    enums: {
      personType: {
        employee: "Employee",
        student: "Student",
        instructor: "Instructor",
      },
      gender: {
        male: "Male",
        female: "Female",
      },
    },
  },

  ar: {
    // ✅ Global keys used directly مثل t('actions')
    actions: "الإجراءات",

    // ✅ Common global keys used directly مثل t('description')
    description: "الوصف",

    // ================== Administrative Assignment ==================
    administrativeAssignment: {
      // ================== GENERAL ==================
      administrativeAssignment: "التوزيع الإداري",
      administrativeAssignments: "إدارة التوزيع الإداري",
      noData: "لا توجد بيانات",
      noDataDescription: "لا توجد بيانات مسجلة في النظام",

      add: "إضافة",
      edit: "تعديل",
      delete: "حذف",
      view: "عرض",
      save: "حفظ",
      cancel: "إلغاء",
      confirm: "تأكيد",

      isActive: "نشط",
      active: "نشط",
      inactive: "غير نشط",

      expandAll: "توسيع الكل",
      collapseAll: "طي الكل",

      // ================== BUILDINGS ==================
      buildings: "المباني",
      building: "مبنى",
      building1: "المبنى",
      addBuilding: "إضافة مبنى",
      addBuildingSubtitle: "إضافة مبنى جديد",
      editBuilding: "تعديل مبنى",
      editBuildingSubtitle: "تعديل بيانات مبنى موجود",
      noBuildings: "لا توجد مباني",
      noBuildingsDescription: "لم يتم إضافة أي مباني بعد",

      buildingName: "اسم المبنى",
      buildingCode: "كود المبنى",
      buildingDescription: "وصف المبنى",

      // ================== FLOORS ==================
      floors: "الأدوار",
      floor: "دور",
      floor1: "الدور",
      addFloor: "إضافة دور",
      addFloorSubtitle: "إضافة دور جديد تحت المبنى",
      editFloor: "تعديل دور",
      editFloorSubtitle: "تعديل بيانات دور موجود",
      noFloors: "لا توجد أدوار",
      noFloorsDescription: "لم يتم إضافة أي أدوار لهذا المبنى",

      floorName: "اسم الدور",
      floorCode: "كود الدور",
      floorDescription: "وصف الدور",

      // ================== ROOMS ==================
      rooms: "الغرف",
      room: "غرفة",
      room1: "الغرفة",
      addRoom: "إضافة غرفة",
      addRoomSubtitle: "إضافة غرفة جديدة تحت الدور",
      editRoom: "تعديل غرفة",
      editRoomSubtitle: "تعديل بيانات غرفة موجودة",
      noRooms: "لا توجد غرف",
      noRoomsDescription: "لم يتم إضافة أي غرف لهذا الدور",

      roomTitle: "اسم/عنوان الغرفة",
      roomCode: "كود الغرفة",
      capacity: "السعة",

      // ================== VALIDATION & MESSAGES ==================
      requiredField: "هذا الحقل مطلوب",
      confirmDelete: "هل أنت متأكد من الحذف؟",
      deleteSuccess: "تم الحذف بنجاح",
      saveSuccess: "تم الحفظ بنجاح",
      updateSuccess: "تم التعديل بنجاح",
      operationFailed: "فشلت العملية، حاول مرة أخرى",
    },

    // ✅ Military Housing keys used directly مثل t('militaryHousing.addBattalion')
    militaryHousing: {
      // ================== GENERAL ==================
      militaryHousing: "السكن العسكري",
      militaryHousings: "إدارة السكن العسكري",
      noData: "لا توجد بيانات",
      noDataDescription: "لا توجد بيانات مسجلة في النظام",

      add: "إضافة",
      edit: "تعديل",
      delete: "حذف",
      view: "عرض",
      save: "حفظ",
      cancel: "إلغاء",
      confirm: "تأكيد",

      isActive: "نشط",
      active: "نشط",
      inactive: "غير نشط",

      expandAll: "توسيع الكل",
      collapseAll: "طي الكل",

      // ================== BATTALIONS ==================
      battalions: "الكتائب",
      battalion: "كتيبة",
      battalion1: "الكتيبة",
      addBattalion: "إضافة كتيبة",
      addBattalionSubtitle: "إضافة كتيبة جديدة إلى السكن العسكري",
      editBattalion: "تعديل كتيبة",
      editBattalionSubtitle: "تعديل بيانات كتيبة موجودة",
      noBattalions: "لا توجد كتائب",
      noBattalionsDescription: "لم يتم إضافة أي كتائب بعد",

      battalionName: "اسم الكتيبة",
      battalionCode: "كود الكتيبة",
      battalionCommander: "قائد الكتيبة",
      battalionDescription: "وصف الكتيبة",

      // ================== COMPANIES ==================
      companies: "السرايا",
      company: "سرية",
      company1: "السرية",
      addCompany: "إضافة سرية",
      addCompanySubtitle: "إضافة سرية جديدة تحت الكتيبة",
      editCompany: "تعديل سرية",
      editCompanySubtitle: "تعديل بيانات سرية موجودة",
      noCompanies: "لا توجد سرايا",
      noCompaniesDescription: "لم يتم إضافة أي سرايا لهذه الكتيبة",

      companyName: "اسم السرية",
      companyCode: "كود السرية",
      companyCommander: "قائد السرية",
      companyDescription: "وصف السرية",

      // ================== PLATOONS ==================
      platoons: "الفصائل",
      platoon: "فصيلة",
      platoon1: "الفصيلة",
      addPlatoon: "إضافة فصيلة",
      addPlatoonSubtitle: "إضافة فصيلة جديدة تحت السرية",
      editPlatoon: "تعديل فصيلة",
      editPlatoonSubtitle: "تعديل بيانات فصيلة موجودة",
      noPlatoons: "لا توجد فصائل",
      noPlatoonsDescription: "لم يتم إضافة أي فصائل لهذه السرية",

      platoonName: "اسم الفصيلة",
      platoonCode: "كود الفصيلة",
      platoonLeader: "قائد الفصيلة",
      platoonDescription: "وصف الفصيلة",

      // ================== ROOMS / UNITS ==================
      rooms: "الغرف",
      room: "غرفة",
      addRoom: "إضافة غرفة",
      addRoomSubtitle: "إضافة غرفة جديدة للفصيلة",
      editRoom: "تعديل غرفة",
      editRoomSubtitle: "تعديل بيانات غرفة موجودة",
      noRooms: "لا توجد غرف",
      noRoomsDescription: "لم يتم إضافة أي غرف لهذه الفصيلة",

      roomNumber: "رقم الغرفة",
      floorNumber: "رقم الدور",
      capacity: "السعة",
      availableBeds: "الأسرة المتاحة",
      roomStatus: "حالة الغرفة",

      // ================== SOLDIERS / RESIDENTS ==================
      residents: "الأفراد",
      resident: "فرد",
      addResident: "إضافة فرد",
      addResidentSubtitle: "إضافة فرد جديد إلى السكن",
      editResident: "تعديل بيانات فرد",
      editResidentSubtitle: "تعديل بيانات فرد مقيم",
      noResidents: "لا يوجد أفراد",
      noResidentsDescription: "لا يوجد أفراد مسجلين في هذه الوحدة",

      militaryNumber: "الرقم العسكري",
      nationalId: "الرقم القومي",
      rank: "الرتبة",
      fullName: "الاسم بالكامل",
      phoneNumber: "رقم الهاتف",
      assignmentDate: "تاريخ التسكين",
      releaseDate: "تاريخ الإخلاء",

      // ================== VALIDATION & MESSAGES ==================
      requiredField: "هذا الحقل مطلوب",
      confirmDelete: "هل أنت متأكد من الحذف؟",
      deleteSuccess: "تم الحذف بنجاح",
      saveSuccess: "تم الحفظ بنجاح",
      updateSuccess: "تم التعديل بنجاح",
      operationFailed: "فشلت العملية، حاول مرة أخرى",
    },

    // ================== EXISTING (keep your current structure) ==================
    structure: {
      title: "الهيكل التنظيمي",
      personTypeOptions: {
        employee: "موظف",
        student: "طالب",
      },
      genderOptions: {
        male: "ذكر",
        female: "أنثى",
      },
      person: {
        title: "إدارة الأشخاص",
        searchPlaceholder: "بحث بالاسم، الكود، الهاتف، أو الرقم القومي",
        noPeople: "لا يوجد أشخاص",
        noPeopleDescription: "لا يوجد أشخاص مطابقين لبحثك.",
        addPerson: "إضافة شخص",
        editPerson: "تعديل شخص",
        savePerson: "حفظ",
        saveAndAddNew: "حفظ وإضافة جديد",
        personalData: "البيانات الشخصية",
        academicData: "البيانات الأكاديمية",
        guardianData: "بيانات ولي الأمر",
        additionalData: "بيانات إضافية",
        nationalId: "الرقم القومي",
        name: "الاسم",
        firstName: "الاسم الأول",
        middleName: "الاسم الأوسط",
        lastName: "الاسم الأخير",
        type: "النوع",
        phone: "الهاتف",
        gender: "النوع",
        view: "عرض",
        cardView: "عرض بطاقات",
        gridView: "عرض قائمة",
        deleteConfirmTitle: "تأكيد الحذف",
        deleteConfirmMessage: "هل أنت متأكد من حذف {name}؟",
        filterByType: "تصفية حسب النوع",
        person: "شخص",
        personType: "نوع الشخص",
        militaryRank: "الرتبة العسكرية",
        idAlreadyExists: "الرقم القومي مسجل من قبل",
        back: "العودة",
        checkDialog: {
          title: "فحص الرقم القومي",
          check: "فحص",
          checking: "جاري الفحص...",
          personFound: "تم العثور على الشخص",
          personFoundMessage: "هذا الشخص موجود بالفعل في النظام.",
          createAs: "إنشاء كـ {type}",
          personNotFound: "الشخص غير موجود",
          personNotFoundMessage:
            "هذا الرقم القومي غير مسجل. يمكنك إضافة شخص جديد.",
          addNew: "إضافة جديد",
        },
      },
      employee: {
        title: "إدارة الموظفين",
        searchPlaceholder: "بحث عن موظف بالاسم، الكود، الهاتف، أو الرقم القومي",
        noEmployees: "لا يوجد موظفين",
        noEmployeesDescription: "لا يوجد موظفين مطابقين لبحثك.",
        addEmployee: "إضافة موظف",
        editEmployee: "تعديل موظف",
        saveEmployee: "حفظ موظف",
        employee: "موظف",
        jobHistory: "السجل الوظيفي",
        addJob: "إضافة وظيفة",
        editJob: "تعديل وظيفة",
        startDate: "تاريخ البداية",
        endDate: "تاريخ النهاية",
        isCurrent: "الوظيفة الحالية",
        noJobHistory: "لا يوجد سجل وظيفي",
      },
      student: {
        title: "إدارة الطلاب",
        searchPlaceholder: "بحث عن طالب بالاسم، الكود، الهاتف، أو الرقم القومي",
        noStudents: "لا يوجد طلاب",
        noStudentsDescription: "لا يوجد طلاب مطابقين لبحثك.",
        addStudent: "إضافة طالب",
        editStudent: "تعديل طالب",
        saveStudent: "حفظ طالب",
        student: "طالب",
      },
      instructor: {
        title: "إدارة المحاضرين",
        searchPlaceholder:
          "بحث عن محاضر بالاسم، الكود، الهاتف، أو الرقم القومي",
        noInstructors: "لا يوجد محاضرين",
        noInstructorsDescription: "لا يوجد محاضرين مطابقين لبحثك.",
        addInstructor: "إضافة محاضر",
        editInstructor: "تعديل محاضر",
        saveInstructor: "حفظ محاضر",
        instructor: "محاضر",
      },
      job: {
        title: "إدارة الوظائف",
        searchPlaceholder: "بحث عن وظيفة بالاسم",
        noJobs: "لا يوجد وظائف",
        noJobsDescription: "لا يوجد وظائف مطابقة لبحثك.",
        addJob: "إضافة وظيفة",
        editJob: "تعديل وظيفة",
        saveJob: "حفظ وظيفة",
        job: "وظيفة",
        name: "اسم الوظيفة",
      },
    },

    hierarchy: {
      title: "الهيكل التنظيمي",
      search: "بحث...",
      addRootUnit: "إضافة وحدة رئيسية",
      addUnit: "إضافة وحدة",
      editUnit: "تعديل وحدة",
      addChild: "إضافة وحدة فرعية",
      unit: "وحدة",
      nameAr: "الاسم بالعربية",
      nameEn: "الاسم بالإنجليزية",
      code: "الكود",
      parentUnit: "الوحدة الرئيسية",
      selectParent: "اختر الوحدة الرئيسية",
      path: "المسار الهرمي",
      level: "المستوى",
      childrenCount: "عدد الوحدات الفرعية",
      selectUnit: "اختر وحدة لعرض التفاصيل",
      deleteConfirm: "هل أنت متأكد من حذف هذه الوحدة؟",
      shortName: "الاسم المختصر",
      noUnits: "لا يوجد وحدات",
    },

    common: {
      add: "إضافة",
      edit: "تعديل",
      delete: "حذف",
      save: "حفظ",
      cancel: "إلغاء",
      error: "خطأ",
      requiredFields: "يرجى ملء جميع الحقول المطلوبة",
    },

    enums: {
      personType: {
        employee: "موظف",
        student: "طالب",
        instructor: "محاضر",
      },
      gender: {
        male: "ذكر",
        female: "أنثى",
      },
    },
  },
};
