import React, { useState, useEffect } from "react";
import { FiEye, FiEyeOff, FiAlertTriangle } from "react-icons/fi";
import { IoClose } from "react-icons/io5";
import image from "../assets/images/newpass.jpg";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

const passwordSchema = yup.object({
  currentPassword: yup.string().required("Current password is required"),
  newPassword: yup
    .string()
    .min(6, "Password must be at least 6 characters")
    .required("New password is required"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("newPassword")], "Passwords must match")
    .required("Confirm password is required"),
});

const AccountSettings = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [passwordSuccess, setPasswordSuccess] = useState(null);
  const [passwordError, setPasswordError] = useState(null);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [notificationPref, setNotificationPref] = useState(
    () => localStorage.getItem("vista_notification_pref") || "email",
  );

  useEffect(() => {
    localStorage.setItem("vista_notification_pref", notificationPref);
  }, [notificationPref]);

  useEffect(() => {
    if (!showDeleteModal) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setShowDeleteModal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showDeleteModal]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: yupResolver(passwordSchema) });

  const handleUpdatePassword = async (data) => {
    setPasswordLoading(true);
    setPasswordError(null);
    setPasswordSuccess(null);
    try {
      await api.post("/auth/update-password", {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      setPasswordSuccess("Password updated successfully!");
      reset();
    } catch (err) {
      setPasswordError(
        err.response?.data?.message || "Failed to update password",
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    setDeleteError(null);
    try {
      await api.delete("/auth/delete-account");
      logout();
      navigate("/login");
    } catch (err) {
      setDeleteError(
        err.response?.data?.message || "Failed to delete account",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <main className="bg-[#f6feff] min-h-screen pb-16">
      <div className="layout py-8">
        <div>
          <h1 className="text-[28px] font-bold text-gray-900">My Account</h1>
          <p className="text-base text-gray-500 mb-10">
            Manage your account settings and security preferences
          </p>
        </div>

        <div className="w-full max-w-[804px] mx-auto">
          <section className="flex flex-col gap-8">
            {/* Profile Info */}
            <div className="shadow-xs hover:shadow-md transition-shadow rounded-2xl p-6 flex flex-col gap-6 bg-white border border-gray-100">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                <img
                  src={image}
                  alt="Account avatar"
                  width={96}
                  height={96}
                  className="w-24 h-24 rounded-full object-cover ring-4 ring-purple-100 shrink-0"
                />
                <div className="flex-1 text-center sm:text-left">
                  <h2 className="text-lg font-bold text-gray-900">
                    {user?.email?.split("@")[0] || "Account"}
                  </h2>
                  <p className="text-sm text-gray-500 mt-0.5">{user?.email}</p>
                  <span className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold bg-brand-soft text-brand capitalize">
                    {user?.role || "user"} Account
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm pt-2 border-t border-gray-100">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="account-email"
                    className="font-medium text-gray-700"
                  >
                    Email Address
                  </label>
                  <input
                    id="account-email"
                    type="email"
                    value={user?.email || ""}
                    readOnly
                    className="w-full outline-none text-sm px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="account-role"
                    className="font-medium text-gray-700"
                  >
                    Account Role
                  </label>
                  <input
                    id="account-role"
                    type="text"
                    value={user?.role === "admin" ? "Administrator" : "Standard User"}
                    readOnly
                    className="w-full outline-none text-sm px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            {/* Security Settings */}
            <div className="bg-white shadow-xs hover:shadow-md transition-shadow rounded-2xl p-6 flex flex-col gap-6 border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">
                Security Settings
              </h2>
              <form onSubmit={handleSubmit(handleUpdatePassword)}>
                <h3 className="text-base font-semibold text-gray-800 mb-3">
                  Change Password
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="currentPassword"
                      className="text-sm font-medium text-gray-700"
                    >
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        id="currentPassword"
                        type={showCurrentPassword ? "text" : "password"}
                        placeholder="••••••••"
                        {...register("currentPassword")}
                        className="w-full outline-none text-sm px-4 pr-10 py-3.5 bg-[#FBFBFB] border border-gray-200 rounded-xl focus:border-brand focus:bg-white transition-all"
                      />
                      <button
                        type="button"
                        aria-label={
                          showCurrentPassword
                            ? "Hide current password"
                            : "Show current password"
                        }
                        onClick={() => setShowCurrentPassword((p) => !p)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                      >
                        {showCurrentPassword ? (
                          <FiEyeOff size={16} />
                        ) : (
                          <FiEye size={16} />
                        )}
                      </button>
                    </div>
                    {errors.currentPassword && (
                      <p className="text-red-500 text-xs">
                        {errors.currentPassword?.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="newPassword"
                      className="text-sm font-medium text-gray-700"
                    >
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        id="newPassword"
                        type={showNewPassword ? "text" : "password"}
                        placeholder="••••••••"
                        {...register("newPassword")}
                        className="w-full outline-none text-sm px-4 pr-10 py-3.5 bg-[#FBFBFB] border border-gray-200 rounded-xl focus:border-brand focus:bg-white transition-all"
                      />
                      <button
                        type="button"
                        aria-label={
                          showNewPassword
                            ? "Hide new password"
                            : "Show new password"
                        }
                        onClick={() => setShowNewPassword((p) => !p)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                      >
                        {showNewPassword ? (
                          <FiEyeOff size={16} />
                        ) : (
                          <FiEye size={16} />
                        )}
                      </button>
                    </div>
                    {errors.newPassword && (
                      <p className="text-red-500 text-xs">
                        {errors.newPassword?.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="confirmNewPassword"
                      className="text-sm font-medium text-gray-700"
                    >
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        id="confirmNewPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="••••••••"
                        {...register("confirmPassword")}
                        className="w-full outline-none text-sm px-4 pr-10 py-3.5 bg-[#FBFBFB] border border-gray-200 rounded-xl focus:border-brand focus:bg-white transition-all"
                      />
                      <button
                        type="button"
                        aria-label={
                          showConfirmPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                        onClick={() => setShowConfirmPassword((p) => !p)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                      >
                        {showConfirmPassword ? (
                          <FiEyeOff size={16} />
                        ) : (
                          <FiEye size={16} />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-red-500 text-xs">
                        {errors.confirmPassword?.message}
                      </p>
                    )}
                  </div>
                </div>

                {passwordError && (
                  <p className="text-red-600 text-sm mt-3 bg-red-50 p-2.5 rounded-lg border border-red-200">
                    {passwordError}
                  </p>
                )}
                {passwordSuccess && (
                  <p className="text-green-700 text-sm mt-3 bg-green-50 p-2.5 rounded-lg border border-green-200">
                    {passwordSuccess}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="bg-brand hover:bg-brand-hover cursor-pointer mt-5 w-full md:w-auto text-white font-medium px-6 py-3 rounded-xl disabled:opacity-50 shadow-md shadow-brand/20 transition-colors"
                >
                  {passwordLoading ? "Updating..." : "Update Password"}
                </button>
              </form>
            </div>

            {/* Notification Preferences */}
            <div className="bg-white shadow-xs hover:shadow-md transition-shadow rounded-2xl p-6 flex flex-col gap-4 border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">
                Notification Preferences
              </h2>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="notification"
                  checked={notificationPref === "email"}
                  onChange={() => setNotificationPref("email")}
                  className="accent-brand"
                />
                <span className="text-sm text-gray-700">
                  Receive Email Notifications
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="notification"
                  checked={notificationPref === "sms"}
                  onChange={() => setNotificationPref("sms")}
                  className="accent-brand"
                />
                <span className="text-sm text-gray-700">
                  Receive SMS Alerts
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="notification"
                  checked={notificationPref === "none"}
                  onChange={() => setNotificationPref("none")}
                  className="accent-brand"
                />
                <span className="text-sm text-gray-700">
                  Mute Promotional Alerts
                </span>
              </label>
            </div>

            {/* Danger Zone */}
            <div className="bg-white shadow-xs rounded-2xl p-6 flex flex-col gap-4 border border-red-100">
              <h2 className="text-red-600 text-lg font-bold">Danger Zone</h2>
              <div className="bg-red-50 p-5 rounded-2xl border border-red-200/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-red-900">
                    Delete this account
                  </p>
                  <p className="text-xs text-red-600 mt-1">
                    Once you delete your account, there is no going back. Please
                    be certain.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  className="bg-red-600 hover:bg-red-700 cursor-pointer rounded-xl py-2.5 px-5 text-white text-sm font-semibold shrink-0 shadow-sm transition-colors"
                >
                  Delete Account
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-title"
          onClick={() => !deleteLoading && setShowDeleteModal(false)}
          className="fixed inset-0 bg-black/55 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100 flex flex-col gap-5 animate-scale-in"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <FiAlertTriangle size={20} />
                </div>
                <div>
                  <h3
                    id="delete-account-title"
                    className="text-lg font-bold text-gray-900"
                  >
                    Delete Account
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    This action is permanent and cannot be undone.
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close confirmation dialog"
                onClick={() => !deleteLoading && setShowDeleteModal(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer p-1"
              >
                <IoClose size={20} />
              </button>
            </div>

            <p className="text-sm text-gray-700 bg-gray-50 p-3.5 rounded-xl border border-gray-200">
              Are you sure you want to permanently delete your account{" "}
              <strong className="text-gray-900">{user?.email}</strong>?
            </p>

            {deleteError && (
              <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-200">
                {deleteError}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleteLoading}
                className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deleteLoading}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-medium cursor-pointer shadow-sm transition-colors disabled:opacity-50"
              >
                {deleteLoading ? "Deleting..." : "Yes, Delete Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default AccountSettings;
