import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { cache } from "react";

interface EducationInfo {
  _id: string;
  degree: string;
  department: string | null;
  semester: number;
  graduate: string;
}

interface DegreeInfo {
  name: string;
  degree: string;
  semester: string;
  departments: string[];
  semesters: number;
  graduate: string;
  department: string;
}

interface EducationInfoState {
  educationInfo: EducationInfo[];
  educationInfoById: EducationInfo | null;
  degrees: DegreeInfo[];
  loading: boolean;
  error: string | null;
}

const initialState: EducationInfoState = {
  educationInfo: [],
  degrees: [],
  loading: false,
  error: null,
  educationInfoById: null,
};

interface CreateInstitutionParams {
  token: string;
  newInfo: EducationInfo;
}

export const fetchEducationInfo = createAsyncThunk(
  "educationInfo/fetchEducationInfo",
  async () => {
    const response = await axios.get(
      "http://localhost:5335/getAll/educationinfo",

    );
    return response.data.getAllEducationInfo;
  }
);

export const createEducationInfo = createAsyncThunk(
  "educationInfo/createEducationInfo",
  async ({ token, newInfo }: CreateInstitutionParams) => {
    try {
      const response = await axios.post(
        "http://localhost:5335/create/educationinfo",
        newInfo,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data.message;
    } catch (error: unknown) {
      let errorMessage = "Failed to create education info";

      if (axios.isAxiosError(error)) {
        if (
          error.response &&
          error.response.data &&
          typeof error.response.data.message === "string"
        ) {
          errorMessage = error.response.data.message;
        } else if (
          error.response &&
          Array.isArray(error.response.data.message)
        ) {
          errorMessage = error.response.data.message[0]?.value || errorMessage;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      throw new Error(errorMessage);
    }
  }
);

// Async thunk for fetching education info by ID
export const fetchEducationInfoById = createAsyncThunk(
  "educationInfo/fetchEducationInfoById",
  async ({ id, token }: { id: string; token: string }) => {
    const response = await axios.get(
      `http://localhost:5335/getById/educationinfo/${id}`,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data.educationInfoById; // Adjust response parsing based on your API response structure
  }
);

// Async thunk for updating education info
export const updateEducationInfo = createAsyncThunk(
  "educationInfo/updateEducationInfo",
  async ({
    id,
    degreeUpdate,
    token,
  }: {
    id: string;
    degreeUpdate: Partial<DegreeInfo>;
    token: string;
  }) => {
    const response = await axios.put(
      `http://localhost:5335/update/educationinfo/${id}`,
      degreeUpdate,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data; // Adjust response parsing based on your API response structure
  }
);

// Async thunk for deleting education info
export const deleteEducationInfo = createAsyncThunk(
  "educationInfo/deleteEducationInfo",
  async ({ id, token }: { id: string; token: string }) => {
    await axios.delete(`http://localhost:5335/delete/educationinfo/${id}`, {
      withCredentials: true,
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${token}`,
      },
    });
    return id;
  }
);

const educationInfoSlice = createSlice({
  name: "educationInfo",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEducationInfo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchEducationInfo.fulfilled,
        (state, action: PayloadAction<EducationInfo[]>) => {
          state.educationInfo = action.payload;
          state.degrees = action.payload.map((info) => ({
            name: info.degree,
            degree: info.degree,
            semester: info.semester.toString(),
            departments: info.department ? [info.department] : [],
            semesters: info.semester,
            graduate: info.graduate || "",
            department: info.department || "",
          }));
          state.loading = false;
          state.error = null;
        }
      )
      .addCase(fetchEducationInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch education info";
      })
      .addCase(createEducationInfo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createEducationInfo.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        // Optionally update state with new data if needed
        // For example, refetch education info after adding
        // dispatch(fetchEducationInfo());
      })
      .addCase(createEducationInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to add education info";
      })
      .addCase(fetchEducationInfoById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchEducationInfoById.fulfilled,
        (state, action: PayloadAction<EducationInfo>) => {
          state.educationInfoById = action.payload;
          state.loading = false;
          state.error = null;
        }
      )
      .addCase(fetchEducationInfoById.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.error.message || "Failed to fetch education info by ID";
      })
      .addCase(updateEducationInfo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        updateEducationInfo.fulfilled,
        (state, action: PayloadAction<EducationInfo>) => {
          state.educationInfoById = action.payload;
          state.loading = false;
          state.error = null;
        }
      )
      .addCase(updateEducationInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to update education info";
      })
      .addCase(deleteEducationInfo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        deleteEducationInfo.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.educationInfo = state.educationInfo.filter(
            (info) => info._id !== action.payload
          );
          state.loading = false;
          state.error = null;
        }
      )
      .addCase(deleteEducationInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to delete education info";
      });
  },
});

export default educationInfoSlice.reducer;
