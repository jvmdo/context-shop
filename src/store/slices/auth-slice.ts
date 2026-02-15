import { MOCK_USERS } from "@/lib/mock-data";
import { User } from "@/types";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface AuthState {
  user: User | null;
  status: "idle" | "pending" | "succeeded" | "failed";
  error: string | null | undefined;
}

const initialState: AuthState = {
  user: null,
  status: "idle",
  error: null,
};

type LoginParams = {
  email: string;
  password: string;
};

const login = createAsyncThunk("auth/login", async (params: LoginParams) => {
  await new Promise((resolve) => setTimeout(resolve, 800));
  const user = MOCK_USERS.find((u) => u.email === params.email);

  if (!user) {
    throw new Error("User not found");
  }

  return user;
});

const logout = createAsyncThunk("auth/logout", async () => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return true;
});

const slice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => ({
      ...state,
      error: null,
    }),
  },
  selectors: {
    selectAuthUser: (state) => state.user,
    selectAuthStatus: (state) => state.status,
    selectAuthError: (state) => state.error,
  },
  extraReducers: (builder) => {
    builder
      .addAsyncThunk(login, {
        pending: (state) => ({ ...state, status: "pending" }),
        fulfilled: (state, action) => ({
          ...state,
          status: "succeeded",
          user: action.payload,
        }),
        rejected: (state, action) => ({
          ...state,
          status: "failed",
          error: action.error.message,
        }),
      })
      .addAsyncThunk(logout, {
        pending: (state) => ({ ...state, status: "idle" }),
        fulfilled: (state) => ({
          ...state,
          status: "succeeded",
          user: null,
        }),
        rejected: (state, action) => ({
          ...state,
          status: "failed",
          error: action.error.message,
        }),
      });
  },
});

export default slice.reducer;

export const { clearError } = slice.actions;

export const { selectAuthUser, selectAuthStatus, selectAuthError } =
  slice.selectors;

export { login, logout };
