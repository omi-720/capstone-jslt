// utils/errorHandler.ts
import { AxiosError } from "axios";

interface ApiError {
  status: number | null;
  message: string;
}

export const handleApiError = (error: unknown): ApiError => {
  if (error && typeof error === "object" && "isAxiosError" in error) {
    const axiosError = error as AxiosError<unknown>;

    if (axiosError.response) {
      const status = axiosError.response.status;
      const message =
        (typeof axiosError.response.data === "object" &&
        axiosError.response.data !== null &&
        "message" in axiosError.response.data
          ? (axiosError.response.data as { message?: string }).message
          : undefined) ||
        (status === 401
          ? "Unauthorized. Please login again."
          : status === 403
          ? "Forbidden. You don’t have access."
          : status === 404
          ? "Resource not found."
          : status === 429
          ? "Too many login attempts. Please wait 30 seconds before trying again."
          : status === 503
          ? "Service unavailable. Please try again later."
          : status >= 500
          ? "Server error. Try again later."
          : "Something went wrong.");

      return { status, message };
    } else if (axiosError.request) {
      return {
        status: null,
        message: "No response from server. Please check your network.",
      };
    } else {
      return {
        status: null,
        message: axiosError.message || "Unexpected error occurred.",
      };
    }
  }

  // Fallback for non-Axios errors
  if (error instanceof Error) {
    return { status: null, message: error.message };
  }

  return { status: null, message: "An unknown error occurred." };
};
