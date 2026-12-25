import React, { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import image1 from "../assets/images/log1.png";
import { registerSchema } from "../utils/formvalidation";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useAuth } from "../context/AuthContext";
import api from "../api/axiosConfig";
import handleAuthError from "../utils/handleError";

const Register = () => {
  const { fetchUser, setUserData } = useAuth();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(registerSchema) });

  const handleSignup = async (data) => {
    setLoading(true);
    setError(null);

    try {
      const { email, password, confirmPassword } = data;
      const res = await api.post("/auth/register", {
        email,
        password,
        confirmPassword,
      });
      localStorage.setItem("token", res.data.token);
      if (res.data.safeUser?.role) {
        setUserData(res.data.safeUser);
      } else {
        await fetchUser();
      }
      navigate("/");
    } catch (err) {
      setError(handleAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-surface-warm min-h-screen flex items-center justify-center py-10">
      <form
        onSubmit={handleSubmit(handleSignup)}
        className="layout w-full flex justify-center lg:flex-row lg:justify-between items-center gap-12"
      >
        <div className="w-full md:max-w-[453px]">
          <h1 className="text-3xl sm:text-[34px] font-bold text-gray-900">
            Sign Up
          </h1>
          <p className="text-base text-gray-500 mb-6">
            Enter your details to create an account
          </p>

          <div className="flex flex-col gap-2">
            <label
              className="text-base font-medium text-gray-800"
              htmlFor="email"
            >
              Email <span className="text-red-500 font-bold">*</span>
            </label>
            <input
              type="email"
              id="email"
              autoComplete="email"
              {...register("email")}
              placeholder="Enter email"
              className={`w-full h-12 px-4 border bg-white rounded-xl text-sm outline-none transition-all ${
                errors.email
                  ? "border-red-500 focus:ring-2 focus:ring-red-200"
                  : "border-gray-300 focus:border-brand focus:ring-2 focus:ring-brand/20"
              }`}
            />
          </div>
          {errors.email && (
            <small className="text-red-500 text-xs mt-1 block">
              {errors.email?.message}
            </small>
          )}

          <div className="flex flex-col gap-2 mt-4">
            <label
              className="text-base font-medium text-gray-800"
              htmlFor="password"
            >
              Password <span className="text-red-500 font-bold">*</span>
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                {...register("password")}
                placeholder="Enter your password"
                className={`w-full h-12 px-4 pr-11 border bg-white rounded-xl text-sm outline-none transition-all ${
                  errors.password
                    ? "border-red-500 focus:ring-2 focus:ring-red-200"
                    : "border-gray-300 focus:border-brand focus:ring-2 focus:ring-brand/20"
                }`}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>
          </div>
          {errors.password && (
            <small className="text-red-500 text-xs mt-1 block">
              {errors.password?.message}
            </small>
          )}

          <div className="flex flex-col gap-2 mt-4 mb-2">
            <label
              className="text-base font-medium text-gray-800"
              htmlFor="confirmPassword"
            >
              Confirm Password <span className="text-red-500 font-bold">*</span>
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                {...register("confirmPassword")}
                className={`w-full h-12 px-4 pr-11 border bg-white rounded-xl text-sm outline-none transition-all ${
                  errors.confirmPassword
                    ? "border-red-500 focus:ring-2 focus:ring-red-200"
                    : "border-gray-300 focus:border-brand focus:ring-2 focus:ring-brand/20"
                }`}
              />
              <button
                type="button"
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                {showConfirmPassword ? (
                  <FiEyeOff size={18} />
                ) : (
                  <FiEye size={18} />
                )}
              </button>
            </div>
          </div>
          {errors.confirmPassword && (
            <small className="text-red-500 text-xs mt-1 block">
              {errors.confirmPassword?.message}
            </small>
          )}

          {error && (
            <p className="text-red-600 text-sm mt-3 bg-red-50 p-2.5 rounded-lg border border-red-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 mt-6 cursor-pointer bg-brand hover:bg-brand-hover disabled:opacity-50 disabled:cursor-not-allowed text-white text-[15px] font-semibold rounded-xl shadow-md shadow-brand/20 transition-colors"
          >
            {loading ? "Signing up..." : "Sign Up"}
          </button>

          <p className="text-gray-600 text-center mt-6 text-sm">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-brand font-semibold hover:underline"
            >
              Login
            </Link>
          </p>
        </div>

        <div className="hidden lg:flex shadow-2xl rounded-3xl overflow-hidden">
          <img
            src={image1}
            alt="Modern living room interior"
            className="max-w-[480px] object-cover"
          />
        </div>
      </form>
    </main>
  );
};

export default Register;
