import { defineStore } from "pinia";
import { apiGet, apiPost, apiPut, apiDelete } from "@/utilities/fetchApi.js";

export const useHierarchyStore = defineStore("hierarchy", {
    state: () => ({
        hierarchyTree: [],
        selectedNode: null,
        editedNode: null,
        loading: false,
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
        // Transform API flat array to tree format using parentId relationships
        transformApiToTree(apiNodes) {
            if (!apiNodes || !Array.isArray(apiNodes)) return [];

            // First, convert all nodes to the tree format
            const nodeMap = new Map();
            const transformedNodes = apiNodes.map((node) => {
                const transformed = {
                    key: String(node.id),
                    label: node.nameAr || "",
                    labelEn: node.nameEn || "",
                    code: node.shortName || "",
                    icon: node.icon || "",
                    parentId: node.parentId ? String(node.parentId) : null,
                    level: node.level || 1,
                    children: [],
                };
                nodeMap.set(transformed.key, transformed);
                return transformed;
            });

            // Build the tree by assigning children to their parents
            const rootNodes = [];
            transformedNodes.forEach((node) => {
                if (node.parentId && nodeMap.has(node.parentId)) {
                    // Has parent - add as child
                    const parent = nodeMap.get(node.parentId);
                    parent.children.push(node);
                } else {
                    // No parent or parent not found - root node
                    rootNodes.push(node);
                }
            });

            return rootNodes;
        },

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

        // CRUD Operations

        // Get hierarchy from API
        async getHierarchy() {
            this.loading = true;
            try {
                const response = await apiGet("sis_api/University");
                
                if (response && response.data && response.data.objects) {
                    this.hierarchyTree = this.transformApiToTree(response.data.objects);
                }
            } catch (error) {
                console.error("Failed to fetch hierarchy:", error);
            } finally {
                this.loading = false;
            }
        },

        // Get unit by ID
        async getUnitById(id, edit = false) {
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

        // Add new unit via API
        async addUnit(data) {
            this.loading = true;
            try {
                const payload = {
                    nameAr: data.nameAr,
                    nameEn: data.nameEn,
                    shortName: data.shortName,
                    icon: data.icon || null,
                    parentId: data.parentId ? parseInt(data.parentId) : null,
                };
                await apiPost("sis_api/University", payload);
                // Refresh the tree after adding
                await this.getHierarchy();
            } catch (error) {
                console.error("Failed to add unit:", error);
            } finally {
                this.loading = false;
            }
        },

        // Edit existing unit via API
        async editUnit(data) {
            this.loading = true;
            try {
                const payload = {
                    id: parseInt(data.key),
                    nameAr: data.nameAr,
                    nameEn: data.nameEn,
                    shortName: data.shortName,
                    icon: data.icon || null,
                    parentId: data.parentId ? parseInt(data.parentId) : null,
                };
                await apiPut("sis_api/University", payload);
                // Refresh the tree after editing
                await this.getHierarchy();
                this.selectedNode = null;
            } catch (error) {
                console.error("Failed to edit unit:", error);
            } finally {
                this.loading = false;
            }
        },

        // Delete unit via API (only if no children)
        async deleteUnit(key) {
            this.loading = true;
            try {
                const id = parseInt(key);
                await apiDelete(`sis_api/University/${id}`);
                // Refresh the tree after deleting
                await this.getHierarchy();
                this.selectedNode = null;
            } catch (error) {
                console.error("Failed to delete unit:", error);
            } finally {
                this.loading = false;
            }
        },

        // Clear selection
        clearSelection() {
            this.selectedNode = null;
            this.editedNode = null;
        },
    },
});
