"use client";
import { useEffect, useRef, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "@/store/authSlice";
import type { RootState, AppDispatch } from "@/store/store";

interface Options {
  timeoutMs?: number; // default 1 minute
  events?: string[]; // events that reset the timer
  onTimeoutNavigate?: string; // where to navigate after logout
}

/**
 * useInactivityLogout
 * Logs the user out after a period of no activity (mouse / keyboard / touch / visibility regain).
 */
export function useInactivityLogout({
  timeoutMs = 60 * 1000,
  events = ["mousemove", "keydown", "click", "scroll", "touchstart"],
  onTimeoutNavigate = "/login",
}: Options = {}) {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated } = useSelector((s: RootState) => s.auth);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const reset = useCallback(() => {
    if (!isAuthenticated) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      // Trigger logout thunk; backend should clear cookies
      await dispatch(logoutUser());
      if (typeof window !== "undefined") {
        const next = encodeURIComponent(window.location.pathname);
        window.location.replace(
          `${onTimeoutNavigate}?reason=inactive&next=${next}`
        );
      }
    }, timeoutMs);
  }, [isAuthenticated, timeoutMs, dispatch, onTimeoutNavigate]);

  useEffect(() => {
    if (!isAuthenticated) return;
    reset();

    const handlers: Record<string, EventListener> = {};
    events.forEach((evt) => {
      const h = () => reset();
      handlers[evt] = h as EventListener;
      window.addEventListener(evt, h, { passive: true });
    });

    const visibilityHandler = () => {
      if (document.visibilityState === "visible") reset();
    };
    document.addEventListener("visibilitychange", visibilityHandler);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach((evt) => window.removeEventListener(evt, handlers[evt]));
      document.removeEventListener("visibilitychange", visibilityHandler);
    };
  }, [isAuthenticated, timeoutMs, events, onTimeoutNavigate, reset]);
}
