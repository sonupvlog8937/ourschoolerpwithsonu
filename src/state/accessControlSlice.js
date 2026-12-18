import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = (params) => {
  const token = localStorage.getItem("token");
  return {
    headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` },
    ...(params ? { params } : {}),
  };
};

export const fetchAccessControl = createAsyncThunk(
  "accessControl/fetch",
  async (resource, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/access-control-resource/${resource}`, config());
      return { resource, records: response.data.data || [] };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load access control records");
    }
  }
);

export const createAccessControl = createAsyncThunk(
  "accessControl/create",
  async ({ resource, data }, { rejectWithValue }) => {
    try {
      return (await axios.post(`${baseUrl}/access-control-resource/${resource}`, data, config())).data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to save access control record");
    }
  }
);

export const deleteAccessControl = createAsyncThunk(
  "accessControl/delete",
  async ({ resource, id }, { rejectWithValue }) => {
    try {
      await axios.delete(`${baseUrl}/access-control-resource/${resource}/${id}`, config());
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to remove access control record");
    }
  }
);

export const fetchAccessControlBootstrap = createAsyncThunk(
  "accessControl/bootstrap",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/access-control-resource/bootstrap`, config());
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load access control configuration"
      );
    }
  }
);

export const seedRolesFromMenu = createAsyncThunk(
  "accessControl/seedRoles",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/access-control-resource/seed-roles`, {}, config());
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to seed roles");
    }
  }
);

export const syncModulesFromNavigation = createAsyncThunk(
  "accessControl/syncModules",
  async (modules, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${baseUrl}/access-control-resource/sync-modules`,
        { modules },
        config()
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to sync modules");
    }
  }
);

export const saveRolePermissions = createAsyncThunk(
  "accessControl/saveRolePermissions",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${baseUrl}/access-control-resource/role-permissions`,
        payload,
        config()
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to save role permissions");
    }
  }
);

export const saveUserOverrides = createAsyncThunk(
  "accessControl/saveUserOverrides",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${baseUrl}/access-control-resource/user-overrides`,
        payload,
        config()
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to save user overrides");
    }
  }
);

export const savePortalPermissions = createAsyncThunk(
  "accessControl/savePortalPermissions",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${baseUrl}/access-control-resource/portal-permissions`,
        payload,
        config()
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to save portal permissions");
    }
  }
);

export const fetchAccessAuditLogs = createAsyncThunk(
  "accessControl/fetchAuditLogs",
  async (page = 1, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/access-control-resource/audit-log`,
        config({ page, limit: 15 })
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load audit logs");
    }
  }
);

const slice = createSlice({
  name: "accessControl",
  initialState: {
    resource: "",
    records: [],
    loading: false,
    saving: false,
    error: null,
    success: null,
    bootstrap: {
      roles: [],
      rolePermissions: {},
      userOverrides: {},
      portalPermissions: {},
      syncedModules: [],
      portalModules: [],
      users: [],
    },
    bootstrapLoading: false,
    auditData: {
      logs: [],
      total: 0,
      page: 1,
      totalPages: 1,
    },
    auditLoading: false,
  },
  reducers: {
    clearAccessControlNotice: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAccessControl.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAccessControl.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
      })
      .addCase(fetchAccessControl.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createAccessControl.pending, (state) => {
        state.saving = true;
      })
      .addCase(createAccessControl.fulfilled, (state, action) => {
        state.saving = false;
        state.records.unshift(action.payload);
        state.success = "Saved successfully";
      })
      .addCase(createAccessControl.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteAccessControl.fulfilled, (state, action) => {
        state.records = state.records.filter((record) => record._id !== action.payload);
        state.success = "Removed successfully";
      })
      .addCase(deleteAccessControl.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchAccessControlBootstrap.pending, (state) => {
        state.bootstrapLoading = true;
      })
      .addCase(fetchAccessControlBootstrap.fulfilled, (state, action) => {
        state.bootstrapLoading = false;
        state.bootstrap = action.payload;
      })
      .addCase(fetchAccessControlBootstrap.rejected, (state, action) => {
        state.bootstrapLoading = false;
        state.error = action.payload;
      })
      .addCase(seedRolesFromMenu.pending, (state) => {
        state.saving = true;
      })
      .addCase(seedRolesFromMenu.fulfilled, (state, action) => {
        state.saving = false;
        if (action.payload?.data) {
          state.bootstrap.roles = action.payload.data;
        }
        state.success = action.payload?.message || "Roles seeded successfully";
      })
      .addCase(seedRolesFromMenu.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(syncModulesFromNavigation.pending, (state) => {
        state.saving = true;
      })
      .addCase(syncModulesFromNavigation.fulfilled, (state, action) => {
        state.saving = false;
        if (action.payload?.data) {
          state.bootstrap.syncedModules = action.payload.data;
        }
        state.success = action.payload?.message || "Modules synced successfully";
      })
      .addCase(syncModulesFromNavigation.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(saveRolePermissions.pending, (state) => {
        state.saving = true;
      })
      .addCase(saveRolePermissions.fulfilled, (state, action) => {
        state.saving = false;
        const { roleKey, permissions } = action.payload?.data || {};
        if (roleKey) {
          state.bootstrap.rolePermissions[roleKey] = permissions;
        }
        state.success = action.payload?.message || "Role permissions saved";
      })
      .addCase(saveRolePermissions.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(saveUserOverrides.pending, (state) => {
        state.saving = true;
      })
      .addCase(saveUserOverrides.fulfilled, (state, action) => {
        state.saving = false;
        const { userId, permissions } = action.payload?.data || {};
        if (userId) {
          state.bootstrap.userOverrides[userId] = permissions;
        }
        state.success = action.payload?.message || "User overrides saved";
      })
      .addCase(saveUserOverrides.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(savePortalPermissions.pending, (state) => {
        state.saving = true;
      })
      .addCase(savePortalPermissions.fulfilled, (state, action) => {
        state.saving = false;
        const { portalRole, permissions } = action.payload?.data || {};
        if (portalRole) {
          state.bootstrap.portalPermissions[portalRole] = permissions;
        }
        state.success = action.payload?.message || "Portal permissions saved";
      })
      .addCase(savePortalPermissions.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(fetchAccessAuditLogs.pending, (state) => {
        state.auditLoading = true;
      })
      .addCase(fetchAccessAuditLogs.fulfilled, (state, action) => {
        state.auditLoading = false;
        state.auditData = action.payload;
      })
      .addCase(fetchAccessAuditLogs.rejected, (state, action) => {
        state.auditLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearAccessControlNotice } = slice.actions;
export default slice.reducer;
