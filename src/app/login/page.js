"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Mail, Lock, ShoppingBasket, AlertCircle, Eye, EyeOff } from "lucide-react";

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const queryError = searchParams.get("error") || "";
  const nextPath = searchParams.get("next") || "";
  const registered = searchParams.get("registered") === "1";
  const passwordReset = searchParams.get("passwordReset") === "1";

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(queryError);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });
      await login(res.data.token, res.data.user);
      if (nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")) {
        router.push(nextPath);
      } else if (res.data.user.role === "admin") {
        router.push("/dashboard/admin");
      } else if (res.data.user.role === "seller") {
        router.push("/dashboard/seller");
      } else {
        router.push("/dashboard/user");
      }
    } catch (err) {
      setError(err.data?.message || err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const googleHref = nextPath
    ? `/api/auth/google?next=${encodeURIComponent(nextPath)}`
    : "/api/auth/google";

  return (
    <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-[#dce6de]">
        <div className="mb-7">
          <div className="w-10 h-10 rounded-lg bg-[#14532d] flex items-center justify-center text-white mb-4">
            <ShoppingBasket className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-[#112118]">Sign in</h1>
          <p className="text-sm text-[#52645a] mt-1">
            Sign in to shop local groceries and follow your deliveries.
          </p>
        </div>

        {registered && !error && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-sm text-green-800" role="status">
            Your account is ready. Sign in to continue.
          </div>
        )}

        {passwordReset && !error && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-sm text-green-800" role="status">
            Your password has been changed. Sign in with your new password.
          </div>
        )}

        {error && (
          <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <a
          href={googleHref}
          className="w-full py-2.5 px-4 rounded-lg border border-[#dce6de] bg-white hover:bg-[#f7f9f7] text-[#112118] text-sm font-medium flex items-center justify-center gap-2.5 transition-colors"
        >
          <GoogleIcon />
          Continue with Google
        </a>

        <div className="my-5 flex items-center gap-3">
          <div className="flex-1 h-px bg-[#dce6de]" />
          <span className="text-xs text-[#6f8277]">or sign in with email</span>
          <div className="flex-1 h-px bg-[#dce6de]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-[#112118] mb-1.5">
              Email address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f8277]" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full pl-10 pr-3 py-2.5 bg-[#f7f9f7] border border-[#dce6de] rounded-lg text-sm text-[#112118] placeholder:text-[#6f8277] focus:bg-white focus:border-[#15803d] focus:ring-2 focus:ring-[#15803d]/15 outline-none"
              />
            </div>
          </div>

          <div className="-mt-1 text-right">
            <Link href="/forgot-password" className="text-sm font-medium text-[#14532d] hover:underline">
              Forgot your password?
            </Link>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-[#112118] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f8277]" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full pl-10 pr-10 py-2.5 bg-[#f7f9f7] border border-[#dce6de] rounded-lg text-sm text-[#112118] placeholder:text-[#6f8277] focus:bg-white focus:border-[#15803d] focus:ring-2 focus:ring-[#15803d]/15 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-[#6f8277] hover:text-[#14532d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803d]"
              >
                {showPassword
                  ? <EyeOff className="w-4 h-4" aria-hidden="true" />
                  : <Eye className="w-4 h-4" aria-hidden="true" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg font-semibold text-sm text-white bg-[#14532d] hover:bg-[#166534] disabled:opacity-60 transition-colors"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#52645a]">
          New to GreenBasket?{" "}
          <Link href="/register" className="font-semibold text-[#14532d] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#14532d]" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
