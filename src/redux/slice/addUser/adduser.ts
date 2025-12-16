import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { string } from "zod";

// Define TypeScript interfaces
interface UserFormData {
  empid: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  gender: string;
  designation: string;
  profile: string | File | null;  // Accept both string (existing URL) and File (new upload)
  role: string;
  institution: string;
  degree: string;
  department: string;
  section?: string; // Add section as optional
}

interface FormDataState {
  rollno: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  gender: string;
  degree: string;
  department: string;
  year: number;
  profile?: File | null;
  role: string;
  institution: string;
  section?: string; // Add section as optional

}

interface BulkUploadState {
  loading: boolean;
  success: boolean;
  error: string | null;
}

interface BulkUserFormData {

  role: string;
  institution: string;
  file: string | null;
}
interface Module {
  access: any;
  access: any;
  _id: string;
  module: string;
  submodules: string[];
}

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  empid: string;
  department: string;
  designation: string;
  email: string;
  phone: string;
  profile?: string; // Profile can be optional or `null` if necessary
  gender: string;
  institution: string;
  startYear: number;
  year: number;
  rollno: string;
  section?: string | null; // Optional or null
  degree: string;
  role?: { _id: string; role?: string }; // Optional role and optional role string
  access?: any[]; // Assuming this is an array of permissions or roles
}

