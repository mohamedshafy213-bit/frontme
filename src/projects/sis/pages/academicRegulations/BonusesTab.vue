<template>
    <div class="flex flex-col gap-6 pt-6">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div class="flex flex-col gap-2">
                <h2 class="text-xl font-bold text-surface-900 dark:text-surface-0">
                    {{ $t("sis.academicRegulations.bonusIncentives") }}
                </h2>
                <p class="text-sm text-surface-600 dark:text-surface-400">
                    {{ $t("sis.academicRegulations.bonusIncentivesDescription") }}
                </p>
            </div>

            <!-- Action Buttons -->
            <div class="flex justify-end gap-3">
                <Button
                    outlined
                    @click="handleCancel"
                    class="px-6"
                >
                    {{ $t("cancel") }}
                </Button>
                <Button
                    @click="handleSave"
                    class="px-6"
                >
                    <Save class="w-4 h-4" />
                    <span>{{ $t("sis.academicRegulations.saveChanges") }}</span>
                </Button>
            </div>
        </div>

        <!-- Seniority-Based Bonus -->
        <div class="flex flex-col gap-4 p-6 bg-surface-0 dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700">
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <div class="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                        <Shield class="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div class="flex flex-col">
                        <h3 class="text-lg font-semibold text-surface-900 dark:text-surface-0">
                            {{ $t("sis.academicRegulations.seniorityBasedBonus") }}
                        </h3>
                        <p class="text-sm text-surface-600 dark:text-surface-400">
                            {{ $t("sis.academicRegulations.seniorityBasedBonusDescription") }}
                        </p>
                    </div>
                </div>
                <ToggleSwitch v-model="bonuses.seniority.enabled" />
            </div>

            <div v-if="bonuses.seniority.enabled" class="flex flex-col gap-4 pt-4 border-t border-surface-200 dark:border-surface-700">
                <div
                    v-for="(level, index) in bonuses.seniority.levels"
                    :key="index"
                    class="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-surface-50 dark:bg-surface-800 rounded-lg"
                >
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                            {{ $t("sis.academicRegulations.militaryRank") }}
                        </label>
                        <Select
                            v-model="level.militaryRankId"
                            :options="militaryRankStore.getMilitaryRanks"
                            :optionLabel="$i18n.locale === 'ar' ? 'nameAr' : 'nameEn'"
                            optionValue="id"
                            :placeholder="$t('sis.academicRegulations.militaryRank')"
                            :filter="true"
                        />
                    </div>
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                            {{ $t("sis.academicRegulations.bonusPoints") }}
                        </label>
                        <div class="flex items-center gap-2">
                            <InputText
                                v-model.number="level.value"
                                type="number"
                                min="0"
                                step="0.1"
                                class="flex-1"
                            />
                            <span class="text-sm font-medium text-surface-600 dark:text-surface-400 px-3">
                                %
                            </span>
                            <Button
                                v-if="bonuses.seniority.levels.length > 1"
                                text
                                severity="danger"
                                @click="removeBonusLevel('seniority', index)"
                                class="!p-2"
                            >
                                <X class="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>
                <Button
                    outlined
                    @click="addBonusLevel('seniority')"
                    class="w-fit"
                >
                    <Plus class="w-4 h-4" />
                    <span>{{ $t("sis.academicRegulations.addBonusLevel") }}</span>
                </Button>
            </div>
        </div>

        <!-- Sports-Based Bonus -->
        <div class="flex flex-col gap-4 p-6 bg-surface-0 dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700">
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <div class="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30">
                        <Trophy class="w-5 h-5 text-orange-600 dark:text-orange-400" />
                    </div>
                    <div class="flex flex-col">
                        <h3 class="text-lg font-semibold text-surface-900 dark:text-surface-0">
                            {{ $t("sis.academicRegulations.sportsBasedBonus") }}
                        </h3>
                        <p class="text-sm text-surface-600 dark:text-surface-400">
                            {{ $t("sis.academicRegulations.sportsBasedBonusDescription") }}
                        </p>
                    </div>
                </div>
                <ToggleSwitch v-model="bonuses.sports.enabled" />
            </div>

            <div v-if="bonuses.sports.enabled" class="flex flex-col gap-4 pt-4 border-t border-surface-200 dark:border-surface-700">
                <div
                    v-for="(level, index) in bonuses.sports.levels"
                    :key="index"
                    class="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-surface-50 dark:bg-surface-800 rounded-lg"
                >
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                            {{ $t("sis.academicRegulations.medallion") }}
                        </label>
                        <Select
                            v-model="level.medallionId"
                            :options="medallionStore.getMedallions"
                            :optionLabel="$i18n.locale === 'ar' ? 'nameAr' : 'nameEn'"
                            optionValue="id"
                            :placeholder="$t('sis.academicRegulations.medallion')"
                            :filter="true"
                        />
                    </div>
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-medium text-surface-700 dark:text-surface-300 required">
                            {{ $t("sis.academicRegulations.bonusPoints") }}
                        </label>
                        <div class="flex items-center gap-2">
                            <span class="text-sm font-medium text-surface-600 dark:text-surface-400 px-2">
                                +
                            </span>
                            <InputText
                                v-model.number="level.value"
                                type="number"
                                min="0"
                                class="flex-1"
                            />
                            <Button
                                v-if="bonuses.sports.levels.length > 1"
                                text
                                severity="danger"
                                @click="removeBonusLevel('sports', index)"
                                class="!p-2"
                            >
                                <X class="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>
                <Button
                    outlined
                    @click="addBonusLevel('sports')"
                    class="w-fit"
                >
                    <Plus class="w-4 h-4" />
                    <span>{{ $t("sis.academicRegulations.addBonusLevel") }}</span>
                </Button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useMilitaryRankStore } from "@/projects/structure/stores/militaryRankStore";
import { useMedallionStore } from "@/projects/structure/stores/medallionStore";

const militaryRankStore = useMilitaryRankStore();
const medallionStore = useMedallionStore();

const bonuses = ref({
    seniority: {
        enabled: false,
        levels: [
            { militaryRankId: null, value: 0 }
        ]
    },
    sports: {
        enabled: false,
        levels: [
            { medallionId: null, value: 0 }
        ]
    }
});

const emit = defineEmits(['cancel', 'save']);

const addBonusLevel = (type) => {
    if (type === 'seniority') {
        bonuses.value[type].levels.push({
            militaryRankId: null,
            value: 0
        });
    } else if (type === 'sports') {
        bonuses.value[type].levels.push({
            medallionId: null,
            value: 0
        });
    }
};

const removeBonusLevel = (type, index) => {
    if (bonuses.value[type].levels.length > 1) {
        bonuses.value[type].levels.splice(index, 1);
    }
};

const handleCancel = () => {
    emit('cancel');
};

const handleSave = () => {
    emit('save', bonuses.value);
};
</script>

