import * as yup from 'yup';

export const registerSchema = yup.object({
    school_name: yup.string().trim().min(4, "School name must contain at least 4 characters").required("School Name is required"),
    username: yup.string().trim().min(3, "Username must contain at least 3 characters").required("Username is required"),
    shortName: yup.string().trim(),
    email: yup.string().trim().email("Please enter a valid email").required("Email is required"),
    owner_name: yup.string().trim().min(2, "Owner / Principal Name must contain at least 2 characters").required("Owner / Principal Name is required"),
    phone: yup.string().trim().matches(/^[0-9]{10}$/, "Phone number must be 10 digits").required("Phone number is required"),
    officeNo: yup.string().trim(),
    registrationNo: yup.string().trim(),
    affiliationNo: yup.string().trim(),
    websiteAddress: yup.string().trim(),
    address: yup.string().trim().min(4, "Address must contain at least 4 characters").required("School Address is required"),
    city: yup.string().trim().required("City is required"),
    state: yup.string().trim().required("State is required"),
    pincode: yup.string().trim().matches(/^[0-9]{6}$/, "Pincode must be 6 digits").required("Pincode is required"),
    password: yup.string().min(8, "Password must contain at least 8 characters.").required("Password is required."),
    confirm_password: yup.string().oneOf([yup.ref('password'), null], "Passwords must match.").required("Confirm Password is required."),
})