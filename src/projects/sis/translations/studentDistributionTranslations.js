export default {
    en: {
        sis: {
            studentDistribution: {
                title: "Student Distribution to Groups",
                subtitle: "Select academic level, choose method, then review simulation before execution.",
                fields: {
                    academicLevel: "Academic Level",
                    selectAcademicLevel: "Select academic level",
                },
                stats: {
                    totalStudents: "Total Students",
                    groupsCount: "Groups Count",
                },
                methods: {
                    manual: {
                        title: "Manual Distribution",
                        description: "Drag each student with the mouse and drop inside the target group.",
                        simulationNote: "Manual mode: no auto movement. Use drag and drop to place students.",
                    },
                    seniority: {
                        title: "By Seniority",
                        description: "Students are moved by seniority to Group 1, Group 2, Group 3, then repeated.",
                        simulationNote: "Seniority mode: animated movement is shown in direct order 1 -> 2 -> 3.",
                    },
                    collegeThenSeniority: {
                        title: "By College Then Seniority",
                        description: "Students are grouped by college first, then distributed by seniority.",
                        simulationNote:
                            "College mode: first 3 from each college are assigned to groups 1, 2, 3, then next rounds.",
                    },
                },
                simulation: {
                    title: "Distribution Simulation",
                    active: "Simulation Active",
                    ready: "Ready",
                    seniorityQueue: "Seniority List",
                    manualHint: "Drag student cards and drop them in groups.",
                    allDistributed: "All students are assigned.",
                },
                actions: {
                    execute: "Execute Distribution",
                    replay: "Replay",
                },
                teamName: "Group #{number}",
                colleges: {
                    war: "Military College",
                    navy: "Naval College",
                    air: "Air College",
                },
                warnings: {
                    selectLevelFirst: "Please select an academic level first.",
                },
                errors: {
                    executeFailed: "Distribution execution failed. Please try again.",
                },
            },
        },
    },
    ar: {
        sis: {
            studentDistribution: {
                title: "توزيع الطلاب على الفرق",
                subtitle: "اختر المستوى الأكاديمي وطريقة التوزيع ثم راجع المحاكاة قبل التنفيذ.",
                fields: {
                    academicLevel: "المستوى الأكاديمي",
                    selectAcademicLevel: "اختر المستوى الأكاديمي",
                },
                stats: {
                    totalStudents: "إجمالي الطلاب",
                    groupsCount: "عدد الفرق",
                },
                methods: {
                    manual: {
                        title: "توزيع يدوي",
                        description: "اسحب كل طالب بالماوس وأسقطه داخل المجموعة المطلوبة.",
                        simulationNote: "في الوضع اليدوي لا يوجد تحريك تلقائي، يتم التوزيع بالسحب والإفلات.",
                    },
                    seniority: {
                        title: "توزيع بالأقدمية",
                        description: "يتم تحريك الطلاب حسب الأقدمية إلى مجموعة 1 ثم 2 ثم 3 بشكل متكرر.",
                        simulationNote: "في الأقدمية يتم التحريك المتحرك بالترتيب المباشر 1 ثم 2 ثم 3.",
                    },
                    collegeThenSeniority: {
                        title: "بالكلية ثم الأقدمية",
                        description: "يتم تجميع الطلاب حسب الكلية أولًا ثم توزيعهم بالأقدمية.",
                        simulationNote:
                            "في هذا الوضع: أول 3 من كل كلية يتوزعوا على مجموعات 1 و2 و3 ثم الجولة التالية.",
                    },
                },
                simulation: {
                    title: "محاكاة التوزيع",
                    active: "محاكاة نشطة",
                    ready: "جاهزة",
                    seniorityQueue: "قائمة الأقدمية",
                    manualHint: "اسحب بطاقات الطلاب وأسقطها داخل المجموعات.",
                    allDistributed: "تم توزيع جميع الطلاب.",
                },
                actions: {
                    execute: "تنفيذ التوزيع",
                    replay: "إعادة المحاكاة",
                },
                teamName: "مجموعة رقم {number}",
                colleges: {
                    war: "الكلية الحربية",
                    navy: "الكلية البحرية",
                    air: "الكلية الجوية",
                },
                warnings: {
                    selectLevelFirst: "اختر المستوى الأكاديمي أولًا.",
                },
                errors: {
                    executeFailed: "تعذر تنفيذ التوزيع. حاول مرة أخرى.",
                },
            },
        },
    },
};
