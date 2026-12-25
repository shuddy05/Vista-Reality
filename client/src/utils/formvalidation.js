import * as yup from "yup";

const strongPassword = yup
  .string()
  .required("Password is required")
  .min(6, "Password must be at least 6 characters")
  .matches(/[A-Z]/, "Password must contain at least one uppercase letter")
  .matches(/[0-9]/, "Password must contain at least one number")
  .matches(
    /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/,
    "Password must contain at least one special character",
  );

export const registerSchema = yup.object().shape({
  email: yup
    .string()
    .email("Invalid email address")
    .required("Email is required"),
  password: strongPassword,
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords must match")
    .required("Confirm password is required"),
});

export const loginSchema = yup.object().shape({
  email: yup
    .string()
    .email("Invalid email address")
    .required("Email is required"),
  password: yup
    .string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters"),
});

export const resetPasswordSchema = yup.object().shape({
  password: strongPassword,
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords must match")
    .required("Confirm password is required"),
});

export const addPropertySchema = yup.object().shape({
  title: yup.string().required("Property title is required"),
  description: yup.string().required("Property description is required"),
  type: yup.string().required("Property type is required"),
  status: yup.string().required("Property status is required"),
  price: yup
    .number()
    .required("Enter amount")
    .typeError("Enter a valid amount"),
  location: yup.string().required("Location is required"),
  rooms: yup
    .number()
    .typeError("Enter number of bedrooms")
    .required("Enter number of bedrooms"),
  bath: yup
    .number()
    .typeError("Enter number of bathrooms")
    .required("Enter number of bathrooms"),
  squareArea: yup
    .number()
    .typeError("Enter square area")
    .required("Enter square area"),
  parking: yup
    .number()
    .typeError("Enter parking number")
    .required("Enter parking number"),
  images: yup.array().of(yup.string()).min(1, "At least one image is required"),
});
