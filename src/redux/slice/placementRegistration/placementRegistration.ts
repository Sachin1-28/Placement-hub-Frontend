// // src/slices/placementSlice.ts
// import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
// import axios from 'axios';
// interface Placement {
//   _id: string;
//   institution: string;
//   verification: string;
//   department: string;
//   degree: string;
//   reason: string;
// }

// interface PlacementState {
//   placements: any[]; // Use a more specific type if available
//   loading: boolean;
//   error: string | null;
//   data: any[];

// }

// const initialState: PlacementState = {
//   placements: [],
//   loading: false,
//   error: null,
//   data: []
// };

// export const fetchPlacementData = createAsyncThunk(
//   'placement/fetchData',
//   async () => {
//     try {
//       const response = await axios.get('http://localhost:5335/getAll/placementregister');
//       return response.data.getAllPlacementRegister;
//     } catch (error) {
//       throw new Error('Failed to fetch placement data');
//     }
//   }
// );

// export const deletePlacementRegister = createAsyncThunk(
//   'placements/deletePlacement',
//   async (id: string, { rejectWithValue }) => {
//     try {
//       await axios.delete(`http://localhost:5335/delete/placementregister/${id}`);
//       return id;
//     } catch (error) {
//       return rejectWithValue('Error deleting placement');
//     }
//   }
// );

// export const updateVerificationStatus = createAsyncThunk(
//   'placements/updateVerificationStatus',
//   async ({ id, verification, reason, token }: { id: string; verification: string; reason: string; token: string }, { rejectWithValue }) => {
//     try {
//       const response = await axios.put(
//         `http://localhost:5335/update/departmentPlacementCoordinator/placementregister/${id}`,
//         { verification, reason },
//         {
//           withCredentials: true,
//           headers: {
//             'Content-Type': 'multipart/form-data',
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );
//       return response.data.department_Placement_Coordinator_Update_Status;
//     } catch (error) {
//       return rejectWithValue('Error updating verification status');
//     }
//   }
// );

// export const updatePlacementDirectorStatus = createAsyncThunk(
//   'placements/updatePlacementDirectorStatus',
//   async ({ id, verification, reason, token }: { id: string; verification: string; reason: string; token: string }, { rejectWithValue }) => {
//     try {
//       const response = await axios.put(
//         `http://localhost:5335/update/placementdirector/placementregister/${id}`,
//         { verification, reason },
//         {
//           withCredentials: true,
//           headers: {
//             'Content-Type': 'multipart/form-data',
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );
//       return response.data.placementDirectorUpdateStatus;
//     } catch (error) {
//       return rejectWithValue('Error updating placement director status');
//     }
//   }
// );

// const placementSlice = createSlice({
//   name: 'placements',
//   initialState,
//   reducers: {
//     setPlacementData(state, action: PayloadAction<any[]>) {
//       state.data = action.payload;
//     },
//     // Additional reducers can be added here if needed
//   },

//   extraReducers: (builder) => {
//     builder
//       .addCase(deletePlacementRegister.fulfilled, (state, action: PayloadAction<string>) => {
//         state.loading = false;
//         // Remove the deleted item from the state
//         state.placements = state.placements.filter(placement => placement._id !== action.payload);
//         state.data = state.data.filter(item => item._id !== action.payload);
//       })
//       .addCase(deletePlacementRegister.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload as string;
//       })

//       .addCase(fetchPlacementData.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(fetchPlacementData.fulfilled, (state, action) => {
//         state.loading = false;
//         state.data = action.payload;
//         state.error = null;
//       })
//       .addCase(fetchPlacementData.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.error.message || 'Failed to fetch placement data';
//       })
//       .addCase(updateVerificationStatus.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(updateVerificationStatus.fulfilled, (state, action: PayloadAction<any>) => {
//         state.loading = false;
//         const index = state.placements.findIndex(p => p._id === action.payload._id);
//         if (index !== -1) {
//           state.placements[index] = action.payload;
//         }
//       })
//       .addCase(updateVerificationStatus.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload as string;
//       })

//       // Add cases for updatePlacementDirectorStatus
//       .addCase(updatePlacementDirectorStatus.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(updatePlacementDirectorStatus.fulfilled, (state, action: PayloadAction<any>) => {
//         state.loading = false;
//         const index = state.placements.findIndex(p => p._id === action.payload._id);
//         if (index !== -1) {
//           state.placements[index] = action.payload;
//         }
//       })
//       .addCase(updatePlacementDirectorStatus.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload as string;
//       });
//   },
// });
// export const { setPlacementData } = placementSlice.actions;

// export default placementSlice.reducer;

import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";

interface Placement {
  firstName: any;
  email: any;
  firstName: any;
  lastName: any;
  _id: string;
  institution: string;
  verification: string;
  department: string;
  degree: string;
  reason: string;
}

interface PlacementState {
  placements: Placement[];
  loading: boolean;
  error: string | null;
  data: Placement[];
  formData: any; // Define the correct structure for form data
  ugDetails: any;
  pgDetails: any;
  diplomaDetails: any;
  errors: any;
  successMessage: string;
  errorMessage: string;
}

const initialState: PlacementState = {
  placements: [],
  loading: false,
  error: null,
  data: [],
  formData: {},
  ugDetails: {},
  pgDetails: {},
  diplomaDetails: {},
  errors: {},
  successMessage: "",
  errorMessage: "",
};

