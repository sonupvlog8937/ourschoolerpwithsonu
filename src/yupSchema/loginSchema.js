import * as yup from 'yup';

export const loginSchema = yup.object({
    email: yup.string().trim().min(2, "Email or Username must contain at least 2 characters").required("Email or Username is required"),
    password: yup.string().required("Password is a required field."),
})