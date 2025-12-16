import { RootState } from "@/redux/store";
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios, { AxiosError } from "axios";

interface Module {
  message: Message[];
  _id: string;
  name: string;
  module: string;
  access: {
    submodule: string;
    submodules_functionality: string[];
  }[];
  module_functionality: string[];
}


interface ModuleCreationResponse {
  message: Message[];
  module: Module;
}

interface ModuleState {
  modules: Module[];
  moduleFunctionalities: string[];
  submodules: { name: string; functionalities: string[] }[];
  loading: boolean;
  error: string | null;
  status: "idle" | "loading" | "succeeded" | "failed"; // Add the status field
}

const initialState: ModuleState = {
  modules: [],
  moduleFunctionalities: [],
  submodules: [],
  loading: false,
  error: null,
  status: "idle", // Set the initial state of status as "idle"
};

interface ModuleData {
  module: string;
  module_functionality: string[];
  access: {
    submodule: string;
    submodules_functionality: string[];
  }[];
}

interface Message {
  key: string;
  value: string;
}

interface ModuleCreationResponse {
  message: Message[];
}

interface RejectedResponse {
  message: Message[];
}

export const fetchAllModules = createAsyncThunk(
  "modules/fetchAll",
  async () => {
    const response = await axios.get("http://localhost:5335/getAll/module");
    return response.data.getAllModules;
  }
);

export const fetchModuleById = createAsyncThunk<Module, string, { rejectValue: string }>(
  "module/fetchModuleById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(`http://localhost:5335/getById/module/${id}`);
      return response.data.moduleById;
    } catch (error) {
      let errorMessage = "An unexpected error occurred";

      if (error instanceof AxiosError) {
        if (error.response && typeof error.response.data === "string") {
          errorMessage = error.response.data;
        } else if (error.response && error.response.data && typeof error.response.data.message === "string") {
          errorMessage = error.response.data.message;
        }
      }

      return rejectWithValue(errorMessage);
    }
  }
);

export const updateModule = createAsyncThunk(
  "modules/updateModule",
  async ({ id, data }: { id: string; data: any }) => {
    console.log("Sending update request for module ID:", id);
    const response = await axios.put(
      `http://localhost:5335/update/module/${id}`,
      data
    );
    return response.data;
  }
);
//.............................................................doubt
// export const createModule = createAsyncThunk<
//   ModuleCreationResponse,
//   ModuleData,
//   { rejectValue: RejectedResponse }
// >("modules/create", async (moduleData: ModuleData, { rejectWithValue }) => {
//   try {
//     const response = await axios.post<ModuleCreationResponse>(
//       "http://localhost:5335/create/module",
//       moduleData
//     );
//     return response.data;
//   } catch (error: any) {
//     if (error.response) {
//       return rejectWithValue(error.response.data);
//     }
//     return rejectWithValue({
//       message: [{ key: "error", value: "An unexpected error occurred" }],
//     });
//   }
// });
export const createModule = createAsyncThunk<
  Module, // Ensure this matches the state type
  ModuleData,
  { rejectValue: RejectedResponse }
>("modules/create", async (moduleData: ModuleData, { rejectWithValue }) => {
  try {
    const response = await axios.post<Module>(
      "http://localhost:5335/create/module",
      moduleData
    );
    return response.data;
  } catch (error: any) {
    if (error.response) {
      return rejectWithValue(error.response.data);
    }
    return rejectWithValue({
      message: [{ key: "error", value: "An unexpected error occurred" }],
    });
  }
});

export const deleteModule = createAsyncThunk(
  "modules/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await axios.delete(
        `http://localhost:5335/delete/module/${id}`
      );
      return response.data;
    } catch (error) {
      if (error instanceof AxiosError) {
        if (error.response && error.response.data) {
          return rejectWithValue(error.response.data);
        }
      }
      return rejectWithValue({
        message: [{ key: "error", value: "An unexpected error occurred" }],
      });
    }
  }
);

const moduleSlice = createSlice({
  name: "modules",
  initialState,
  reducers: {
    setModules(state, action: PayloadAction<Module[]>) {
      state.modules = action.payload;
    },
    // setModuleName: (state, action: PayloadAction<string>) => {
    //   state.modules = state.modules.map((module) => ({
    //     ...module,
    //     name: action.payload,
    //   }));
    // },

    setModuleName
      :
      (state, action: PayloadAction<string>) => {
        if
          (state.modules.length > 0) {
          state.modules[0].name = action.payload;
          // Update the first module's name
        }
      },
    setModuleFunctionalities: (state, action: PayloadAction<string[]>) => {
      state.moduleFunctionalities = action.payload;
    },
    setSubmodules: (
      state,
      action: PayloadAction<{ name: string; functionalities: string[] }[]>
    ) => {
      state.submodules = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllModules.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchAllModules.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.modules = action.payload;
      })
      .addCase(fetchAllModules.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || null;
      })
      .addCase(fetchModuleById.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchModuleById.fulfilled, (state, action) => {
        const { module, module_functionality, access } = action.payload;

        // Ensure that modules is an array and includes the required message property
        state.modules = module
          ? [
            {
              _id: action.payload._id || "",
              name: module,
              module: module,
              access: access || [],
              module_functionality: module_functionality || [],
              message: [], // Add a default value for the required message property
            },
          ]
          : [];

        state.moduleFunctionalities = module_functionality || [""];

        state.submodules =
          access.length > 0
            ? access.map((sub: { submodule: string; submodules_functionality: string[] }) => ({
              name: sub.submodule || "",
              functionalities: sub.submodules_functionality || [""],
            }))
            : [{ name: "", functionalities: [""] }];

        state.loading = false;
      })

      .addCase(fetchModuleById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch module details.";
      })
      .addCase(updateModule.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateModule.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(updateModule.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to update module";
      })
      // .addCase(createModule.fulfilled, (state, action) => {
      //   state.modules.push(action.payload);
      // })
      .addCase(createModule.fulfilled, (state, action) => {
        state.modules.push(action.payload);
        // Optionally handle the message
        // state.successMessage = message;
      })
      .addCase(deleteModule.fulfilled, (state, action) => {
        state.modules = state.modules.filter(
          (module) => module._id !== action.payload
        );
      });
  },
});

export const { setModules, setModuleFunctionalities, setModuleName, setSubmodules } =
  moduleSlice.actions;
export const selectModules = (state: RootState) => state.modules.modules;

export default moduleSlice.reducer;
