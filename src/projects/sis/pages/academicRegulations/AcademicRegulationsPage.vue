<template>
    <div class="flex flex-col gap-6 py-6 px-4 w-full h-full bg-surface-50 dark:bg-surface-950 overflow-y-auto">
        <!-- Page Title -->
        <div class="flex flex-col gap-2">
            <h1 class="text-3xl font-bold text-surface-900 dark:text-surface-0">
                {{ $t("sis.academicRegulations.title") }}
            </h1>
        </div>

        <!-- Tabs -->
        <Tabs v-model="activeTab" class="flex flex-col flex-1">
            <TabList>
                <Tab value="punishCourses">
                    <div class="flex items-center gap-2">
                        <Pencil class="w-4 h-4" />
                        <span>{{ $t("sis.academicRegulations.punishCourses") }}</span>
                    </div>
                </Tab>
                <Tab value="bonuses">
                    <div class="flex items-center gap-2">
                        <Award class="w-4 h-4" />
                        <span>{{ $t("sis.academicRegulations.bonuses") }}</span>
                    </div>
                </Tab>
                <Tab value="studentDistribution">
                    <div class="flex items-center gap-2">
                        <Users class="w-4 h-4" />
                        <span>{{ $t("sis.academicRegulations.studentDistribution") }}</span>
                    </div>
                </Tab>
            </TabList>

            <TabPanels>
                <!-- Punish Courses Tab -->
                <TabPanel value="punishCourses">
                    <PunishCoursesTab
                        @cancel="handleCancel"
                        @save="handleSavePunishCourses"
                    />
                </TabPanel>

                <!-- Bonuses Tab -->
                <TabPanel value="bonuses">
                    <BonusesTab
                        @cancel="handleCancel"
                        @save="handleSaveBonuses"
                    />
                </TabPanel>

                <!-- Student Distribution Tab -->
                <TabPanel value="studentDistribution">
                    <StudentDistributionTab />
                </TabPanel>
            </TabPanels>
        </Tabs>
    </div>
</template>

<script setup>
import PunishCoursesTab from "./PunishCoursesTab.vue";
import BonusesTab from "./BonusesTab.vue";
import StudentDistributionTab from "./StudentDistributionTab.vue";

// Auto-select the first tab on mount
const activeTab = ref("punishCourses");

onMounted(() => {
    // Ensure first tab is selected on component mount
    activeTab.value = "punishCourses";
});

const handleCancel = () => {
    // Reset form or navigate away
    activeTab.value = "punishCourses";
};

const handleSavePunishCourses = (courses) => {
    // TODO: Implement save logic
    console.log("Saving punish courses:", courses);
};

const handleSaveBonuses = (bonuses) => {
    // TODO: Implement save logic
    console.log("Saving bonuses:", bonuses);
};
</script>

