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

