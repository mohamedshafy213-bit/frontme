<template>
    <Dialog
        v-model:visible="visible"
        :title="$t('cm.conferences.attendees.selectAttendees')"
        :subtitle="$t('cm.conferences.attendees.selectAttendeesSubtitle')"
        icon="Users"
        class="max-w-4xl min-w-[1000px] h-[800px]"
        contentClass="grow flex flex-col h-full"
    >
        <!-- Two Column Layout -->
        <div class="flex gap-6 grow h-full">
            <!-- Left Panel: Available Employees or External Person Form -->
            <div class="flex flex-col gap-2 w-full">
                <!-- Mode Selector -->
                <div class="flex items-center justify-between gap-2">
                    <h3
                        class="text-lg font-semibold text-surface-700 dark:text-surface-300"
                    >
                        {{ currentModeTitle }}
                    </h3>
                    <SelectButton
                        v-model="viewMode"
                        :options="viewModeOptions"
                        optionLabel="label"
                        optionValue="value"
                        class="text-sm border border-surface-300 dark:border-surface-700 rounded-lg"
                    />
                </div>

                <!-- Employees List Mode -->
                <template v-if="viewMode === 'employees'">
                    <InputText
                        v-model="search"
                        :placeholder="$t('search')"
                        class="w-full border border-surface-200 dark:border-surface-700 rounded-lg"
                    />
                    <div
                        class="border border-surface-300 dark:border-surface-700 rounded-2xl h-full overflow-hidden"
                    >
                        <div class="h-full overflow-y-auto">
                            <div
                                v-for="employee in availableEmployees"
                                :key="employee.id"
                                class="flex items-center gap-3 p-3 hover:bg-surface-50 dark:hover:bg-surface-800 cursor-pointer border-b border-surface-100 dark:border-surface-700 last:border-b-0"
                                @click="selectEmployee(employee)"
                            >
                                <Checkbox
                                    :defaultValue="isEmployeeSelected(employee)"
                                    :binary="true"
                                    class="rounded border-surface-300 dark:border-surface-600"
                                />
                                <User class="w-4 h-4 text-surface-500" />
                                <div class="flex flex-col flex-1">
                                    <span
                                        class="text-sm font-medium text-surface-700 dark:text-surface-300"
                                    >
                                        {{ employee.firstName }}
                                        {{ employee.lastName }}
                                    </span>
                                    <span
                                        class="text-xs text-surface-500 dark:text-surface-400"
                                    >
                                        {{ employee.departmentName || "N/A" }} -
                                        {{ employee.jobName || "N/A" }}
                                    </span>
                                </div>
                            </div>
                            <div
                                v-if="availableEmployees.length === 0"
                                class="p-6 text-center text-surface-500 dark:text-surface-400"
                            >
                                {{
                                    $t(
                                        "cm.conferences.attendees.noEmployeesAvailable"
                                    )
                                }}
                            </div>
                        </div>
                    </div>
                </template>

                <!-- External Person Form Mode -->
                <template v-else>
                    <div
                        class="flex flex-col gap-4 p-4 border border-surface-300 dark:border-surface-700 rounded-2xl h-full"
                    >
                        <div class="flex flex-col gap-1">
                            <label
                                class="text-sm font-medium text-surface-700 dark:text-surface-300"
                            >
                                {{
                                    $t(
                                        "cm.conferences.attendees.externalPersonName"
                                    )
                                }}
                                *
                            </label>
                            <InputText
                                v-model="externalPerson.fullName"
                                :placeholder="
                                    $t(
                                        'cm.conferences.attendees.externalPersonName'
                                    )
                                "
                            />
                        </div>

                        <Button
                            @click="addExternalPerson"
                            :disabled="!externalPerson.fullName"
                            class="mt-4"
                        >
                            <UserPlus class="w-4 h-4" />
                            {{
                                $t("cm.conferences.attendees.addExternalPerson")
                            }}
                        </Button>
                    </div>
                </template>
            </div>

            <!-- Transfer Controls -->
            <div class="flex flex-col justify-center items-center gap-4">
                <Button
                    v-if="viewMode === 'employees'"
                    @click="transferSelected"
                    :disabled="selectedEmployeesToTransfer.length === 0"
                    class="p-2!"
                >
                    <ChevronRight class="w-4 h-4 rtl:rotate-180" />
                </Button>
                <Button
                    v-if="viewMode === 'employees'"
                    @click="transferAll"
                    :disabled="availableEmployees.length === 0"
                    variant="outline"
                    class="p-2!"
                >
                    <ChevronsRight class="w-4 h-4 rtl:rotate-180" />
                </Button>
                <div v-else class="w-[34px]"></div>
            </div>

            <!-- Right Panel: Selected Attendees -->
            <div class="flex flex-col gap-3 w-full">
                <div class="flex items-center justify-between gap-2">
                    <h3
                        class="text-lg font-semibold text-surface-700 dark:text-surface-300"
                    >
                        {{ $t("cm.conferences.attendees.selectedAttendees") }}
                    </h3>
                    <Button
                        v-if="selectedAttendees.length > 0"
                        variant="text"
                        size="small"
                        @click="selectedAttendees = []"
                        class="text-red-500! hover:text-red-700! hover:bg-red-50! dark:hover:bg-red-950! p-1!"
                    >
                        <X class="w-4 h-4" />
                        <span class="text-sm font-medium">
                            {{ $t("clearAll") }}
                        </span>
                    </Button>
                </div>

                <div
                    class="border border-surface-300 dark:border-surface-700 rounded-2xl h-full overflow-hidden"
                >
                    <div class="h-full overflow-y-auto">
                        <draggable
                            v-model="selectedAttendees"
                            tag="div"
                            itemKey="id"
                            :animation="200"
                            handle=".drag-handle"
                        >
                            <template #item="{ element: attendee, index }">
                                <div
                                    class="flex items-center gap-3 p-3 hover:bg-surface-50 dark:hover:bg-surface-800 border-b border-surface-100 dark:border-surface-700 last:border-b-0"
                                >
                                    <div
                                        v-if="selectedAttendees.length > 1"
                                        class="drag-handle cursor-move p-1 hover:bg-surface-100 dark:hover:bg-surface-700 rounded transition-colors"
                                    >
                                        <GripVertical
                                            class="w-5 h-5 text-surface-400 dark:text-surface-500"
                                        />
                                    </div>

                                    <!-- Icon based on type -->
                                    <div
                                        class="flex items-center justify-center w-8 h-8 rounded-full"
                                        :class="
                                            attendee.isInternal
                                                ? 'bg-blue-100 dark:bg-blue-900'
                                                : 'bg-purple-100 dark:bg-purple-900'
                                        "
                                    >
                                        <User
                                            v-if="attendee.isInternal"
                                            class="w-4 h-4 text-blue-600 dark:text-blue-400"
                                        />
                                        <UserPlus
                                            v-else
                                            class="w-4 h-4 text-purple-600 dark:text-purple-400"
                                        />
                                    </div>

                                    <div class="flex flex-col flex-1">
                                        <div class="flex items-center gap-2">
                                            <span
                                                class="text-sm font-medium text-surface-700 dark:text-surface-300"
                                            >
                                                {{ index + 1 }}.
                                            </span>
                                            <span
                                                class="text-sm font-medium text-surface-700 dark:text-surface-300"
                                            >
                                                {{ getAttendeeName(attendee) }}
                                            </span>
                                            <span
                                                class="text-xs px-2 py-0.5 rounded-full"
                                                :class="
                                                    attendee.isInternal
                                                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                                                        : 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300'
                                                "
                                            >
                                                {{
                                                    attendee.isInternal
                                                        ? $t(
                                                              "cm.conferences.attendees.internal"
                                                          )
                                                        : $t(
                                                              "cm.conferences.attendees.external"
                                                          )
                                                }}
                                            </span>
                                        </div>
                                        <span
                                            class="text-xs text-surface-500 dark:text-surface-400"
                                        >
                                            {{ getAttendeeDetails(attendee) }}
                                        </span>
                                    </div>

                                    <Button
                                        type="button"
                                        variant="text"
                                        size="small"
                                        @click.stop="removeAttendee(attendee)"
                                        class="text-red-500! hover:text-red-700! hover:bg-red-50! dark:hover:bg-red-950! p-1!"
                                    >
                                        <X class="w-4 h-4" />
                                    </Button>
                                </div>
                            </template>
                        </draggable>
                        <div
                            v-if="selectedAttendees.length === 0"
                            class="p-6 text-center text-surface-500 dark:text-surface-400"
                        >
                            {{
                                $t(
                                    "cm.conferences.attendees.noAttendeesSelected"
                                )
                            }}
                        </div>
                    </div>
                </div>

                <!-- Summary -->
                <div
                    class="flex gap-4 text-sm text-surface-600 dark:text-surface-400 px-2"
                >
                    <div class="flex items-center gap-1">
                        <div class="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span
                            >{{ internalCount }}
                            {{ $t("cm.conferences.attendees.internal") }}</span
                        >
                    </div>
                    <div class="flex items-center gap-1">
                        <div class="w-3 h-3 rounded-full bg-purple-500"></div>
                        <span
                            >{{ externalCount }}
                            {{ $t("cm.conferences.attendees.external") }}</span
                        >
                    </div>
                </div>
            </div>
        </div>

        <template #footer>
            <div class="flex justify-end gap-2">
                <Button variant="outline" @click="visible = false">
                    {{ $t("cancel") }}
                </Button>
                <Button @click="confirmSelection">
                    {{ $t("confirm") }}
                </Button>
            </div>
        </template>
    </Dialog>
