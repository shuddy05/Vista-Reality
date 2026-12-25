import React, { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./Components/ProtectedRoute";
import PublicRoute from "./Components/PublicRoute";
import RootLayout from "./layout/RootLayout";
import Home from "./Pages/Home";
import Loading from "./utils/Loading";

const AuthLayout = lazy(() => import("./layout/AuthLayout"));
const Login = lazy(() => import("./Pages/Login"));
const Register = lazy(() => import("./Pages/Register"));
const ForgotPassword = lazy(() => import("./Pages/ForgetPassword"));
const VerifyOTP = lazy(() => import("./Pages/VerifyOtp"));
const ResetPassword = lazy(() => import("./Pages/ResetPassword"));
const Properties = lazy(() => import("./Pages/Properties"));
const DetailedProperties = lazy(() => import("./Pages/DetailedProperties"));
const Error404 = lazy(() => import("./Pages/Error404Page"));
const SavedProperties = lazy(() => import("./Pages/SavedProperties"));
const AccountSettings = lazy(() => import("./Pages/AccountSettings"));

const AdminLayout = lazy(() => import("./layout/AdminLayout"));
const AdminRoute = lazy(() => import("./Components/AdminRoute"));
const Dashboard = lazy(() => import("./Pages/admin/Dashboard"));
const AdminProperties = lazy(() => import("./Pages/admin/AdminProperties"));
const TourRequests = lazy(() => import("./Pages/admin/TourRequests"));
const UserManagement = lazy(() => import("./Pages/admin/UserManagement"));
const AdminAcountSettings = lazy(
  () => import("./Pages/admin/AdminAcountSettings"),
);
const ListingRequests = lazy(() => import("./Pages/admin/ListingRequests"));
const EditProperty = lazy(() => import("./Pages/admin/EditProperty"));
const AddNewProperty = lazy(() => import("./Pages/admin/AddNewProperty"));

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route element={<RootLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/properties" element={<Properties />} />
              <Route
                path="/detail-properties/:id"
                element={<DetailedProperties />}
              />
              <Route
                path="/saved-properties"
                element={
                  <ProtectedRoute>
                    <SavedProperties />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/account"
                element={
                  <ProtectedRoute>
                    <AccountSettings />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route
              element={
                <PublicRoute>
                  <AuthLayout />
                </PublicRoute>
              }
            >
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/verify-otp" element={<VerifyOTP />} />
              <Route path="/reset-password" element={<ResetPassword />} />
            </Route>

            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="properties" element={<AdminProperties />} />
              <Route path="tours" element={<TourRequests />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="listings" element={<ListingRequests />} />
              <Route path="settings" element={<AdminAcountSettings />} />
              <Route path="properties/add" element={<AddNewProperty />} />
              <Route path="properties/edit/:id" element={<EditProperty />} />
            </Route>

            <Route path="*" element={<Error404 />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
