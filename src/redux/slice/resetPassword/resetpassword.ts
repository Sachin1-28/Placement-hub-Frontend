import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

interface ResetPasswordState {
  loading: boolean;
  error: string | null;
  forgotPasswordMessage: string | null;
}

const initialState: ResetPasswordState = {
  loading: false,
  error: null,
  forgotPasswordMessage: null,
};

export const forgotPassword = createAsyncThunk<
  any, // The type of the resolved value (e.g., response data)
  { email: string }, // The argument passed to the thunk (e.g., email)
  { rejectValue: string } // The type of the rejected value (e.g., error message)
>(
  "resetPassword/forgotPassword",
  async ({ email }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        "http://localhost:5335/user/ForgotPassword",
        { email }
      );
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        return rejectWithValue(error.response.data.message || "Error");
      } else {
        return rejectWithValue("An unknown error occurred");
      }
    }
  }
);

export const verifyResetPasswordLink = createAsyncThunk<
  any,
  { id: string; token: string },
  { rejectValue: string }
>(
  "resetPassword/verifyResetPasswordLink",
  async ({ id, token }, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `http://localhost:5335/users/ResetPassword/${id}/${token}`
      );
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        return rejectWithValue(error.response.data.message || "Error");
      } else {
        return rejectWithValue("An unknown error occurred");
      }
    }
  }
);

export const resetPassword = createAsyncThunk<
  any,
  { id: string; token: string; password: string },
  { rejectValue: string }
>(
  "resetPassword/resetPassword",
  async ({ id, token, password }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `http://localhost:5335/users/ResetPassword/${id}/${token}`,
        { id, token, password }
      );
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        return rejectWithValue(error.response.data.message || "Error");
      } else {
        return rejectWithValue("An unknown error occurred");
      }
    }
  }
);

const resetPasswordSlice = createSlice({
  name: "resetPassword",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(forgotPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.forgotPasswordMessage = null;
      })
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.forgotPasswordMessage = action.payload.message[0].value;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to send forgot password request.";
      })
      .addCase(verifyResetPasswordLink.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyResetPasswordLink.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(verifyResetPasswordLink.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to verify reset password link.";
      })
      .addCase(resetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to reset password.";
      });
  },
});

export default resetPasswordSlice.reducer;
