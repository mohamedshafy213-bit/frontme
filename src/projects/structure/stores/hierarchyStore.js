import { defineStore } from "pinia";
// import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi.js";

export const useHierarchyStore = defineStore("hierarchy", {
    state: () => ({
        // Static data until API is ready
        hierarchyTree: [
            {
                key: "1",
                label: "جامعة القاهرة",
                labelEn: "Cairo University",
                code: "CU",
                parentId: null,
                children: [
                    {
                        key: "2",
                        label: "كلية الهندسة",
                        labelEn: "Faculty of Engineering",
                        code: "ENG",
                        parentId: "1",
                        children: [
                            {
                                key: "5",
                                label: "قسم الحاسبات",
                                labelEn: "Computer Science Dept",
                                code: "CS",
                                parentId: "2",
                                children: [],
                            },
                            {
                                key: "6",
                                label: "قسم الكهرباء",
                                labelEn: "Electrical Dept",
                                code: "ELEC",
                                parentId: "2",
                                children: [],
                            },
                        ],
                    },
                    {
                        key: "3",
                        label: "كلية الطب",
                        labelEn: "Faculty of Medicine",
                        code: "MED",
                        parentId: "1",
                        children: [
                            {
                                key: "7",
                                label: "قسم الجراحة",
                                labelEn: "Surgery Dept",
                                code: "SURG",
                                parentId: "3",
                                children: [],
                            },
                        ],
                    },
                    {
                        key: "4",
                        label: "كلية العلوم",
                        labelEn: "Faculty of Science",
                        code: "SCI",
                        parentId: "1",
                        children: [],
                    },
                ],
            },
        ],
        selectedNode: null,
        editedNode: null,
        loading: false,
        nextId: 8, // For generating new IDs in static mode
    }),

    getters: {
        // Getter to flatten the hierarchy for easier lookups
        flattenedHierarchy: (state) => {
            const flatMap = new Map();

            function traverse(nodes, parent = null) {
                nodes.forEach((node) => {
                    flatMap.set(node.key, {
                        ...node,
                        parent: parent,
                    });

                    if (node.children && node.children.length > 0) {
                        traverse(node.children, node);
                    }
                });
            }

            if (state.hierarchyTree && state.hierarchyTree.length > 0) {
                traverse(state.hierarchyTree);
            }

            return flatMap;
        },

        // Get label based on current locale
        getNodeLabel: (state) => {
            return (node) => {
                const locale = localStorage.getItem("selectedLocale") || "ar";
                return locale === "ar" ? node.label : node.labelEn;
            };
        },
    },

    actions: {
        // Find parent node in tree
        findParentNode(tree, targetKey) {
            for (const node of tree) {
                if (node.children) {
                    const found = node.children.find(
                        (child) => child.key === targetKey
                    );
                    if (found) {
                        return node.key;
                    }
                    const parentKey = this.findParentNode(
                        node.children,
                        targetKey
                    );
                    if (parentKey) {
                        return parentKey;
                    }
                }
            }
            return null;
        },

        // Get hierarchy path from unit to root
        getHierarchyPath(unitKey) {
            const path = [];
            const flatMap = this.flattenedHierarchy;

            let currentUnit = flatMap.get(unitKey);

            if (!currentUnit) {
                console.warn(`Unit with key ${unitKey} not found`);
                return path;
            }

            while (currentUnit) {
                path.push(currentUnit.label);
                currentUnit = currentUnit.parent;
            }

            return path;
        },

        // Get hierarchy path as string
        getHierarchyPathString(unitKey, separator = " > ") {
            const path = this.getHierarchyPath(unitKey);
            return path.reverse().join(separator);
        },

        // Get unit level (depth in hierarchy)
        getUnitLevel(unitKey) {
            const path = this.getHierarchyPath(unitKey);
            return Math.max(0, path.length - 1);
        },

        // Get unit by key
        getUnitByKey(unitKey) {
            const flatMap = this.flattenedHierarchy;
            return flatMap.get(unitKey) || null;
        },

        // Get children of a unit
        getChildUnits(parentKey) {
            const children = [];
            const flatMap = this.flattenedHierarchy;

            flatMap.forEach((unit) => {
                if (unit.parent && unit.parent.key === parentKey) {
                    children.push(unit);
                }
            });

            return children;
        },

        // Helper to find and update node in tree
        findNodeInTree(tree, key) {
            for (const node of tree) {
                if (node.key === key) {
                    return node;
                }
                if (node.children && node.children.length > 0) {
                    const found = this.findNodeInTree(node.children, key);
                    if (found) return found;
                }
            }
            return null;
        },

        // Helper to remove node from tree
        removeNodeFromTree(tree, key) {
            for (let i = 0; i < tree.length; i++) {
                if (tree[i].key === key) {
                    tree.splice(i, 1);
                    return true;
                }
                if (tree[i].children && tree[i].children.length > 0) {
                    if (this.removeNodeFromTree(tree[i].children, key)) {
                        return true;
                    }
                }
            }
            return false;
        },

        // CRUD Operations (Static for now)

        // Get hierarchy - placeholder for API
        async getHierarchy() {
            this.loading = true;
            // TODO: Replace with API call when ready
            // const response = await apiPost("structure_api/OrganizationalUnit/GetUnitsAsTreeMode", {});
            // this.hierarchyTree = response.data.listOfObjects;
            this.loading = false;
        },

        // Get unit by ID
        async getUnitById(id, edit = false) {
            // TODO: Replace with API call when ready
            // const response = await apiGet(`structure_api/OrganizationalUnit/${id}`);
            const unit = this.getUnitByKey(id);
            if (!unit) return;

            const parentId = this.findParentNode(this.hierarchyTree, id);

            if (edit) {
                this.editedNode = {
                    ...unit,
                    parentId: parentId,
                };
            } else {
                this.selectedNode = {
                    ...unit,
                    parentId: parentId,
                };
            }
        },

        // Add new unit
        async addUnit(data) {
            this.loading = true;

            // TODO: Replace with API call when ready
            // await apiPost("structure_api/OrganizationalUnit", data);
            // await this.getHierarchy();

            // Static implementation
            const newUnit = {
                key: String(this.nextId++),
                label: data.nameAr,
                labelEn: data.nameEn,
                code: data.code,
                parentId: data.parentId,
                children: [],
            };

            if (data.parentId) {
                const parentNode = this.findNodeInTree(
                    this.hierarchyTree,
                    data.parentId
                );
                if (parentNode) {
                    if (!parentNode.children) {
                        parentNode.children = [];
                    }
                    parentNode.children.push(newUnit);
                }
            } else {
                this.hierarchyTree.push(newUnit);
            }

            this.loading = false;
        },

        // Edit existing unit
        async editUnit(data) {
            this.loading = true;

            // TODO: Replace with API call when ready
            // await apiPut("structure_api/OrganizationalUnit", data);
            // await this.getHierarchy();

            // Static implementation
            const node = this.findNodeInTree(this.hierarchyTree, data.key);
            if (node) {
                node.label = data.nameAr;
                node.labelEn = data.nameEn;
                node.code = data.code;
            }

            this.selectedNode = null;
            this.loading = false;
        },

        // Delete unit
        async deleteUnit(key) {
            this.loading = true;

            // TODO: Replace with API call when ready
            // await apiDelete(`structure_api/OrganizationalUnit/${key}`);
            // await this.getHierarchy();

            // Static implementation
            this.removeNodeFromTree(this.hierarchyTree, key);
            this.selectedNode = null;
            this.loading = false;
        },

        // Clear selection
        clearSelection() {
            this.selectedNode = null;
            this.editedNode = null;
        },
    },
});
