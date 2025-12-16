import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { Key, ReactNode } from "react";

interface Role {
  removal_function: any;
  inst_name: string;
  inst_id: Key | null | undefined;
  endRemovalTime: any;
  startRemovalTime: any;
  message: any;
  _id: string;
  role: string;
  module_manage: string[];
  institution: {
    inst_name: ReactNode;
    _id: string;
  };
}

interface RoleState {
  roles: Role[];
  roleById: Role | null;
  loading: boolean;
  error: string | null;
  success: boolean;
}

interface roleData {
  role: string;
  institution: string; // Assuming institution is a string ID
  module_manage: {
    module: string;
    access: {
      submodule: string;
      submodules_functionality: string[];
    }[];
    module_functionality: string[];
  }[];
}

interface TimeBasedRoleData extends roleData {
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  remove_submodules: string[];
}

interface TimeBasedRoleDataindpc extends roleData {
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
}
const initialState: RoleState = {
  roles: [],
  roleById: null,
  loading: false,
  error: null,
  success: false,
};

interface ErrorResponse {
  message: string;
}

// Fetch all roles
export const fetchAllRoles = createAsyncThunk(
  "roles/fetchAllRoles",
  async () => {
    const response = await axios.get<{ getAllRoles: Role[] }>(
      "http://localhost:5335/getAll/role"
    );
    return response.data.getAllRoles;
  }
);

// Create role
export const createRole = createAsyncThunk<
  Role,
  roleData,
  { rejectValue: ErrorResponse }
>("role/createRole", async (roleData, { rejectWithValue }) => {
  try {
    const response = await axios.post<Role>(
      "http://localhost:5335/create/role",
      roleData
    );
    return response.data;
  } catch (error: any) {
    if (!error.response) {
      throw error;
    }
    return rejectWithValue(error.response.data);
  }
});

// Update role (time-based)
export const updateRoleTimeBased = createAsyncThunk(
  "roles/updateRoleTimeBased",
  async (
    {
      roleId,
      roleData,
      token,
    }: { roleId: string; roleData: TimeBasedRoleData; token: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.put(
        `http://localhost:5335/update/roletimebased/${roleId}`,
        roleData,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "Failed to update role");
    }
  }
);

export const updateRoleiInTimeDepartmentPlacementCoordinator = createAsyncThunk(
  "roles/updateRoleiInTimeDepartmentPlacementCoordinator",
  async (
    {
      roleId,
      roleData,
      token,
    }: { roleId: string; roleData: TimeBasedRoleDataindpc; token: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.put(
        `http://localhost:5335/update/roletimebased/departmentplacementcoordinator/${roleId}`,
        roleData,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "Failed to update role");
    }
  }
);

export const updateHod = createAsyncThunk(
  "roles/updateHod",
  async (
    {
      roleId,
      roleData,
      token,
    }: { roleId: string; roleData: TimeBasedRoleData; token: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.put(
        `http://localhost:5335/update/roletimebased/hod/${roleId}`,
        roleData,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "Failed to update role");
    }
  }
);
// Update role
export const updateRole = createAsyncThunk(
  "roles/update",
  async ({ id, role }: { id: string; role: string }) => {
    const response = await axios.put<Role>(
      `http://localhost:5335/update/role/${id}`,
      role
    );
    return response.data;
  }
);

// Delete role
export const deleteRole = createAsyncThunk<{ message: string }, string>(
  "roles/delete",
  async (id) => {
    const response = await axios.delete(
      `http://localhost:5335/delete/role/${id}`
    );
    return response.data; // Assuming the backend returns { message: "Role deleted successfully" }
  }
);

// Fetch role by ID
export const getRoleById = createAsyncThunk(
  "roles/getById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `http://localhost:5335/getById/role/${id}`
      );
      console.log("API response for roleById: ", response.data); // Check if the data is correct
      return response.data.roleById; // Adjust this path according to the API response
    } catch (error: any) {
      console.error("Error fetching roleById: ", error);
      return rejectWithValue(error.response.data);
    }
  }
);

const roleSlice = createSlice({
  name: "roles",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getRoleById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getRoleById.fulfilled, (state, action: PayloadAction<Role>) => {
        console.log("Setting roleById in Redux:", action.payload); // Check if this is logged
        state.roleById = action.payload;
        state.loading = false;
      })

      .addCase(getRoleById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchAllRoles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllRoles.fulfilled, (state, action) => {
        state.loading = false;
        state.roles = action.payload;
      })
      .addCase(fetchAllRoles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to fetch roles";
      })
      .addCase(createRole.fulfilled, (state, action) => {
        state.roles.push(action.payload);
      })
      .addCase(updateRole.fulfilled, (state, action) => {
        const updatedRole = action.payload;
        const existingIndex = state.roles.findIndex(
          (role) => role._id === updatedRole._id
        );
        if (existingIndex !== -1) {
          state.roles[existingIndex] = updatedRole;
        }
      })
      .addCase(deleteRole.fulfilled, (state, action) => {
        state.roles = state.roles.filter(
          (role) => role._id !== action.meta.arg
        );
      })
      .addCase(updateRoleTimeBased.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateRoleTimeBased.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(updateRoleTimeBased.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.success = false;
      })
      .addCase(
        updateRoleiInTimeDepartmentPlacementCoordinator.pending,
        (state) => {
          state.loading = true;
          state.error = null;
          state.success = false;
        }
      )
      .addCase(
        updateRoleiInTimeDepartmentPlacementCoordinator.fulfilled,
        (state) => {
          state.loading = false;
          state.success = true;
        }
      )
      .addCase(
        updateRoleiInTimeDepartmentPlacementCoordinator.rejected,
        (state, action) => {
          state.loading = false;
          state.error = action.payload as string;
          state.success = false;
        }
      )
      .addCase(updateHod.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateHod.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(updateHod.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.success = false;
      });
  },
});

export const selectRoles = (state: { roles: RoleState }) => state.roles.roles;
export const selectRolesLoading = (state: { roles: RoleState }) =>
  state.roles.loading;
export const selectCurrentRole = (state: { roles: RoleState }) =>
  state.roles.roleById;

export default roleSlice.reducer;
