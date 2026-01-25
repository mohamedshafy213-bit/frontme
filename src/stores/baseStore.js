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
            const response = await apiGet("/user/GET");
            this.user = response.data;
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
    },
});
