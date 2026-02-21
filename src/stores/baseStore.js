import { defineStore } from "pinia";
import { useRouter } from "vue-router";
import { apiGet } from "@/utilities/fetchApi.js";

export const useBaseStore = defineStore("base", {
    state: () => ({
        pageTree: [{
            href: '/',
            title: 'Dashboard',
            icon: 'User',
        },
        {
            href: '/charts',
            title: 'Charts',
            icon: 'Building2',
            child: [
                {
                    href: '/charts/sublink',
                    title: 'Sub Link',
                    icon: 'Building2',
                },
            ],
        }],
        dateRange: {
            fromDate: new Date(new Date().setDate(new Date().getDate() - 30)),
            toDate: new Date(),
        },
        user: null,
        router: useRouter(),
        currentPathPermissions: [],
        entityConfiguration: null,
        // SIS Menu Model - Using actual routes and Lucide icons with bilingual support
        menuModel: [
            {
                nameEn: "stucture",
                nameAr: "الهيكل المؤسسي و الاكاديمي",
                icon: "Building2",
                items: [
                    {
                        nameEn: "Hierarchy",
                        nameAr: "الهيكل المؤسسي",
                        icon: "Building",
                        to: "/structure/hierarchy",
                    },
                    {
                        nameEn: "Academic Level",
                        nameAr: "المستوى الأكاديمي",
                        icon: "Layers",
                        to: "/sis/academic-levels",
                    },
                    {
                        nameEn: "Academic Level Configuration",
                        nameAr: "توزيع المستوى الأكاديمي",
                        icon: "LayersPlus",
                        to: "/sis/academic-levels-configuration",
                    },
                    {
                        nameEn: "Academic Regulations",
                        nameAr: "اللوائح الأكاديمية",
                        icon: "ScrollText",
                        to: "/sis/academic-regulations",
                    },
                ],
            },
            {
                nameEn: "SIS",
                nameAr: "ادارة العملية التعليمية",
                icon: "GraduationCap",
                items: [
                    {
                        nameEn: "Academic Year",
                        nameAr: "العام التدريبي / السنة الدراسية",
                        icon: "CalendarCog",
                        to: "/sis/academic-years",
                    },
                    {
                        nameEn: "Periods",
                        nameAr: "المحاضرات و الطوابير",
                        icon: "Clock",
                        to: "/sis/periods",
                    },
                    {
                        nameEn: "Rooms",
                        nameAr: "القاعات",
                        icon: "DoorOpen",
                        to: "/sis/rooms",
                    },
                    {
                        nameEn: "College/Institute Settings",
                        nameAr: "اعدادات الكلية/المعهد",
                        icon: "Settings",
                        to: "/sis/academic-regulations2",
                    },
                ],
            },
            {
                nameEn: "SIS",
                nameAr: "تخطيط التعليم",
                icon: "GraduationCap",
                items: [
                    {
                        nameEn: "Schedual",
                        nameAr: "الجدول الدراسي",
                        icon: "CalendarDays",
                        to: "/sis/group-schedule",
                    },
                    {
                        nameEn: "Courses Management",
                        nameAr: "ادارة المقررات",
                        icon: "BookOpen",
                        items: [
                            {
                                nameEn: "Courses",
                                nameAr: "المقررات",
                                icon: "BookOpen",
                                to: "/sis/courses",
                            },
                            {
                                nameEn: "Current Courses",
                                nameAr: "المقررات الحالية",
                                icon: "BookOpen",
                                to: "/sis/current-courses",
                            },
                            {
                                nameEn: "Course Categories",
                                nameAr: "فئات المقررات",
                                icon: "BookUser",
                                to: "/sis/course-categories",
                            },
                            {
                                nameEn: "Course Types",
                                nameAr: "أنواع المقررات",
                                icon: "BookType",
                                to: "/sis/course-types",
                            },
                            {
                                nameEn: "Academic Activities",
                                nameAr: "الانشطة الدراسية",
                                icon: "CirclePercent",
                                to: "/sis/degree-divisions",
                            },
                            {
                                nameEn: "Grade Scales",
                                nameAr: "مقاييس الدرجات",
                                icon: "Scale",
                                to: "/sis/grade-scales",
                            },
                            {
                                nameEn: "Fitness Exercises",
                                nameAr: "تمارين اللياقة",
                                icon: "Award",
                                to: "/sis/fitness-exercises",
                            },
                            {
                                nameEn: "Fitness Exercise Evaluations",
                                nameAr: "تقييم تمارين اللياقة",
                                icon: "Activity",
                                to: "/sis/fitness-exercise-evaluations",
                            },
                            {
                                nameEn: "Fitness Age Stages",
                                nameAr: "المراحل السنية لاختبارات اللياقة",
                                icon: "Activity",
                                to: "/sis/fitness-age-stages",
                            },

                        ],
                    },
                ],
            },
            {
                nameEn: "personnel",
                nameAr: "اعدادات المستخدمين",
                icon: "Users",
                items: [
                    {
                        nameEn: "Main Data",
                        nameAr: "البيانات الأساسية",
                        icon: "FileText",
                        items: [
                            {
                                nameEn: "Blood Types",
                                nameAr: "فصائل الدم",
                                icon: "Droplet",
                                to: "/structure/blood-types",
                            },
                            {
                                nameEn: "Religions",
                                nameAr: "الديانات",
                                icon: "Book",
                                to: "/structure/religions",
                            },
                            {
                                nameEn: "Batches",
                                nameAr: "الدفعات",
                                icon: "Layers",
                                to: "/structure/batches",
                            },
                            {
                                nameEn: "Military Ranks",
                                nameAr: "الرتب العسكرية",
                                icon: "Shield",
                                to: "/structure/military-ranks",
                            },
                            {
                                nameEn: "Weapons",
                                nameAr: "الأسلحة",
                                icon: "Sword",
                                to: "/structure/weapons",
                            },
                            {
                                nameEn: "Nationalities",
                                nameAr: "الجنسيات",
                                icon: "Globe",
                                to: "/structure/nationalities",
                            },
                            {
                                nameEn: "Governates",
                                nameAr: "المحافظات",
                                icon: "Map",
                                to: "/structure/governates",
                            },
                            {
                                nameEn: "Colleges",
                                nameAr: "الكليات",
                                icon: "GraduationCap",
                                to: "/structure/lookup-colleges",
                            },
                            {
                                nameEn: "Qualifications",
                                nameAr: "المؤهلات",
                                icon: "Award",
                                to: "/structure/lookup-qualifications",
                            },
                            {
                                nameEn: "Jobs",
                                nameAr: "الوظائف",
                                icon: "BriefcaseBusiness",
                                to: "/structure/jobs",
                            },
                            {
                                nameEn: "Military Housing",
                                nameAr: "التسكين العسكري",
                                icon: "Shield",
                                to: "/structure/militaryHousing",
                            },
                            {
                                nameEn: "Housing",
                                nameAr: "التسكين الاداري",
                                icon: "Building",
                                to: "/structure/housing",
                            },
                        ],
                    },
                    {
                        nameEn: "Managers",
                        nameAr: "المديرين",
                        icon: "UserCheck",
                        to: "/structure/managers",
                    },
                    {
                        nameEn: "Students",
                        nameAr: "الطلاب",
                        icon: "GraduationCap",
                        to: "/structure/students",
                    },
                    {
                        nameEn: "Teaching Staff",
                        nameAr: "أعضاء هيئة التدريس",
                        icon: "BookUser",
                        to: "/structure/teaching-staff",
                    },
                    {
                        nameEn: "Student Bulk Upload",
                        nameAr: "إستيراد بيانات الطلاب",
                        icon: "Upload",
                        to: "/sis/students/bulk-upload",
                    },

                ],
            },
            {
                nameEn: "Lecture Schedule",
                nameAr: " المحاضرات اليومي",
                icon: "Clock",
                items: [
                    {
                        nameEn: "Lecture Schedule",
                        nameAr: " المحاضرات اليومية",
                        icon: "Clock",
                        to: "/sis/lecture-schedule",
                    },
                ],
            },
            {
                nameEn: "Academic Level Results",
                nameAr: "التقييم و النتائج",
                icon: "FileSpreadsheet",
                items: [
                    {
                        nameEn: "Academic Level Results",
                        nameAr: "نتائج المستوى الأكاديمي",
                        icon: "FileSpreadsheet",
                        to: "/sis/academic-level-results",
                    },
                    {
                        nameEn: "Course Grade Analysis",
                        nameAr: "النتيجة النهائية (تحليل المواد)",
                        icon: "FileText",
                        to: "/sis/course-grade-analysis",
                    },
                    {
                        nameEn: "Exam Results Analysis",
                        nameAr: "إحصائية إجمالية للنتيجة",
                        icon: "BarChart3",
                        to: "/sis/exam-results-analysis",
                    },
                ],
            },
            {
                nameEn: "Operational Dashboards",
                nameAr: "لوحات التحكم التشغيلية",
                icon: "LayoutGrid",
                items: [
                    {
                        nameEn: "Admin Dashboard",
                        nameAr: "الاحصائيات",
                        icon: "LayoutDashboard",
                        to: "/sis/admin-master-dashboard",
                    },
                    // {
                    //     nameEn: "Institute Dashboard",
                    //     nameAr: "لوحة تحكم المعهد",
                    //     icon: "Building2",
                    //     to: "/sis/institute-dashboard",
                    // },
                    // {
                    //     nameEn: "Audit Dashboard",
                    //     nameAr: "لوحة تحكم التدقيق",
                    //     icon: "Activity",
                    //     to: "/sis/audit-dashboard",
                    // },






                    //         // {
                    //         //     nameEn: "Enrollment Types",
                    //         //     nameAr: "أنواع التسجيل",
                    //         //     icon: "ClipboardList",
                    //         //     to: "/sis/enrollment-types",
                    //         // },
                    //         // {
                    //         //     nameEn: "Sections",
                    //         //     nameAr: "المجموعات",
                    //         //     icon: "Users",
                    //         //     to: "/sis/sections",
                    //         // },

                ],
            },
            //   {
            //     nameEn: "Security",
            //     nameAr: "الأمان",
            //     icon: "Shield",
            //     items: [
            //            {
            //             nameEn: "Users",
            //             nameAr: "المستخدمون",
            //             icon: "Users",
            //             to: "/sec/users",
            //         },
            //         {
            //             nameEn: "Groups",
            //             nameAr: "المجموعات",
            //             icon: "ShieldUser",
            //             to: "/sec/groups",
            //         },
            //         {
            //             nameEn: "Groups Management",
            //             nameAr: "إدارة المجموعات",
            //             icon: "UserCog",
            //             to: "/sec/groups-manage",
            //         },
            //         {
            //             nameEn: "Modules",
            //             nameAr: "الوحدات",
            //             icon: "LayoutGrid",
            //             to: "/sec/modules",
            //         },
            //         {
            //              nameEn: "Pages",
            //              nameAr: "الصفحات",
            //              icon: "FileText",
            //              to: "/sec/Pages",
            //          },
            //          {
            //              nameEn: "Page Permissions",
            //              nameAr: "صلاحيات الصفحات",
            //              icon: "FileLock",
            //              to: "/sec/PagesPermissions",
            //          },
            //          {
            //              nameEn: "Assign Services",
            //              nameAr: "تعيين الخدمات",
            //              icon: "FileCog",
            //              to: "/sec/assignServices",
            //          },
            //],
            //},
            {
                nameEn: "HR Cycles",
                nameAr: "الانضباط و المواظبة",
                icon: "BriefcaseBusiness",
                items: [
                    {
                        nameEn: "Punishment Types",
                        nameAr: "أنواع العقوبات",
                        icon: "AlertOctagon",
                        to: "/hr-cycles/lookup-action-code",
                    },
                    {
                        nameEn: "Completion Types",
                        nameAr: "أنواع التمامات",
                        icon: "CheckCircle",
                        to: "/hr-cycles/lookup-cycle-category",
                    },
                    {
                        nameEn: "Warning Rules",
                        nameAr: "قواعد الإنذارات",
                        icon: "AlertOctagon",
                        to: "/sis/warning-rules",
                    },
                    {
                        nameEn: "Issued Warnings",
                        nameAr: "الإنذارات الصادرة",
                        icon: "FileText",
                        to: "/sis/student-warnings",
                    },

                    // Category 1: Leave Request Management
                    {
                        nameEn: "Leave Request Management",
                        nameAr: "إدارة طلبات الإجازة",
                        icon: "CalendarDays",
                        items: [
                            {
                                nameEn: "Leave Request Group",
                                nameAr: "مجموعة طلبات الإجازة",
                                icon: "CalendarDays",
                                to: "/hr-cycles/hr-agaza-group/1",
                            },
                            {
                                nameEn: "Leave Approval",
                                nameAr: "التصديق علي الطلبات",
                                icon: "ClipboardCheck",
                                to: "/hr-cycles/hr-abs-employees-det/1",
                            },
                            {
                                nameEn: "Leave Requests",
                                nameAr: "الطلبات",
                                icon: "FileText",
                                to: "/hr-cycles/hr-abs-employees/1",
                            },
                        ],
                    },
                    // Category 2: Mission Request Management
                    {
                        nameEn: "Mission Request Management",
                        nameAr: "إدارة طلبات المأمورية",
                        icon: "BriefcaseBusiness",
                        items: [
                            {
                                nameEn: "Mission Request Group",
                                nameAr: "مجموعة طلبات المأمورية",
                                icon: "CalendarDays",
                                to: "/hr-cycles/hr-agaza-group/2",
                            },
                            {
                                nameEn: "Mission Approval",
                                nameAr: "التصديق علي الطلبات",
                                icon: "ClipboardCheck",
                                to: "/hr-cycles/hr-abs-employees-det/2",
                            },
                            {
                                nameEn: "Mission Requests",
                                nameAr: "الطلبات",
                                icon: "FileText",
                                to: "/hr-cycles/hr-abs-employees/2",
                            },
                        ],
                    },
                    // Category 3: Clinic Request Management
                    {
                        nameEn: "Clinic Request Management",
                        nameAr: "إدارة طلبات العيادة",
                        icon: "Stethoscope",
                        items: [
                            {
                                nameEn: "Clinic Request Group",
                                nameAr: "مجموعة طلبات العيادة",
                                icon: "CalendarDays",
                                to: "/hr-cycles/hr-agaza-group/3",
                            },
                            {
                                nameEn: "Clinic Approval",
                                nameAr: "التصديق علي الطلبات",
                                icon: "ClipboardCheck",
                                to: "/hr-cycles/hr-abs-employees-det/3",
                            },
                            {
                                nameEn: "Clinic Requests",
                                nameAr: "الطلبات",
                                icon: "FileText",
                                to: "/hr-cycles/hr-abs-employees/3",
                            },
                        ],
                    },
                    {
                        nameEn: "Employee Leave Balance",
                        nameAr: "أرصدة الإجازات",
                        icon: "Scale",
                        to: "/hr-cycles/emp-leave-balance",
                    },
                    // Discipline
                    {
                        nameEn: "Punish Data",
                        nameAr: "بيانات العقوبات",
                        icon: "AlertOctagon",
                        to: "/hr-cycles/punish-data",
                    },
                    {
                        nameEn: "Attendance Discipline Grades",
                        nameAr: "درجات السلوك و الموظبة",
                        icon: "FileText",
                        to: "/sis/attendance-discipline-grades",
                    },

                    // Lookups








                ],
            },
            // {
            //     nameEn: "Settings",
            //     nameAr: "الإعدادات",
            //     icon: "Settings",
            //     items: [
            //         {
            //             nameEn: "User Settings",
            //             nameAr: "إعدادات المستخدم",
            //             icon: "UserCog",
            //             to: "/user/settings",
            //         },
            //     ],
            // },
        ],
    }),
    actions: {
        flattenPageList(title, pageList) {
            let flatList = [];
            pageList.forEach(page => {
                // Create the full title by concatenating parent title with current page title
                const fullTitle = title ? title + " > " + page.Title : page.Title;
                flatList.push({
                    ...page,
                    Title: fullTitle,
                    Href: page.Children && page.Children.length > 0 ? null : page.Href
                });
                if (page.Children && page.Children.length > 0) {
                    // Pass the full title (including current page) to children
                    flatList = flatList.concat(this.flattenPageList(fullTitle, page.Children));
                }
            });
            return flatList;
        },

        async getUserPages() {
            if (this.pageTree.length > 0) return;
            const response = await apiGet("/user/GET");
            const userData = response.data;

            // Store user data
            this.user = userData;
            localStorage.setItem("user", JSON.stringify(this.user));

            // Parse and flatten PAGES_TREE
            const pagesTree = JSON.parse(userData.PAGES_TREE || "[]");
            this.pageTree = this.flattenPageList("", pagesTree);

            // Navigate to first available page if on login
            if (this.router.currentRoute.value.path === "/login" && this.pageTree.length > 0) {
                const firstPageWithHref = this.pageTree.find(s => s.Href);
                if (firstPageWithHref) {
                    this.router.push(firstPageWithHref.Href);
                }
            }
        },

        async getUser() {
            if (this.user) return;
            const response = await apiGet("/sis_api/Person/GetFullName");
            this.user = response.data.singleObject;
            localStorage.setItem("user", JSON.stringify(this.user));
        },

        async checkPageExists(searchPath) {
            // Ensure pages are loaded before searching
            await this.getUserPages();

            if (!this.pageTree || this.pageTree.length === 0) {
                return false;
            }

            // First, check for exact match
            const exactMatch = this.pageTree.find(s => s.Href === searchPath);
            if (exactMatch) {
                this.currentPathPermissions = exactMatch.Permissions || [];
                return true;
            }

            // Find the most specific (longest) matching Href for dynamic routes
            // This allows /user/settings/1 to match /user/settings (dynamic route with ID)
            let bestMatch = null;
            for (const section of this.pageTree) {
                if (!section.Href) continue;

                if (searchPath.startsWith(section.Href + "/")) {
                    if (!bestMatch || section.Href.length > bestMatch.Href.length) {
                        bestMatch = section;
                    }
                }
            }

            if (bestMatch) {
                this.currentPathPermissions = bestMatch.Permissions || [];
                return true;
            }

            return false;
        },

        // Generate breadcrumbs from menu model based on current route
        getBreadcrumbs(currentPath, locale = "en") {
            const breadcrumbs = [];

            // Normalize path (remove trailing slash, handle hash mode)
            const normalizedPath = currentPath.replace(/\/$/, "").replace(/^#/, "");

            // Helper function to find item by path
            const findItemByPath = (items, path, parentPath = []) => {
                for (const item of items) {
                    const currentPathChain = [...parentPath, item];

                    // Normalize item path
                    const itemPath = item.to ? item.to.replace(/\/$/, "") : null;

                    // Exact match - highest priority
                    if (itemPath === path) {
                        return currentPathChain;
                    }

                    // Check children first (for nested routes)
                    if (item.items) {
                        const childResult = findItemByPath(item.items, path, currentPathChain);
                        if (childResult) {
                            return childResult;
                        }
                    }

                    // Check if path starts with this item's path (for dynamic/nested routes)
                    // Only if this item has a path and the current path is longer
                    if (itemPath && path.startsWith(itemPath + "/")) {
                        // Try to find a more specific match in children
                        if (item.items) {
                            const childResult = findItemByPath(item.items, path, currentPathChain);
                            if (childResult && childResult.length > currentPathChain.length) {
                                return childResult;
                            }
                        }
                        // If no more specific child match, use this item
                        return currentPathChain;
                    }
                }
                return null;
            };

            // Search through menu model
            for (const rootItem of this.menuModel) {
                if (rootItem.items) {
                    const result = findItemByPath(rootItem.items, normalizedPath, [rootItem]);
                    if (result) {
                        // Build breadcrumbs from the path
                        result.forEach((item) => {
                            const name = locale === "ar" && item.nameAr ? item.nameAr : (item.nameEn || item.label || "");
                            breadcrumbs.push({
                                name,
                                path: item.to || null,
                            });
                        });
                        break;
                    }
                }
            }

            return breadcrumbs;
        },
    },
    getters: {
        // Get menu model (can be used as getter)
        getMenuModel: (state) => state.menuModel,
    },
});