// Async thunk for form submission
export const placementRegisterAdd = createAsyncThunk(
  "placement/placementRegisterAdd",
  async (
    { formDataToSend, token }: { formDataToSend: FormData; token: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.post(
        "http://localhost:5335/create/placementregister",
        formDataToSend,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data;
    } catch (error) {
      // Type guard to check if error is an AxiosError
      if (axios.isAxiosError(error)) {
        // AxiosError has the `response` property
        return rejectWithValue(
          error.response?.data || "Error submitting placement register"
        );
      } else {
        // For other types of errors, return a generic message
        return rejectWithValue("Unexpected error occurred");
      }
    }
  }
);

export const fetchPlacementData = createAsyncThunk(
  "placement/fetchData",
  async () => {
    try {
      const response = await axios.get(
        "http://localhost:5335/getAll/placementregister"
      );
      return response.data.getAllPlacementRegister;
    } catch (error) {
      throw new Error("Failed to fetch placement data");
    }
  }
);

export const deletePlacementRegister = createAsyncThunk(
  "placements/deletePlacement",
  async (id: string, { rejectWithValue }) => {
    try {
      await axios.delete(
        `http://localhost:5335/delete/placementregister/${id}`
      );
      return id;
    } catch (error) {
      return rejectWithValue("Error deleting placement");
    }
  }
);

export const updateVerificationStatus = createAsyncThunk(
  "placements/updateVerificationStatus",
  async (
    {
      id,
      verification,
      reason,
      token,
    }: { id: string; verification: string; reason: string; token: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.put(
        `http://localhost:5335/update/departmentPlacementCoordinator/placementregister/${id}`,
        { verification, reason },
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data.department_Placement_Coordinator_Update_Status;
    } catch (error) {
      return rejectWithValue("Error updating verification status");
    }
  }
);

export const updatePlacementDirectorStatus = createAsyncThunk(
  "placements/updatePlacementDirectorStatus",
  async (
    {
      id,
      verification,
      reason,
      token,
    }: { id: string; verification: string; reason: string; token: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.put(
        `http://localhost:5335/update/placementdirector/placementregister/${id}`,
        { verification, reason },
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data.placementDirectorUpdateStatus;
    } catch (error) {
      return rejectWithValue("Error updating placement director status");
    }
  }
);

const placementSlice = createSlice({
  name: "placements",
  initialState,
  reducers: {
    setPlacementData(state, action: PayloadAction<Placement[]>) {
      state.data = action.payload;
    },
    updateFormData(
      state,
      action: PayloadAction<{ field: string; value: any }>
    ) {
      state.formData[action.payload.field] = action.payload.value;
    },
    updateUGDetails(state, action: PayloadAction<any>) {
      state.ugDetails = { ...state.ugDetails, ...action.payload };
    },
    updatePGDetails(state, action: PayloadAction<any>) {
      state.pgDetails = { ...state.pgDetails, ...action.payload };
    },
    updateDiplomaDetails(state, action: PayloadAction<any>) {
      state.diplomaDetails = { ...state.diplomaDetails, ...action.payload };
    },
    setErrors(state, action: PayloadAction<any>) {
      state.errors = action.payload;
    },
    clearMessages(state) {
      state.successMessage = "";
      state.errorMessage = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlacementData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchPlacementData.fulfilled,
        (state, action: PayloadAction<Placement[]>) => {
          state.loading = false;
          state.data = action.payload;
          state.error = null;
        }
      )
      .addCase(fetchPlacementData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch placement data";
      })
      .addCase(deletePlacementRegister.pending, (state) => {
        state.loading = true;
      })
      .addCase(
        deletePlacementRegister.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.placements = state.placements.filter(
            (placement) => placement._id !== action.payload
          );
          state.data = state.data.filter((item) => item._id !== action.payload);
        }
      )
      .addCase(deletePlacementRegister.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(placementRegisterAdd.pending, (state) => {
        state.loading = true;
        state.successMessage = "";
        state.errorMessage = "";
      })
      .addCase(
        placementRegisterAdd.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.successMessage = "Form submitted successfully!";
        }
      )
      .addCase(placementRegisterAdd.rejected, (state, action) => {
        state.loading = false;
        state.errorMessage = `Form submission failed: ${action.payload}`;
      })
      .addCase(updateVerificationStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        updateVerificationStatus.fulfilled,
        (state, action: PayloadAction<Placement>) => {
          state.loading = false;
          const index = state.placements.findIndex(
            (p) => p._id === action.payload._id
          );
          if (index !== -1) {
            state.placements[index] = action.payload;
          }
        }
      )
      .addCase(updateVerificationStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updatePlacementDirectorStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        updatePlacementDirectorStatus.fulfilled,
        (state, action: PayloadAction<Placement>) => {
          state.loading = false;
          const index = state.placements.findIndex(
            (p) => p._id === action.payload._id
          );
          if (index !== -1) {
            state.placements[index] = action.payload;
          }
        }
      )
      .addCase(updatePlacementDirectorStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setPlacementData,
  updateFormData,
  updateUGDetails,
  updatePGDetails,
  updateDiplomaDetails,
  setErrors,
  clearMessages,
} = placementSlice.actions;

export default placementSlice.reducer;
