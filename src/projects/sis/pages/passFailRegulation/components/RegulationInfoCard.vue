<template>
    <section class="rounded-xl border border-(--surface-border,#e2e8f0) bg-(--surface-card,#fff) p-5">
        <header class="mb-[1.15rem] flex items-center justify-between">
            <div class="flex items-center gap-[0.45rem]">
                <Info class="h-4 w-4 shrink-0 text-[#135bec]" />
                <h2 class="m-0 text-[1.05rem] font-extrabold">{{ tx("regulationCard.title") }}</h2>
            </div>
            <span
                class="whitespace-nowrap rounded-full px-[0.7rem] py-[0.18rem] text-[0.72rem] font-bold"
                :class="regulation.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
            >
                {{ regulation.isActive ? tx("status.active") : tx("status.inactive") }}
            </span>
        </header>

        <div class="grid grid-cols-3 gap-x-5 gap-y-4 max-[1100px]:grid-cols-2 max-[860px]:grid-cols-1">
            <div class="col-span-2 flex flex-col gap-[0.3rem] max-[860px]:col-span-1">
                <span class="text-xs font-semibold text-slate-500">{{ tx("fields.title") }}</span>
                <span class="text-[0.88rem] font-bold text-slate-800">{{ orDash(regulation.title) }}</span>
            </div>

            <div class="col-span-2 flex flex-col gap-[0.3rem] max-[860px]:col-span-1">
                <span class="text-xs font-semibold text-slate-500">{{ tx("fields.description") }}</span>
                <span class="text-[0.88rem] font-bold text-slate-800">{{ orDash(regulation.description) }}</span>
            </div>

            <div class="flex flex-col gap-[0.3rem]">
                <span class="text-xs font-semibold text-slate-500">{{ tx("fields.university") }}</span>
                <span class="text-[0.88rem] font-bold text-slate-800">{{ orDash(displayUniversity) }}</span>
            </div>

            <div class="flex flex-col gap-[0.3rem]">
                <span class="text-xs font-semibold text-slate-500">{{ tx("fields.academicYear") }}</span>
                <span class="text-[0.88rem] font-bold text-slate-800">{{ orDash(displayAcademicYear) }}</span>
            </div>

            <div class="flex flex-col gap-[0.3rem]">
                <span class="text-xs font-semibold text-slate-500">{{ tx("fields.academicLevel") }}</span>
                <span class="text-[0.88rem] font-bold text-slate-800">{{ orDash(displayAcademicLevel) }}</span>
            </div>

            <div class="flex flex-col gap-[0.3rem]">
                <span class="text-xs font-semibold text-slate-500">{{ tx("fields.semester") }}</span>
                <span class="text-[0.88rem] font-bold text-slate-800">{{ orDash(displaySemester) }}</span>
            </div>

            <div class="flex flex-col gap-[0.3rem]">
                <span class="text-xs font-semibold text-slate-500">{{ tx("fields.priority") }}</span>
                <span class="text-[0.88rem] font-bold text-slate-800">{{ orDash(regulation.priority) }}</span>
            </div>

            <div class="flex flex-col gap-[0.3rem]">
                <span class="text-xs font-semibold text-slate-500">{{ tx("fields.isActive") }}</span>
                <span class="text-[0.82rem] font-semibold text-slate-700">
                    {{ regulation.isActive ? tx("status.active") : tx("status.inactive") }}
                </span>
            </div>
        </div>
    </section>
</template>

<script setup>
const props = defineProps({
    tx: { type: Function, required: true },
    regulation: { type: Object, required: true },
    universities: { type: Array, default: () => [] },
    years: { type: Array, default: () => [] },
    levels: { type: Array, default: () => [] },
    semesters: { type: Array, default: () => [] },
});

const orDash = (v) => (v != null && String(v).trim() !== "" ? String(v) : "-");

const displayUniversity = computed(() => {
    const name = props.regulation.universityName ?? props.regulation.UniversityName ?? "";
    if (name) return name;
    const id = props.regulation.universityId ?? props.regulation.UniversityId;
    if (id == null) return null;
    const u = props.universities.find((x) => (x.id ?? x.Id) === id);
    return u?.title ?? u?.Title ?? u?.name ?? u?.Name ?? null;
});

const displayAcademicYear = computed(() => {
    const name = props.regulation.academicYearName ?? props.regulation.AcademicYearName ?? "";
    if (name) return name;
    const id = props.regulation.academicYearId ?? props.regulation.AcademicYearId;
    if (id == null) return null;
    const y = props.years.find((x) => (x.id ?? x.Id) === id);
    return y?.title ?? y?.Title ?? y?.name ?? y?.Name ?? null;
});

const displayAcademicLevel = computed(() => {
    const name = props.regulation.academicLevelName ?? props.regulation.AcademicLevelName ?? "";
    if (name) return name;
    const id = props.regulation.academicLevelId ?? props.regulation.AcademicLevelId;
    if (id == null) return null;
    const l = props.levels.find((x) => (x.id ?? x.Id) === id);
    return l?.title ?? l?.Title ?? l?.name ?? l?.Name ?? null;
});

const displaySemester = computed(() => {
    const name = props.regulation.semesterName ?? props.regulation.SemesterName ?? "";
    if (name) return name;
    const id = props.regulation.semesterId ?? props.regulation.SemesterId;
    if (id == null) return null;
    const s = props.semesters.find((x) => (x.id ?? x.Id) === id);
    return s?.title ?? s?.Title ?? s?.name ?? s?.Name ?? null;
});
</script>
