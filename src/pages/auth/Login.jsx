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
    <div className="relative min-h-screen flex flex-col lg:flex-row overflow-hidden bg-white">
      {/* Branding Section */}
      {/* DESKTOP BRANDING SECTION */}
      <div className="relative hidden lg:flex lg:w-1/2 bg-slate-950 text-white flex-col justify-between p-12 overflow-hidden">
        {/* Decorative confetti */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="absolute left-[15%] top-[18%] h-3 w-3 rotate-45 bg-yellow-400/70" />
          <span className="absolute left-[75%] top-[12%] h-2 w-5 rotate-45 bg-blue-400/70" />
          <span className="absolute left-[85%] top-[38%] h-3 w-3 rounded-full bg-green-400/70" />
          <span className="absolute left-[25%] top-[65%] h-2 w-4 rotate-45 bg-pink-400/70" />
          <span className="absolute left-[90%] top-[75%] h-3 w-3 bg-yellow-300/70" />
          <span className="absolute left-[55%] top-[25%] h-2 w-2 rounded-full bg-red-400/70" />
        </div>

        <div className="relative z-10">
          <h1 className="text-2xl font-bold tracking-tight">
            AGIS - TaskFlow<span className="text-blue-400">.</span>
          </h1>
        </div>

        <div className="relative z-10 max-w-lg">
          <div className="mb-6 inline-flex items-center gap-3">
            <img src={LOGO} alt="ACE Global" className="h-12 w-12" />

            <span className="text-sm font-semibold tracking-widest text-blue-300">
              ACE GLOBAL INDUSTRIAL SOLUTIONS
            </span>
          </div>

          <div className="mb-6">
            <span className="inline-flex items-center rounded-full border border-yellow-400/30 bg-yellow-400/10 px-4 py-2 text-sm font-semibold text-yellow-300">
              ✨ WELCOME 2027
            </span>
          </div>

          <h2 className="text-5xl font-extrabold leading-tight">
            Happy New Year
            <span className="mt-2 block bg-gradient-to-r from-yellow-300 via-amber-400 to-orange-400 bg-clip-text text-7xl text-transparent">
              2027!
            </span>
          </h2>

          <p className="mt-6 text-lg leading-relaxed text-slate-300">
            A new year brings new opportunities, fresh beginnings and greater
            possibilities. Wishing you continued success and growth!
          </p>

          <div className="mt-10 border-l-4 border-blue-500 pl-4">
            <h3 className="text-xl font-semibold">
              Manage work. Track progress. Achieve more.
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              A centralized workspace to manage tasks, collaborate with your
              team and keep every project moving forward.
            </p>
          </div>
        </div>

        <p className="relative z-10 text-sm text-slate-500">
          © 2027 TaskFlow. All rights reserved.
        </p>
      </div>

      {/* Login / Registration Section */}
      <div className="flex-1 flex items-center justify-center px-5 py-10 sm:px-10 bg-white">
        <div className="w-full max-w-md">
          {/* Mobile Branding */}
          {/* MOBILE NEW YEAR BRANDING */}
          <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-blue-950 via-blue-800 to-indigo-950 p-5 text-white shadow-lg lg:hidden">
            {/* Colourful confetti */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <span className="absolute right-8 top-5 h-3 w-3 rotate-45 bg-yellow-400" />
              <span className="absolute right-16 top-16 h-2 w-5 rotate-45 bg-pink-400" />
              <span className="absolute left-1/2 top-4 h-2 w-2 rounded-full bg-green-400" />
              <span className="absolute bottom-8 right-10 h-3 w-3 rounded-full bg-orange-400" />
              <span className="absolute bottom-14 left-8 h-2 w-4 rotate-45 bg-blue-300" />
              <span className="absolute right-1/3 top-24 h-2 w-2 rounded-full bg-yellow-300" />
            </div>

            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold tracking-tight">
                  TaskFlow<span className="text-blue-300">.</span>
                </h1>

                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-yellow-300">
                  ✨ 2027
                </span>
              </div>

              <div className="mt-7">
                <p className="text-sm font-medium tracking-widest text-blue-200">
                  A FRESH START
                </p>

                <h2 className="mt-2 text-3xl font-extrabold leading-tight">
                  Happy New Year
                </h2>

                <h3 className="mt-1 bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-6xl font-black text-transparent">
                  2027!
                </h3>

                <p className="mt-3 max-w-xs text-sm leading-relaxed text-blue-100">
                  New beginnings, new opportunities and another year of
                  achieving great things together.
                </p>
              </div>

              <div className="mt-6 flex items-center gap-2 text-xs font-medium text-blue-200">
                <span className="h-px w-8 bg-yellow-400" />
                Wishing you success and happiness
              </div>
            </div>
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
