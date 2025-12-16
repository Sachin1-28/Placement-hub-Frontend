import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";

interface Drive {
  _id: string;
  driveTitle: string;
  companyName: string;
  heldOn: Date;
  time: string;
  location: string;
  eligibilityDepartment: { id: string; criteria: string }[];
  eligibilityCgpa: number;
  salaryPackage: string;
  applicationDeadline: Date;
  contactPerson: string;
  contactEmail: string;
  contactPhoneNumber: string;
  jobDescription: string;
  createdAt: string;
  createdBy: string;
  __v: number;
}

interface DriveFormData {
  driveTitle: string;
  companyName: string;
  eligibilityCgpa: number | undefined;
  heldOn: string | null;
  time: string;
  location: string;
  eligibilityDepartment: string[];
  salaryPackage: string;
  applicationDeadline: string | null;
  contactPerson: string;
  contactEmail: string;
  contactPhoneNumber: string;
  jobDescription: string;
}

interface DriveState {
  drives: Drive[];
  driveById: Drive | null;
  loading: boolean;
  error: string | null;
}

const initialState: DriveState = {
  drives: [],
  driveById: null,
  loading: false,
  error: null,
};

interface CreateDriveParams {
  token: string;
  formData: Partial<Drive>;
}

export const createDrive = createAsyncThunk(
  "drives/create",
  async ({ token, formData }: CreateDriveParams) => {
    const response = await axios.post(
      "http://localhost:5335/create/drive",
      formData,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data.message;
  }
);

export const getAllDrive = createAsyncThunk(
  'drives/fetchAll',
  async () => {
    const response = await axios.get('http://localhost:5335/getAll/drive');
    return response.data.getAllDrive;
  }
);

export const fetchDriveById = createAsyncThunk(
  'drives/fetchById',
  async ({ id, token }: { id: string; token: string }) => {
    try {
      const response = await axios.get(`http://localhost:5335/getById/drive/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data.driveInfoById;
    } catch (error) {
      throw new Error('Failed to fetch drive');
    }
  }
);

export const deleteDrive = createAsyncThunk(
  'drives/delete',
  async ({ id, token }: { id: string, token: string }) => {
    await axios.delete(`http://localhost:5335/delete/drive/${id}`, {
      withCredentials: true,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return id;
  }
);

export const updateDrive = createAsyncThunk(
  'drives/updateDrive',
  async (
    { id, formData, token }: { id: string; formData: DriveFormData; token: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.put(
        `http://localhost:5335/update/drive/${id}`,
        formData,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.status === 200) {
        return formData; // Return updated formData if needed
      } else {
        return rejectWithValue('Failed to update drive');
      }
    } catch (error) {
      // Type guard to check if error is an AxiosError
      if (axios.isAxiosError(error)) {
        // AxiosError has the `response` property
        return rejectWithValue(error.response?.data || 'Error updating drive');
      } else {
        // If it's a different error, return a general error message
        return rejectWithValue('Unexpected error occurred');
      }
    }
  }
);

const driveSlice = createSlice({
  name: "drives",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createDrive.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createDrive.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createDrive.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to create Drive";
      })
      .addCase(getAllDrive.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllDrive.fulfilled, (state, action: PayloadAction<Drive[]>) => {
        state.loading = false;
        state.drives = action.payload;
      })
      .addCase(getAllDrive.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch drives';
      })
      .addCase(deleteDrive.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteDrive.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.drives = state.drives.filter(dri => dri._id !== action.payload);
      })
      .addCase(deleteDrive.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to delete Drive';
      })
      .addCase(updateDrive.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateDrive.fulfilled, (state, action: PayloadAction<DriveFormData>) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(updateDrive.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchDriveById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDriveById.fulfilled, (state, action) => {
        state.loading = false;
        state.driveById = action.payload;
      })
      .addCase(fetchDriveById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch drive';
      });
  },
});

export default driveSlice.reducer;
