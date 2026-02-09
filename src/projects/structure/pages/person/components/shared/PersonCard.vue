<template>
    <div class="group relative w-full h-full bg-surface-0 dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-700 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-primary-200 dark:hover:border-primary-700/50 overflow-hidden cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-surface-900"
        @click="$emit('view', person)" tabindex="0" role="button" @keydown.enter="$emit('view', person)"
        @keydown.space.prevent="$emit('view', person)">

        <!-- Hover Actions (Top Right) - Restored to standard position for better UX -->
        <div
            class="absolute top-3 right-3 flex gap-1 z-20 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0">
            <div
                class="flex items-center gap-1 p-1 rounded-lg bg-surface-0/90 dark:bg-surface-800/90 backdrop-blur-sm shadow-sm border border-surface-200 dark:border-surface-700">
                <Button variant="text" size="small" rounded
                    class="!w-7 !h-7 !p-0 text-surface-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                    @click.stop="$emit('edit', person)" v-tooltip.top="$t('edit')" tabindex="0">
                    <Pencil class="w-3.5 h-3.5" />
                </Button>
            </div>
        </div>

        <div class="flex flex-col items-center p-6 h-full">
            <!-- Avatar Section -->
            <div class="relative mb-4">
                <div
                    class="w-24 h-24 rounded-full bg-surface-50 dark:bg-surface-800 p-1 ring-1 ring-surface-200 dark:ring-surface-700 group-hover:ring-primary-100 dark:group-hover:ring-primary-900 transition-all duration-300">
                    <div
                        class="w-full h-full rounded-full overflow-hidden bg-surface-100 dark:bg-surface-700 flex items-center justify-center relative">
                        <!-- Image with subtle zoom on hover -->
                        <!-- Image with subtle zoom on hover -->
                        <img :src="person.imagePath || getAvatar(person)" :alt="person.nameAr"
                            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    </div>
                </div>
            </div>

            <!-- Identity Info -->
            <div class="text-center w-full mb-5">
                <h3 class="text-lg font-bold text-surface-900 dark:text-surface-0 leading-tight mb-1.5 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-1"
                    :title="person.nameAr">
                    {{ person.nameAr }}
                </h3>
                <div class="flex items-center justify-center">
                    <span
                        class="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 tracking-tight transition-colors group-hover:bg-primary-50 dark:group-hover:bg-primary-900/20 group-hover:text-primary-700 dark:group-hover:text-primary-300">
                        {{ person.code || person.nationalId }}
                    </span>
                </div>
            </div>

            <!-- Details List -->
            <div class="w-full flex-col gap-2.5 px-1 flex">
                <!-- Department -->
                <div v-if="person.departmentName"
                    class="flex items-center gap-2.5 text-sm text-surface-600 dark:text-surface-400 group/item">
                    <div
                        class="flex items-center justify-center w-6 h-6 rounded bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 shrink-0 transition-colors group-hover:bg-primary-100 dark:group-hover:bg-primary-900/40">
                        <Building2 class="w-3.5 h-3.5" />
                    </div>
                    <span
                        class="truncate transition-colors group-hover/item:text-surface-900 dark:group-hover/item:text-surface-200">{{
                            person.departmentName }}</span>
                </div>

                <!-- Email -->
                <div v-if="person.email"
                    class="flex items-center gap-2.5 text-sm text-surface-600 dark:text-surface-400 group/item">
                    <div
                        class="flex items-center justify-center w-6 h-6 rounded bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 shrink-0 transition-colors group-hover:bg-primary-100 dark:group-hover:bg-primary-900/40">
                        <Mail class="w-3.5 h-3.5" />
                    </div>
                    <span
                        class="truncate transition-colors group-hover/item:text-surface-900 dark:group-hover/item:text-surface-200">{{
                            person.email }}</span>
                </div>

                <!-- Location -->
                <div v-if="person.governateNameAr || person.districtNameAr"
                    class="flex items-center gap-2.5 text-sm text-surface-600 dark:text-surface-400 group/item">
                    <div
                        class="flex items-center justify-center w-6 h-6 rounded bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 shrink-0 transition-colors group-hover:bg-primary-100 dark:group-hover:bg-primary-900/40">
                        <MapPin class="w-3.5 h-3.5" />
                    </div>
                    <span
                        class="truncate transition-colors group-hover/item:text-surface-900 dark:group-hover/item:text-surface-200">
                        {{ [person.governateNameAr, person.districtNameAr].filter(Boolean).join(', ') }}
                    </span>
                </div>
            </div>

        </div>
    </div>
</template>

<script setup>
import { Building2, Mail, MapPin, Pencil, Trash, User } from 'lucide-vue-next';
import avatar1 from '@/assets/images/placeholders/avatar_1.png';
import avatar2 from '@/assets/images/placeholders/avatar_2.png';
import avatar3 from '@/assets/images/placeholders/avatar_3.png';
import avatar4 from '@/assets/images/placeholders/avatar_4.png';
import avatar5 from '@/assets/images/placeholders/avatar_5.png';

const maleAvatars = [avatar1, avatar3, avatar5];
const femaleAvatars = [avatar2, avatar4];

const props = defineProps({
    person: {
        type: Object,
        required: true,
    },
});

defineEmits(["view", "edit", "delete"]);

const getAvatar = (person) => {
    // 1: Male, 2: Female
    const gender = person.gender;
    let targetAvatars = maleAvatars; // Default to male if unknown

    if (gender === 2) {
        targetAvatars = femaleAvatars;
    } else if (gender === 1) {
        targetAvatars = maleAvatars;
    } else {
        // Mixed fallback for unknown gender
        targetAvatars = [...maleAvatars, ...femaleAvatars];
    }

    // Deterministic random: always returns same avatar for same ID
    const id = person.id || person.code || person.nationalId || 'default';
    const charCodeSum = String(id).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const index = charCodeSum % targetAvatars.length;
    return targetAvatars[index];
};
</script>
