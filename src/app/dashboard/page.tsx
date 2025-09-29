"use client";
import React from "react";
import { AuthGuard } from "@/hooks/useAuthGuard";
import { useInactivityLogout } from "@/hooks/useInactivityLogout";
import { useDispatch } from "react-redux";
import { logoutUser } from "@/store/authSlice";
import type { AppDispatch } from "@/store/store";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

// Simple loading skeleton / placeholder
function DashboardFallback() {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-sm text-neutral-500 gap-4">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-neutral-300 border-t-neutral-600" />
      <p>Preparing your dashboard...</p>
    </div>
  );
}

// Example dashboard content component (separated so it renders only after auth)
function DashboardContent() {
  const user = useSelector((s: RootState) => s.auth.user);
  const dispatch = useDispatch<AppDispatch>();
  const onLogout = async () => {
    await dispatch(logoutUser());
    if (typeof window !== "undefined")
      window.location.replace("/login?reason=manual");
  };
  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Welcome back{user?.name ? `, ${user.name}` : ""}.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-neutral-500 hidden sm:inline">
            Auto logout after 1m inactivity
          </span>
          <button
            onClick={onLogout}
            className="px-3 py-1.5 rounded-md text-sm font-medium bg-red-600 text-white hover:bg-red-500 transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-lg border p-4 bg-white/50 dark:bg-neutral-900/40 shadow-sm">
          <h2 className="font-medium mb-2">Session</h2>
          <p className="text-xs text-neutral-500 leading-relaxed">
            Your session is maintained with an HttpOnly cookie. Silent refresh
            keeps it alive as you interact.
          </p>
        </div>
        <div className="rounded-lg border p-4 bg-white/50 dark:bg-neutral-900/40 shadow-sm">
          <h2 className="font-medium mb-2">Security</h2>
          <p className="text-xs text-neutral-500 leading-relaxed">
            Tokens are no longer stored in localStorage. This mitigates XSS
            token exfiltration risk.
          </p>
        </div>
        <div className="rounded-lg border p-4 bg-white/50 dark:bg-neutral-900/40 shadow-sm">
          <h2 className="font-medium mb-2">Next Steps</h2>
          <ul className="list-disc list-inside text-xs text-neutral-500 space-y-1">
            <li>Add real analytics cards</li>
            <li>Connect additional protected API endpoints</li>
            <li>Expand middleware allow / deny lists</li>
          </ul>
        </div>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  // Inactivity logout after 1 minute
  useInactivityLogout({ timeoutMs: 60 * 1000 });

  return (
    <AuthGuard fallback={<DashboardFallback />}>
      <DashboardContent />
    </AuthGuard>
  );
}
