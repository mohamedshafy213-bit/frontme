import { useI18n } from "vue-i18n";

// HolidayType enum
export const HolidayType = {
    Recurring: 1,
    Holiday: 2,
};

// Get localized enum options for HolidayType
export const getHolidayTypeOptions = () => {
    const { t } = useI18n();
    return [
        {
            value: HolidayType.Recurring,
            label: t("sis.holidayTypeOptions.recurring"),
        },
        {
            value: HolidayType.Holiday,
            label: t("sis.holidayTypeOptions.holiday"),
        },
    ];
};

// GradingType enum
export const GradingType = {
    GPA: 1,
    Percentage: 2,
};
// Get localized enum options for GradingType
export const getGradingTypeOptions = () => {
    const { t } = useI18n();
    return [
        {
            value: GradingType.GPA,
            label: t("sis.gradingTypeOptions.gpa"),
        },
        {
            value: GradingType.Percentage,
            label: t("sis.gradingTypeOptions.percentage"),
        },
    ];
};
export const PeriodType = {
    Lecture: 1,
    Line: 2,
};
export const getPeriodTypeOptions = () => {
    const { t } = useI18n();
    return [
        { value: PeriodType.Lecture, label: t("sis.periodTypeOptions.lecture") },
        { value: PeriodType.Line, label: t("sis.periodTypeOptions.line") },
    ];
};

export const CourseStatus = {
    Active: 1,
    NotActive: 2,
    InProgress: 3,
};
export const getCourseStatusOptions = () => {
    const { t } = useI18n();
    return [
        { value: CourseStatus.Active, label: t("sis.courseStatusOptions.active") },
        { value: CourseStatus.NotActive, label: t("sis.courseStatusOptions.notActive") },
        { value: CourseStatus.InProgress, label: t("sis.courseStatusOptions.inProgress") },
    ];
};

