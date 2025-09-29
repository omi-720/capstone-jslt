// app/(auth)/login/LoginForm.tsx
"use client";

import React, { useState, useEffect, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "@/store/store";
import { loginUser, resetLoginDisabled } from "@/store/authSlice";
import { loginSchema } from "@/schemas/authSchemas";
import { toast } from "react-toastify";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Shield,
  Users,
  Award,
  CheckCircle,
  X,
} from "lucide-react";

interface Validation {
  message: string;
  valid: boolean;
}

export default function LoginForm() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ email: string[]; password: string[] }>(
    { email: [], password: [] }
  );
  const [remainingTime, setRemainingTime] = useState<number>(0);

  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const searchParams = useSearchParams();

  const { loading, error, loginDisabledUntil } = useSelector(
    (state: RootState) => state.auth
  );
  const sessionExpired = searchParams.get("sessionExpired");

  // Password validation rules
  const passwordRequirements = [
    {
      test: (val: string) => val.length >= 8,
      message: "Password must be at least 8 characters",
    },
    {
      test: (val: string) => /[A-Z]/.test(val),
      message: "Password must contain at least one uppercase letter",
    },
    {
      test: (val: string) => /[a-z]/.test(val),
      message: "Password must contain at least one lowercase letter",
    },
    {
      test: (val: string) => /[0-9]/.test(val),
      message: "Password must contain at least one number",
    },
    {
      test: (val: string) => /[^A-Za-z0-9]/.test(val),
      message: "Password must contain at least one special character",
    },
  ];

  const passwordValidations: Validation[] = passwordRequirements.map((req) => ({
    message: req.message,
    valid: req.test(password),
  }));

  // Email validation rules
  const emailRequirements = [
    {
      test: (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      message: "Must be a valid email format",
    },
  ];
  const emailValidations: Validation[] = emailRequirements.map((req) => ({
    message: req.message,
    valid: req.test(email),
  }));

  // Show toast on error
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // Countdown for rate limit
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (loginDisabledUntil && Date.now() < loginDisabledUntil) {
      interval = setInterval(() => {
        const timeLeft = Math.max(0, loginDisabledUntil - Date.now());
        setRemainingTime(Math.ceil(timeLeft / 1000));

        if (timeLeft <= 0) {
          dispatch(resetLoginDisabled());
          setRemainingTime(0);
          if (interval) clearInterval(interval);
        }
      }, 100);
    } else {
      setRemainingTime(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [loginDisabledUntil, dispatch]);

  const isLoginDisabled = loginDisabledUntil && Date.now() < loginDisabledUntil;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (isLoginDisabled) return;

    const result = loginSchema.safeParse({ email, password });

    if (!result.success) {
      const fieldErrors = result.error.issues.reduce<Record<string, string[]>>(
        (acc: Record<string, string[]>, err) => {
          // ZodIssue.path is PropertyKey[], so cast to string if possible
          const field =
            typeof err.path?.[0] === "string" ||
            typeof err.path?.[0] === "number"
              ? String(err.path?.[0])
              : undefined;
          if (field) acc[field] = [...(acc[field] || []), err.message];
          return acc;
        },
        {}
      );

      setErrors({
        email: fieldErrors.email || [],
        password: fieldErrors.password || [],
      });
      return;
    }

    setErrors({ email: [], password: [] });

    try {
      await dispatch(loginUser({ email, password })).unwrap();
      router.push("/dashboard");
    } catch {}
  };

  const getButtonText = () => {
    if (loading) return "Signing In...";
    if (isLoginDisabled && remainingTime > 0)
      return `Please wait ${remainingTime}s`;
    return "Sign In";
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Left Hero Section */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 bg-gradient-to-br from-red-600 via-red-500 to-blue-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative z-10 flex flex-col justify-center px-8 xl:px-16 2xl:px-24">
          <div className="mb-12">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center">
                <Shield className="w-8 h-8 text-red-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">HDFC Life</h2>
                <p className="text-sm opacity-90">Sar Utha ke Jiyo</p>
              </div>
            </div>
          </div>

          <div className="max-w-lg">
            <h1 className="text-4xl xl:text-5xl font-bold leading-tight mb-6">
              Secure Your Future with{" "}
              <span className="text-yellow-300">Smart Insurance</span>
            </h1>
            <p className="text-xl opacity-90 mb-8 leading-relaxed">
              &quot;HDFC Life has been our trusted partner for over a decade.
              Their comprehensive coverage and exceptional service give us
              complete peace of mind.&quot;
            </p>

            <div className="flex items-center space-x-4 mb-12">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="font-semibold">Rajesh Kumar</p>
                <p className="text-sm opacity-80">Policy Holder since 2010</p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">
                Trusted by 6M+ Customers
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <Award className="w-5 h-5 text-yellow-300" />
                  <span className="text-sm">Best Insurance Provider</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-300" />
                  <span className="text-sm">99.6% Claim Settlement</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Shield className="w-5 h-5 text-blue-300" />
                  <span className="text-sm">Same Day Claim Processing</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5 text-purple-300" />
                  <span className="text-sm">24/7 Customer Support</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute top-20 right-20 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
        <div className="absolute bottom-20 left-20 w-24 h-24 bg-yellow-300/20 rounded-full blur-lg"></div>
        <div className="absolute top-1/2 right-10 w-16 h-16 bg-blue-300/20 rounded-full blur-md"></div>
      </div>

      {/* Right Login Form */}
      <div className="w-full lg:w-1/2 xl:w-2/5 flex items-center justify-center p-4 lg:p-8">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">HDFC Life</h2>
                <p className="text-xs text-gray-600">Insurance Company</p>
              </div>
            </div>
          </div>

          <Card className="shadow-2xl border-0 rounded-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-red-600 to-blue-700 text-white text-center py-8 px-6">
              <h1 className="text-2xl lg:text-3xl font-bold mb-2">
                Welcome to HDFC Life
              </h1>
              <p className="text-sm lg:text-base text-white/90">
                Sign in to access your insurance dashboard
              </p>
            </div>

            <CardContent className="p-6 lg:p-8">
              {/* Session expired */}
              {sessionExpired && (
                <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800 text-sm flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-amber-600" />
                  <span>
                    Session expired due to inactivity. Please log in again.
                  </span>
                </div>
              )}

              {/* Rate limit */}
              {isLoginDisabled && (
                <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800 text-sm flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-red-600" />
                  <span>
                    Too many login attempts. Please wait {remainingTime} seconds
                    before trying again.
                  </span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <Input
                      id="email"
                      type="text"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={!!isLoginDisabled}
                      className={`h-12 lg:h-14 text-base rounded-xl border-2 pl-12 font-medium transition-all duration-200 ${
                        errors.email.length
                          ? "border-red-300 focus:border-red-500 focus:ring-red-500 bg-red-50"
                          : "border-gray-300 focus:border-blue-500 focus:ring-blue-500 hover:border-gray-400"
                      } ${
                        isLoginDisabled
                          ? "bg-gray-100 cursor-not-allowed"
                          : "bg-white"
                      }`}
                    />
                  </div>

                  {/* Email validations */}
                  {email && (
                    <div className="mt-3 space-y-2">
                      {emailValidations.map((validation, idx) => (
                        <div
                          key={idx}
                          className={`text-sm flex items-center space-x-2 transition-colors duration-200 ${
                            validation.valid ? "text-green-600" : "text-red-500"
                          }`}
                        >
                          {validation.valid ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : (
                            <X className="w-4 h-4 text-red-500" />
                          )}
                          <span
                            className={validation.valid ? "line-through" : ""}
                          >
                            {validation.message}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={!!isLoginDisabled}
                      className={`h-12 lg:h-14 text-base rounded-xl border-2 pl-12 pr-12 font-medium transition-all duration-200 ${
                        errors.password.length
                          ? "border-red-300 focus:border-red-500 focus:ring-red-500 bg-red-50"
                          : "border-gray-300 focus:border-blue-500 focus:ring-blue-500 hover:border-gray-400"
                      } ${
                        isLoginDisabled
                          ? "bg-gray-100 cursor-not-allowed"
                          : "bg-white"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={!!isLoginDisabled}
                      className={`absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-gray-700 transition-colors ${
                        isLoginDisabled ? "cursor-not-allowed opacity-50" : ""
                      }`}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>

                  {/* Password validations */}
                  {password && (
                    <div className="mt-3 space-y-2">
                      {passwordValidations.map((validation, idx) => (
                        <div
                          key={idx}
                          className={`text-sm flex items-center space-x-2 transition-colors duration-200 ${
                            validation.valid ? "text-green-600" : "text-red-500"
                          }`}
                        >
                          {validation.valid ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : (
                            <X className="w-4 h-4 text-red-500" />
                          )}
                          <span
                            className={validation.valid ? "line-through" : ""}
                          >
                            {validation.message}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={loading || !!isLoginDisabled}
                  className={`w-full h-12 lg:h-14 text-base lg:text-lg rounded-xl font-semibold shadow-lg transition-all duration-200 transform ${
                    loading || isLoginDisabled
                      ? "bg-gray-400 cursor-not-allowed hover:bg-gray-400"
                      : "bg-gradient-to-r from-red-600 to-blue-700 hover:from-red-700 hover:to-blue-800 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]"
                  } text-white`}
                >
                  {getButtonText()}
                </Button>

                {/* Footer */}
                <div className="mt-8 text-center">
                  <p className="text-sm text-gray-600">
                    Protected by industry-leading security measures
                  </p>
                  <div className="flex items-center justify-center space-x-2 mt-2">
                    <Shield className="w-4 h-4 text-green-600" />
                    <span className="text-xs text-green-600 font-medium">
                      End to End Encrypted
                    </span>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
