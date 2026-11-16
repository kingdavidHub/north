import { create, isAxiosError } from "axios";
import Constants from "expo-constants";
import { Platform } from "react-native";

/**
 * Base URL for the North API.
 *
 * Set `EXPO_PUBLIC_API_URL` to override it (for example in a production build).
 * In development we reuse the Expo host so a physical device on the same
 * network can reach the API instead of trying to call its own localhost.
 */
function resolveBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();

  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  const host = Constants.expoConfig?.hostUri?.split(":")[0];

  if (host) {
    return `http://${host}:4000`;
  }

  return Platform.OS === "android"
    ? "http://10.0.2.2:4000"
    : "http://localhost:4000";
}

export const API_BASE_URL = resolveBaseUrl();

/** Shared axios instance. Add interceptors here if the API needs them later. */
export const apiClient = create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

export interface CreateUserPayload {
  firstName: string;
  lastName: string;
  avatar?: string;
}

export interface ApiUser {
  id: string;
  clerkId: string;
  firstName: string;
  lastName: string;
  email: string;
  isActive: boolean;
  avatar: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
  };
}

/** Normalised error thrown by every function in this module. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

/**
 * `POST /users` returns this when the local profile already exists for the
 * caller's Clerk account, which is safe to treat as success.
 */
export const USER_EXISTS_CODE = "USER_EXISTS";

/** Another account already owns the email address Clerk has on file. */
export const EMAIL_IN_USE_CODE = "EMAIL_IN_USE";

function normalizeError(error: unknown): ApiError {
  if (isAxiosError<ApiErrorBody>(error)) {
    const status = error.response?.status ?? 0;
    const body = error.response?.data;

    if (body?.error?.message) {
      return new ApiError(
        status,
        body.error.code ?? "API_ERROR",
        body.error.message,
      );
    }

    if (error.code === "ECONNABORTED") {
      return new ApiError(
        status,
        "REQUEST_TIMEOUT",
        "The request timed out. Please try again.",
      );
    }

    return new ApiError(
      status,
      "NETWORK_ERROR",
      "Could not reach the server. Check your connection and try again.",
    );
  }

  return new ApiError(
    0,
    "UNKNOWN_ERROR",
    "Something went wrong. Please try again.",
  );
}

/**
 * `POST /users` — creates the local profile for the signed-in Clerk user.
 *
 * The API verifies the token and reads the Clerk id from it, so it must be the
 * session token returned by `getToken()`.
 */
export async function createUser(
  payload: CreateUserPayload,
  token: string,
): Promise<ApiUser> {
  try {
    const { data } = await apiClient.post<{ user: ApiUser }>(
      "/users",
      payload,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    return data.user;
  } catch (error) {
    throw normalizeError(error);
  }
}
