import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";

interface Institution {
  _id: string;
  inst_id: string;
  inst_name: string;
  inst_owner: string;
  phone: string;
  address: string;
  createdAt: string;
  createdBy: string;
  __v: number;
}

interface InstitutionState {
  institutions: Institution[];
  institutionById: Institution | null;
  loading: boolean;
  error: string | null;
}

const initialState: InstitutionState = {
  institutions: [],
  institutionById: null,
  loading: false,
  error: null,
};

interface CreateInstitutionParams {
  token: string;
  institutionData: Partial<Institution>;
}

// Async actions using createAsyncThunk
export const fetchAllInstitutions = createAsyncThunk(
  "institutions/fetchAll",
  async () => {
    const response = await axios.get(
      "http://localhost:5335/getAll/institution",

    );
    return response.data.getAllInstitution;
  }
);

export const fetchInstitutionById = createAsyncThunk(
  "institutions/fetchById",
  async ({ id, token }: { id: string; token: string }) => {
    const response = await axios.get(
      `http://localhost:5335/getById/institution/${id}`,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data.InstitutionById;
  }
);

//  .............................................................................doubt
// export const createInstitution = createAsyncThunk(
//   'institutions/create',
//   async ({ token, institutionData }: CreateInstitutionParams) => {
//     try {
//       const response = await axios.post('http://localhost:5335/create/institution', institutionData, {
//         withCredentials: true,
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//       });
//       return response.data.message;
//     } catch (error) {
//       if (error.response && error.response.data && error.response.data.message) {
//         throw new Error(error.response.data.message[0].value);
//       } else {
//         throw new Error("Failed to create institution");
//       }
//     }
//   }
// );

export const createInstitution = createAsyncThunk(
  "institutions/create",
  async ({ token, institutionData }: CreateInstitutionParams) => {
    try {
      const response = await axios.post(
        "http://localhost:5335/create/institution",
        institutionData,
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
      let errorMessage = "Failed to create institution";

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

export const updateInstitution = createAsyncThunk(
  "institutions/update",
  async (
    {
      id,
      institutionData,
      token,
    }: { id: string; institutionData: Partial<Institution>; token: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.put(
        `http://localhost:5335/update/institution/${id}`,
        institutionData,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data.updated_institution;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return rejectWithValue(
          error.response.data.message ||
          "An error occurred while updating the institution"
        );
      }
      return rejectWithValue("An unexpected error occurred");
    }
  }
);
export const deleteInstitution = createAsyncThunk(
  "institutions/delete",
  async ({ id, token }: { id: string; token: string }) => {
    await axios.delete(`http://localhost:5335/delete/institution/${id}`, {
      withCredentials: true,
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${token}`,
      },
    });
    return id;
  }
);

const institutionSlice = createSlice({
  name: "institutions",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllInstitutions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchAllInstitutions.fulfilled,
        (state, action: PayloadAction<Institution[]>) => {
          state.loading = false;
          state.institutions = action.payload;
        }
      )
      .addCase(fetchAllInstitutions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch institutions";
      })
      // Fetch institution by ID
      .addCase(fetchInstitutionById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchInstitutionById.fulfilled,
        (state, action: PayloadAction<Institution>) => {
          state.loading = false;
          state.institutionById = action.payload;
        }
      )
      .addCase(fetchInstitutionById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch institution";
      })
      .addCase(createInstitution.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createInstitution.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createInstitution.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to create institution";
      })
      .addCase(updateInstitution.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        updateInstitution.fulfilled,
        (state, action: PayloadAction<Institution>) => {
          state.loading = false;
          const index = state.institutions.findIndex(
            (inst) => inst._id === action.payload._id
          );
          if (index !== -1) {
            state.institutions[index] = action.payload;
          }
        }
      )
      .addCase(updateInstitution.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to update institution";
      })
      .addCase(deleteInstitution.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        deleteInstitution.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.institutions = state.institutions.filter(
            (inst) => inst._id !== action.payload
          );
        }
      )
      .addCase(deleteInstitution.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to delete institution";
      });
  },
});

export default institutionSlice.reducer;
