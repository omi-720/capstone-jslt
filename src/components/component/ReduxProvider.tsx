// components/ReduxProvider.tsx
"use client";

import { ReactNode, useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "@/store/store";
import { injectStore } from "@/lib/api";

export default function ReduxProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Inject dispatch so api interceptors can dispatch actions (logout on 401, etc.)
    // We intentionally DO NOT call fetchAuthUser here anymore.
    // Desired flow: user logs in, then on first visit to a protected page
    // the guard (useAuthGuard) will invoke /auth once.
    injectStore(store.dispatch);
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
