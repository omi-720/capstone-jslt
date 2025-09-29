"use client";
import { useEffect, useRef, ReactNode } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter, usePathname } from "next/navigation";
import { fetchAuthUser } from "@/store/authSlice";
import type { RootState, AppDispatch } from "@/store/store";

/**
 * useAuthGuard
 * Ensures we have a user. If not authenticated, attempts a single refresh then fetches user.
 * Redirects to /login if both fail.
 */
export function useAuthGuard(options: { redirectTo?: string } = {}) {
  const { redirectTo = "/login" } = options;
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const pathname = usePathname();

  const { isAuthenticated, user, loading } = useSelector(
    (s: RootState) => s.auth
  );
  const tried = useRef(false);

  useEffect(() => {
    if (tried.current) return;
    tried.current = true;
    // Always verify with server once when first hitting a guarded route, even if login already populated state.
    (async () => {
      const result = await dispatch(fetchAuthUser());
      if (fetchAuthUser.rejected.match(result)) {
        router.replace(`${redirectTo}?next=${encodeURIComponent(pathname)}`);
      }
    })();
  }, [dispatch, router, pathname, redirectTo]);

  return { isAuthenticated, user, loading };
}

/**
 * AuthGuard component wraps protected UI. Renders children only when authenticated user present.
 * Optionally renders a fallback while loading.
 */
export function AuthGuard({
  children,
  fallback = null,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { user, isAuthenticated, loading } = useAuthGuard();
  if (loading && !isAuthenticated) return <>{fallback}</>;
  if (!user || !isAuthenticated) return null; // router will redirect
  return <>{children}</>;
}
