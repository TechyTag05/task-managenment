import { useState } from "react";
import { useForm } from "react-hook-form";
import { postAPI } from "../../Constants/apiServices";
import { apiUrls } from "../../Constants/apiURL";
import { displayToast } from "../../Constants/ToastDisplay";
import { useNavigate } from "react-router-dom";
import LOGO from "../../../public/logo-new.png";
import { useAuth } from "../../context/AuthContext";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [isLoading, setisLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm();

  const password = watch("password");

  const onSubmit = async (data) => {
    try {
      setisLoading(true);
      const res = await postAPI(`${apiUrls.auth}`, {
        employee_code: data.employee_code,
        password: data.password,
      });
      setisLoading(false);
      if (res?.success) {
        login(res.data);

        displayToast("Login successful!", "success");
        navigate("/dashboard");
      } else {
        displayToast(res?.message || "Login failed", "error");
      }
    } catch (error) {
      console.error("Login error:", error);
      displayToast("Something went wrong", "error");
    }
  };

  const switchForm = () => {
    setIsRegister((prev) => !prev);
    setShowPassword(false);
    reset();
  };

  const inputClass = (hasError) =>
    `w-full h-12 px-4 rounded-lg border outline-none transition
    focus:ring-2 focus:ring-blue-100
    ${
      hasError
        ? "border-red-500 focus:border-red-500"
        : "border-slate-200 focus:border-blue-500"
    }`;

  return (
    <div className="min-h-screen flex">
      {/* Branding Section */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-950 text-white flex-col justify-between p-12">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            AGIS - TaskFlow<span className="text-blue-400">.</span>
          </h1>
        </div>

        <div className="max-w-lg">
          <div className="mb-6 inline-flex rounded-xl text-blue-400">
            <img src={LOGO} alt="Illustration" className="w-12 h-12 mr-4" />
            {/* <span className="text-3xl">AGIS</span> */}
          </div>

          <h2 className="text-4xl xl:text-5xl font-bold leading-tight mb-6">
            Manage work.
            <br />
            Track progress.
            <br />
            Achieve more.
          </h2>

          <p className="text-slate-400 text-lg leading-relaxed">
            A centralized workspace to manage tasks, collaborate with your team
            and keep every project moving forward.
          </p>
        </div>

        <p className="text-sm text-slate-500">
          © 2026 TaskFlow. All rights reserved.
        </p>
      </div>

      {/* Login / Registration Section */}
      <div className="flex-1 flex items-center justify-center px-5 py-10 sm:px-10 bg-white">
        <div className="w-full max-w-md">
          {/* Mobile Branding */}
          <div className="lg:hidden mb-10">
            <h1 className="text-2xl font-bold text-slate-900">
              TaskFlow<span className="text-blue-600">.</span>
            </h1>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900">
              {isRegister ? "Create an account" : "Welcome back"}
            </h2>

            <p className="text-slate-500 mt-2">
              {isRegister
                ? "Create your account to get started with TaskFlow."
                : "Enter your credentials to access your account."}
            </p>
          </div>

          {/* Form */}
          <form
            className="space-y-5"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            {/* Full Name */}
            {isRegister && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Full name
                </label>

                <input
                  type="text"
                  placeholder="Enter your full name"
                  className={inputClass(errors.fullName)}
                  {...register("fullName", {
                    required: "Full name is required",
                    minLength: {
                      value: 3,
                      message: "Name must be at least 3 characters",
                    },
                  })}
                />

                {errors.fullName && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.fullName.message}
                  </p>
                )}
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Employee Code
              </label>

              <input
                type="text"
                placeholder="Enter your employee code"
                className={inputClass(errors.employee_code)}
                {...register("employee_code", {
                  required: "Employee code is required",
                })}
              />

              {errors.employee_code && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.employee_code.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className={`${inputClass(errors.password)} pr-16`}
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters",
                    },
                  })}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-blue-600"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {errors.password && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            {isRegister && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Confirm password
                </label>

                <input
                  type="password"
                  placeholder="Confirm your password"
                  className={inputClass(errors.confirmPassword)}
                  {...register("confirmPassword", {
                    required: "Please confirm your password",
                    validate: (value) =>
                      value === password || "Passwords do not match",
                  })}
                />

                {errors.confirmPassword && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 disabled:opacity-70 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition shadow-sm flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-2 h-2 bg-white rounded-full animate-bounce"></span>
                </span>
              ) : isRegister ? (
                "Create account"
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          {/* Switch Login / Register */}
          {/*<div className="mt-8 text-center text-sm text-slate-600">
            {isRegister
              ? "Already have an account? "
              : "Don't have an account? "}

            <button
              type="button"
              onClick={switchForm}
              className="text-blue-600 font-semibold hover:text-blue-700"
            >
              {isRegister ? "Sign in" : "Register"}
            </button>
          </div>*/}
        </div>
      </div>
    </div>
  );
};

export default Login;