</template>

<script setup>
import { useConferenceStore } from "@/projects/correspondence/stores/conferenceStore";
import { AttendeeType } from "@/projects/correspondence/enums";
import draggable from "vuedraggable";

const selectedAttendees = defineModel("selectedAttendees");
const visible = defineModel("visible");
const conferenceStore = useConferenceStore();
const selectedEmployeesToTransfer = ref([]);
const search = ref("");
const viewMode = ref("employees");
const externalPerson = ref({
    fullName: "",
});

const { t } = useI18n();

const viewModeOptions = computed(() => [
    { label: t("cm.conferences.attendees.employeesList"), value: "employees" },
    {
        label: t("cm.conferences.attendees.externalPersonForm"),
        value: "external",
    },
]);

const currentModeTitle = computed(() => {
    return viewMode.value === "employees"
        ? t("cm.conferences.attendees.availableEmployees")
        : t("cm.conferences.attendees.addExternalPerson");
});

const availableEmployees = computed(() => {
    return conferenceStore.employees.filter(
        (employee) =>
            !selectedAttendees.value.some(
                (selected) => selected.isInternal && selected.id === employee.id
            ) &&
            (`${employee.firstName} ${employee.lastName}`
                .toLowerCase()
                .includes(search.value.toLowerCase()) ||
                (employee.departmentName || "")
                    .toLowerCase()
                    .includes(search.value.toLowerCase()) ||
                (employee.jobName || "")
                    .toLowerCase()
                    .includes(search.value.toLowerCase()))
    );
});

