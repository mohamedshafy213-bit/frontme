import { useI18n } from "vue-i18n";

// ArchieveType enum
export const PersonType = {
    Manager: 1,
    Student: 2,
    TeachingStaff: 3,
};


export const gender = {
    Male: 1,
    Female: 2,
};

export const getGenderOptions = () => {
    const { t } = useI18n();
    return [
        { value: gender.Male, label: t("structure.genderOptions.male") },
        { value: gender.Female, label: t("structure.genderOptions.female") },
    ];
};

// Get localized enum options for ArchieveType
export const getPersonTypeOptions = () => {
    const { t } = useI18n();
    return [
        {
            value: PersonType.Manager,
            label: t("enums.personType.manager"),
        },
        {
            value: PersonType.Student,
            label: t("enums.personType.student"),
        },
        {
            value: PersonType.TeachingStaff,
            label: t("enums.personType.teachingStaff"),
        },
    ];
};

