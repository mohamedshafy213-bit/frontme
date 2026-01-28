import { useI18n } from "vue-i18n";

// ArchieveType enum
export const PersonType = {
    Employee: 1,
    Student: 2,
    Instructor: 3,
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
            value: PersonType.Employee,
            label: t("enums.personType.employee"),
        },
        {
            value: PersonType.Student,
            label: t("enums.personType.student"),
        },
        {
            value: PersonType.Instructor,
            label: t("enums.personType.instructor"),
        },
    ];
};