const internalCount = computed(() => {
    return selectedAttendees.value.filter((a) => a.isInternal).length;
});

const externalCount = computed(() => {
    return selectedAttendees.value.filter((a) => !a.isInternal).length;
});

watch(visible, (newValue) => {
    if (newValue) {
        loadEmployees();
    }
});

const loadEmployees = async () => {
    try {
        await conferenceStore.getEmployees();
    } catch (error) {
        console.error("Error loading employees:", error);
    }
};

const isEmployeeSelected = (employee) => {
    return selectedEmployeesToTransfer.value.some(
        (selected) => selected.id === employee.id
    );
};

const selectEmployee = (employee) => {
    const index = selectedEmployeesToTransfer.value.findIndex(
        (e) => e.id === employee.id
    );
    if (index > -1) {
        selectedEmployeesToTransfer.value.splice(index, 1);
    } else {
        selectedEmployeesToTransfer.value.push(employee);
    }
};

const transferSelected = () => {
    const newAttendees = selectedEmployeesToTransfer.value.map((employee) => ({
        id: employee.id,
        firstName: employee.firstName,
        lastName: employee.lastName,
        departmentName: employee.departmentName,
        jobName: employee.jobName,
        isInternal: true,
    }));
    selectedAttendees.value = [...selectedAttendees.value, ...newAttendees];
    selectedEmployeesToTransfer.value = [];
};

const transferAll = () => {
    const newAttendees = availableEmployees.value.map((employee) => ({
        id: employee.id,
        firstName: employee.firstName,
        lastName: employee.lastName,
        departmentName: employee.departmentName,
        jobName: employee.jobName,
        isInternal: true,
    }));
    selectedAttendees.value = [...selectedAttendees.value, ...newAttendees];
    selectedEmployeesToTransfer.value = [];
};

const addExternalPerson = () => {
    if (!externalPerson.value.fullName) return;

    const newExternalAttendee = {
        id: crypto.randomUUID(),
        fullName: externalPerson.value.fullName,
        isInternal: false,
    };

    selectedAttendees.value = [...selectedAttendees.value, newExternalAttendee];

    // Reset form
    externalPerson.value = {
        fullName: "",
    };
};

const removeAttendee = (attendee) => {
    selectedAttendees.value = selectedAttendees.value.filter(
        (a) => a.id !== attendee.id
    );
};

const getAttendeeName = (attendee) => {
    if (attendee.isInternal) {
        return `${attendee.firstName} ${attendee.lastName}`;
    }
    return attendee.fullName;
};

const getAttendeeDetails = (attendee) => {
    if (attendee.isInternal) {
        return `${attendee.departmentName || "N/A"} - ${
            attendee.jobName || "N/A"
        }`;
    }
    return t("cm.conferences.attendees.external");
};

const confirmSelection = () => {
    visible.value = false;
};

onMounted(() => {
    loadEmployees();
});
</script>
