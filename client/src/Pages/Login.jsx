import React, { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import image1 from "../assets/images/log1.png";
import { loginSchema } from "../utils/formvalidation";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useAuth } from "../context/AuthContext";
import api from "../api/axiosConfig";
import handleAuthError from "../utils/handleError";

const Login = () => {
  const navigate = useNavigate();
  const { fetchUser, setUserData } = useAuth();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(loginSchema) });

  const handleLogin = async (data) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post("/auth/login", {
        email: data.email,
        password: data.password,
      });
      localStorage.setItem("token", res.data.token);
      let loggedUser = res.data.safeUser;
      if (loggedUser?.role) {
        setUserData(loggedUser);
      } else {
        loggedUser = await fetchUser();
      }
      navigate(loggedUser?.role === "admin" ? "/admin/dashboard" : "/");
    } catch (err) {
      setError(handleAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-surface-warm min-h-screen flex items-center justify-center py-10">
      <form
        onSubmit={handleSubmit(handleLogin)}
        className="layout w-full flex justify-center lg:flex-row lg:justify-between items-center gap-12"
      >
        <div className="w-full md:max-w-[453px]">
          <h1 className="text-3xl sm:text-[34px] font-bold text-gray-900">
            Login
          </h1>
          <p className="text-base text-gray-500 mb-6">
            Enter your details to sign in to your account
          </p>

          <div className="flex flex-col gap-2">
            <label
              className="text-base font-medium text-gray-800"
              htmlFor="email"
            >
              Email <span className="text-red-500 font-bold">*</span>
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="Enter email"
              {...register("email")}
              className={`w-full h-12 px-4 border rounded-xl text-sm outline-none bg-white transition-all ${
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
                autoComplete="current-password"
                {...register("password")}
                placeholder="Enter your password"
                className={`w-full h-12 px-4 pr-11 border rounded-xl text-sm outline-none bg-white transition-all ${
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

          {error && (
            <p className="text-red-600 text-sm mt-3 bg-red-50 p-2.5 rounded-lg border border-red-200">
              {error}
            </p>
          )}

          <div className="mt-4">
            <Link
              to="/forgot-password"
              className="text-brand hover:underline text-sm font-medium"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-8 w-full h-12 cursor-pointer bg-brand hover:bg-brand-hover disabled:opacity-60 text-white text-[15px] font-semibold rounded-xl shadow-md shadow-brand/20 transition-colors"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          <p className="text-gray-600 text-center mt-6 text-sm">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="text-brand font-semibold hover:underline"
            >
              Sign Up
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

export default Login;
