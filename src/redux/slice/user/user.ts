import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios, { AxiosError } from "axios";
import Cookies from "js-cookie";

interface SignInState {
  isLoading: boolean;
  user: User | null;
  token: string;
  isError: boolean;
  error: string;
  isLoggedIn: boolean;
  users: User[];
  status: "idle" | "loading" | "succeeded" | "failed";
}

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  createdAt: string;
  image: string;
  address: string;
  module_manage: any[];
}

interface SignInResponse {
  user: User;
  token: string;
}

interface ErrorResponse {
  message: string;
}

export const postSignIn = createAsyncThunk<
  SignInResponse,
  { email: string; password: string },
  { rejectValue: ErrorResponse }
>("postSignIn", async (credentials, { rejectWithValue }) => {
  try {
    const res = await axios.post<SignInResponse>(
      "http://localhost:5335/user/signin",
      credentials,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return res.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      return rejectWithValue(err.response?.data as ErrorResponse);
    } else {
      throw err;
    }
  }
});

export const userVerify = createAsyncThunk<User, { token: string }, { rejectValue: ErrorResponse }>(
  "userVerify",
  async ({ token }, { rejectWithValue }) => {
    try {
      const res = await axios.get<User>("http://localhost:5335/user/verify", {
        withCredentials: true,
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    } catch (err) {
      if (axios.isAxiosError(err)) {
        return rejectWithValue(err.response?.data as ErrorResponse);
      } else {
        throw err;
      }
    }
  }
);

export const fetchUserAccess = createAsyncThunk<User[]>(
  "userAccess/fetchUserAccess",
  async () => {
    const response = await axios.get("http://localhost:5335/getAll/userAccess");
    return response.data.Users;
  }
);

export const signInSlice = createSlice({
  initialState: {
    isLoading: false,
    user: null,
    token: "",
    isError: false,
    error: "",
    users: [],
    status: "idle",
    isLoggedIn: Cookies.get("isLoggedIn") === "true",
  } as SignInState,
  name: "signin",
  reducers: {
    resetSignIn: (state) => {
      state.isLoading = false;
      state.user = null;
      state.token = "";
      state.isError = false;
      state.error = "";
      state.isLoggedIn = false;
      state.status = "idle";
    },
    setMessage: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(postSignIn.pending, (state) => {
      state.isLoading = true;
    });
    builder.addCase(postSignIn.fulfilled, (state, action) => {
      state.isLoading = false;
      state.isLoggedIn = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
    });
    builder.addCase(postSignIn.rejected, (state, action) => {
      state.isLoading = false;
      state.isError = true;
      state.isLoggedIn = false;
      if (action.payload) {
        state.error = action.payload.message;
      } else {
        state.error = (action.error as AxiosError<ErrorResponse>).message;
      }
    });

    builder.addCase(fetchUserAccess.pending, (state) => {
      state.status = "loading";
    });
    builder.addCase(fetchUserAccess.fulfilled, (state, action: PayloadAction<User[]>) => {
      state.status = "succeeded";
      state.users = action.payload;
    });
    builder.addCase(fetchUserAccess.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.error.message ?? "Unknown error";
    });

    builder.addCase(userVerify.pending, (state) => {
      state.isLoading = true;
    });
    builder.addCase(userVerify.fulfilled, (state, action: PayloadAction<User>) => {
      state.isLoading = false;
      state.user = action.payload;
      state.isLoggedIn = true;
      state.isError = false;
    });
    builder.addCase(userVerify.rejected, (state, action) => {
      state.isLoading = false;
      state.isError = true;
      state.user = null;
      state.isLoggedIn = false;
      if (action.payload) {
        state.error = action.payload.message;
      } else {
        state.error = (action.error as AxiosError<ErrorResponse>).message;
      }
    });
  },
});

export default signInSlice.reducer;
export const { resetSignIn } = signInSlice.actions;