interface UserState {
  user: User | null;
  users: User[];
  modules: Module[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  loading: boolean;
  success: boolean;
  progressMessages: string[]; // Ensure this is an array of strings
  uploadStatus: string | null;
  uploadError: string | null;  // Allow uploadError to be either string or null
  isLoading: boolean;
}



// Initial state
const initialState: UserState = {
  user: null,
  users: [],
  modules: [],
  status: "idle",
  error: null,
  loading: false,
  success: false,
  progressMessages: [], // Correctly initialize as an empty array
  uploadStatus: null,
  uploadError: null,
  isLoading: false,
};

export const bulkUploadUsers = createAsyncThunk(
  "userAccess/bulkUploadUsers",
  async ({ formData, token }: { formData: FormData; token: string }, { rejectWithValue }) => {
    try {
      const response = await axios.post("http://localhost:5335/user/bulk-upload", formData, {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Thunks
export const getAllModules = createAsyncThunk<Module[]>(
  "userAccess/getAllModules",
  async () => {
    const response = await axios.get("http://localhost:5335/getAll/module");
    return response.data.getAllModules;
  }
);

export const createUserAccess = createAsyncThunk<string, { formData: UserFormData; token: string }>(
  "userAccess/createUserAccess",
  async ({ formData, token }) => {
    const formDataToSend = new FormData();
    Object.keys(formData).forEach(key => {
      if (formData[key as keyof UserFormData] !== undefined) {
        formDataToSend.append(key, formData[key as keyof UserFormData] as any);
      }
    });

    try {
      const response = await axios.post(
        "http://localhost:5335/create/userAccess",
        formDataToSend,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data.message;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(
          error.response.data.message || "Failed to create user"
        );
      }
      throw new Error("Failed to create user");
    }
  }
);

export const createStudent = createAsyncThunk<string, { formData: FormDataState; token: string }>(
  "userAccess/createStudent",
  async ({ formData, token }) => {
    const formDataToSend = new FormData();

    Object.keys(formData).forEach((key) => {
      const typedKey = key as keyof FormDataState;
      if (formData[typedKey] !== undefined) {
        formDataToSend.append(typedKey, formData[typedKey] as any);
      }
    });

    try {
      const response = await axios.post(
        'http://localhost:5335/student/basicinfo',
        formDataToSend,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data.message;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(
          error.response.data.message || "Failed to create user"
        );
      }
      throw new Error("Failed to create user");
    }
  }
);

export const fetchUsers = createAsyncThunk<User[]>(
  "userAccess/fetchUsers",
  async () => {
    const response = await axios.get("http://localhost:5335/getAll/userAccess");
    return response.data.Users;
  }
);

export const deleteUser = createAsyncThunk<string, string>(
  "userAccess/deleteUser",
  async (id: string) => {
    try {
      await axios.delete(`http://localhost:5335/delete/userAccess/${id}`);
      return id;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(
          error.response.data.message || "Failed to delete user"
        );
      }
      throw new Error("Failed to delete user");
    }
  }
);

export const fetchUserById = createAsyncThunk<User, string>(
  "userAccess/fetchUserById",
  async (id: string) => {
    try {
      const response = await axios.get(
        `http://localhost:5335/getById/userAccess/${id}`
      );
      return response.data.user;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(
          error.response.data.message || "Failed to fetch user"
        );
      }
      throw new Error("Failed to fetch user");
    }
  }
);

export const updateUser = createAsyncThunk<string, { id: string; formData: FormDataState; token: string }>(
  "userAccess/updateUser",
  async ({ id, formData, token }) => {
    try {
      const response = await axios.put(
        `http://localhost:5335/update/userAccess/${id}`,
        formData,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data.message;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(error.response.data.message || "Failed to update user");
      }
      throw new Error("Failed to update user");
    }
  }
);

export const uploadProfileImage = createAsyncThunk<
  string,  // This defines the type returned by the fulfilled case
  { userId: string; profile: File; token: string },  // Input parameters type
  { rejectValue: string }  // Define the type of the rejection payload
>(
  'userAccess/uploadProfileImage',
  async ({ userId, profile, token }, { rejectWithValue }) => {
    const formData = new FormData();
    formData.append('profile', profile);

    try {
      const response = await axios.post(
        `http://localhost:5335/update/profile/${userId}`,
        formData,
        {
          withCredentials: true,
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.message[0].key === 'success') {
        return response.data.message; // Return a string message
      } else {
        return rejectWithValue('Failed to upload profile.');
      }
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        return rejectWithValue(error.response.data.message || 'Failed to upload profile.');
      }
      return rejectWithValue('Failed to upload profile.');
    }
  }
);


// Create the slice

const userAccessSlice = createSlice({
  name: "userAccess",
  initialState,
  reducers: {
    resetProgressMessages(state) {
      state.progressMessages = [];
    },
    resetUploadStatus: (state) => {
      state.uploadStatus = null;
      state.uploadError = null;
      state.isLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllModules.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(getAllModules.fulfilled, (state, action: PayloadAction<Module[]>) => {
        state.modules = action.payload;
        state.status = "succeeded";
      })
      .addCase(getAllModules.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Failed to fetch modules";
      })
      .addCase(createUserAccess.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createUserAccess.fulfilled, (state) => {
        state.status = "succeeded";
      })
      .addCase(createUserAccess.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Failed to submit user access";
      })
      .addCase(fetchUsers.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action: PayloadAction<User[]>) => {
        state.status = "succeeded";
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Failed to fetch users";
      })
      .addCase(deleteUser.fulfilled, (state, action: PayloadAction<string>) => {
        state.users = state.users.filter((user) => user._id !== action.payload);
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.error = action.error.message || "Failed to delete user";
      })
      .addCase(fetchUserById.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchUserById.fulfilled, (state, action: PayloadAction<User>) => {
        state.status = "succeeded";
        state.user = action.payload;
      })
      .addCase(fetchUserById.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Failed to fetch user";
      })
      .addCase(updateUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(updateUser.fulfilled, (state, action: PayloadAction<string>) => {
        state.status = "succeeded";
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Failed to update user";
      })
      .addCase(createStudent.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createStudent.fulfilled, (state) => {
        state.status = "loading";
      })
      .addCase(createStudent.rejected, (state, action) => {
        state.status = "loading";
        state.error = action.error.message || "Failed to submit student";
      })
      .addCase(bulkUploadUsers.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(bulkUploadUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        // state.progressMessages = action.payload.existingUsers.map((user: any) => `${user.email} failed (User already exists)`);
        state.progressMessages.push(...action.payload.notSentEmails.map((email: string) => `${email} failed (User already exists)`));
        // Append any other progress messages as needed
      })
      .addCase(bulkUploadUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(uploadProfileImage.pending, (state) => {
        state.isLoading = true;
        state.uploadStatus = null;
        state.uploadError = null;
      })
      .addCase(uploadProfileImage.fulfilled, (state, action) => {
        state.isLoading = false;
        state.uploadStatus = 'Image uploaded successfully!';
      })
      .addCase(uploadProfileImage.rejected, (state, action) => {
        state.isLoading = false;
        state.uploadStatus = 'Failed to upload profile.';
        state.uploadError = action.payload || 'Unknown error'; 
      });

  },
});
export const { resetProgressMessages,resetUploadStatus } = userAccessSlice.actions;

export default userAccessSlice.reducer;
