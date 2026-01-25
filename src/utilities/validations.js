import * as yup from "yup";
import { useI18n } from "vue-i18n";

export const validateEmail = () => {
    return yup.string().email().required().matches(REGEX_PATTERNS.email);
};
export const validateName = () => {
    return yup
        .string()
        .required()
        .matches(REGEX_PATTERNS.name)
        .min(2)
        .max(100);
};
export const validateId = () => {
    return yup.string().required().matches(REGEX_PATTERNS.id);
};
export const validatePassword = () => {
    return yup.string().required().matches(REGEX_PATTERNS.password);
};
export const validatePasswordConfirmation = () => {
    return yup
        .string()
        .required()
        .oneOf([yup.ref("password")], "Passwords must match");
};
export const validateNumber = () => {
    return yup.number("يجب ادخال ارقام فقط").required("يجب ادخال رقم").min(0);
};
export const validateCode = () => {
    return yup.string().required("يجب ادخال كود").matches(REGEX_PATTERNS.code);
};
export const validateDate = () => {
    return yup.date().required().max(Date.now()); // Ensures the date is not in the future
};
export const validateBoolean = () => {
    return yup.boolean().required();
};
export const validateMobile = () => {
    return yup
        .string()
        .required("يجب ادخال الهاتف")
        .matches(REGEX_PATTERNS.mobile, "يجب ادخال رقم هاتف صالح");
};
export const validateText = () => {
    return yup
        .string()
        .required("يجب ادخال الاسم")
        .matches(REGEX_PATTERNS.name)
        .min(0)
        .max(255);
};

export const REGEX_PATTERNS = {
    email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    mobile: /^(\+|00)(?:(?!\+0)[0-9]){8,16}$|^(\+|00)(?:(?!\+0)[0-9]){9,17}$/,
    name: /^[a-zA-Z\u0621-\u064A\u0660-\u06690-9'/_ -]+$/,
    code: /^[a-zA-Z0-9/_-]+$/,
    userName: /^[a-zA-Z][a-zA-Z0-9_.]{2,15}$/,
    password: /^(?=.*[a-zA-Z])(?=.*[0-9]).{8,}$/,
    id: /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/,
};
