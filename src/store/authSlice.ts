// store/authSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api, { setAuthToken, getAuthToken } from "@/lib/api";
import { getDeviceInfo } from "@/utils/deviceInfo";
import { handleApiError } from "@/lib/errorHandler";
import { encryptAES, decryptAES } from "@/utils/aesEncrypt";

// ----------------- TYPES -----------------
export interface User {
  id?: string;
  name?: string;
  email?: string;
  [key: string]: unknown;
}

interface AuthState {
  user: User | null;
  // Access token only lives in memory (not persisted) – acquired from login/refresh responses.
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  loginDisabledUntil: number | null;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface AuthResponse {
  data: {
    token?: string;
    user?: User;
  };
}

// ----------------- INITIAL STATE -----------------
const initialState: AuthState = {
  user: null,
  token: null,
  loading: false,
  error: null,
  // Unknown until we fetch user from /auth with cookie
  isAuthenticated: false,
  loginDisabledUntil: null,
};

// ----------------- THUNKS -----------------
export const loginUser = createAsyncThunk<AuthResponse, LoginPayload>(
  "auth/loginUser",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { os, browser, device } = getDeviceInfo();
      const plaintext = JSON.stringify({ email, password });
      const encryptedPayload = encryptAES(plaintext);

      const response = await api.post("/login", encryptedPayload, {
        headers: {
          "Content-Type": "text/plain",
          "x-os": os,
          "x-browser": browser,
          "x-device": device,
        },
      });

      // Server sets refresh cookie (HttpOnly) & returns short-lived access token (possibly encrypted) in body.

      return response.data as AuthResponse;
    } catch (error) {
      const errorInfo = handleApiError(error);
      return rejectWithValue({
        status: errorInfo.status,
        message: errorInfo.message,
      });
    }
  }
);

export const fetchAuthUser = createAsyncThunk<User, void>(
  "auth/fetchAuthUser",
  async (_, { rejectWithValue }) => {
    // With cookie auth we just attempt request; cookie sent automatically.

    try {
      const response = await api.get("/auth");
      const user: User = response.data?.data || {};

      if (user.email) {
        user.email = decryptAES(user.email);
      }

      return user;
    } catch (error) {
      return rejectWithValue(handleApiError(error).message);
    }
  }
);

export const logoutUser = createAsyncThunk<void>(
  "auth/logoutUser",
  async (_, { rejectWithValue }) => {
    try {
      await api.post("/logout", {});
      // Cookie cleared server-side; nothing to remove client-side.
    } catch (error) {
      return rejectWithValue(handleApiError(error).message);
    }
  }
);

// export const refreshSession = createAsyncThunk<AuthResponse>(
//   "auth/refreshSession",
//   async (_, { rejectWithValue, getState }) => {
//     try {
//       // Backend expects encrypted payload (similar to login) for refresh validation.
//       // Include lightweight context (timestamp + action) for anti-replay if backend uses it.

//       const currentAccess = getAuthToken();
//       if (!currentAccess) {
//         return rejectWithValue("No access token to refresh");
//       }
//       const state = getState() as { auth: AuthState };
//       // Use plain email inside payload; entire payload will be encrypted once.
//       const email = state.auth.user?.email || undefined;

//       const refreshPlain = JSON.stringify({
//         action: "refresh",
//         ts: Date.now(),
//         accessToken: currentAccess,
//         email,
//       });
//       const encryptedPayload = encryptAES(refreshPlain);

//       const response = await api.post("/refresh", encryptedPayload, {
//         headers: {
//           "Content-Type": "text/plain",
//         },
//       });
//       return response.data as AuthResponse;
//     } catch (error) {
//       return rejectWithValue(handleApiError(error).message);
//     }
//   }
// );

// ----------------- SLICE -----------------
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      state.loginDisabledUntil = null;
      // Nothing persisted client-side.
    },
    resetLoginDisabled: (state) => {
      state.loginDisabledUntil = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // LOGIN
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        loginUser.fulfilled,
        (state, action: PayloadAction<AuthResponse>) => {
          state.loading = false;
          state.isAuthenticated = true;
          state.user = action.payload.data.user || null;
          state.token = action.payload.data.token || null;
          if (state.token) setAuthToken(state.token);
          state.loginDisabledUntil = null;
          state.error = null;
        }
      )
      .addCase(loginUser.rejected, (state, action: PayloadAction<unknown>) => {
        state.loading = false;

        let errorMessage = "Something went wrong";
        let errorStatus: number | null = null;

        if (
          action.payload &&
          typeof action.payload === "object" &&
          "message" in (action.payload as object)
        ) {
          errorMessage =
            (action.payload as { message?: string }).message || errorMessage;
          errorStatus = (action.payload as { status?: number }).status ?? null;
        } else if (typeof action.payload === "string") {
          errorMessage = action.payload;
        }

        state.error = errorMessage;

        if (errorStatus === 429) {
          state.loginDisabledUntil = Date.now() + 30000;
        }
      })
      // FETCH USER
      .addCase(fetchAuthUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchAuthUser.fulfilled,
        (state, action: PayloadAction<User>) => {
          state.loading = false;
          state.user = action.payload || null;
          state.isAuthenticated = true;
        }
      )
      .addCase(
        fetchAuthUser.rejected,
        (state, action: PayloadAction<unknown>) => {
          state.loading = false;
          state.error =
            typeof action.payload === "string"
              ? action.payload
              : "Failed to fetch user";
          state.isAuthenticated = false;
        }
      )
      // LOGOUT
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.loginDisabledUntil = null;
        setAuthToken(null);
      })
      .addCase(logoutUser.rejected, (state, action: PayloadAction<unknown>) => {
        state.loading = false;
        state.error =
          typeof action.payload === "string" ? action.payload : "Logout failed";
      });
    // REFRESH SESSION
    //   .addCase(
    //     refreshSession.fulfilled,
    //     (state, action: PayloadAction<AuthResponse>) => {
    //       state.token = action.payload.data.token || null;
    //       if (state.token) setAuthToken(state.token);
    //       // If backend does not return token, keep user session assumption true if previously authenticated
    //       state.isAuthenticated = true;
    //       state.error = null;
    //     }
    //   )
    //   .addCase(
    //     refreshSession.rejected,
    //     (state, action: PayloadAction<unknown>) => {
    //       const errorMessage =
    //         typeof action.payload === "string"
    //           ? action.payload
    //           : "Session refresh failed";
    //       state.error = errorMessage;
    //       state.isAuthenticated = false;
    //       state.token = null;
    //       state.user = null;
    //       setAuthToken(null);
    //     }
    //   );
  },
});

export const { logout, resetLoginDisabled, clearError } = authSlice.actions;
export default authSlice.reducer;
