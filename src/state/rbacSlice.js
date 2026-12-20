import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token
    ? { Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}` }
    : {};
};

export const fetchMyPermissions = createAsyncThunk(
  "rbac/fetchMyPermissions",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${baseUrl}/rbac/my-permissions`, {
        headers: getAuthHeaders(),
      });
      return res.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load user permissions"
      );
    }
  }
);

export const fetchRbacBootstrap = createAsyncThunk(
  "rbac/fetchBootstrap",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${baseUrl}/rbac/bootstrap`, {
        headers: getAuthHeaders(),
      });
      return res.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load Access Control data"
      );
    }
  }
);

export const seedRbacDefaults = createAsyncThunk(
  "rbac/seedDefaults",
  async ({ resetExisting = false } = {}, { dispatch, rejectWithValue }) => {
    try {
      const res = await axios.post(
        `${baseUrl}/rbac/seed`,
        { resetExisting },
        { headers: getAuthHeaders() }
      );
      await dispatch(fetchRbacBootstrap());
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to seed roles");
    }
  }
);

export const createRbacRole = createAsyncThunk(
  "rbac/createRole",
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/rbac/roles`, payload, {
        headers: getAuthHeaders(),
      });
      await dispatch(fetchRbacBootstrap());
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to create role");
    }
  }
);

export const updateRbacRole = createAsyncThunk(
  "rbac/updateRole",
  async ({ id, ...payload }, { dispatch, rejectWithValue }) => {
    try {
      const res = await axios.put(`${baseUrl}/rbac/roles/${id}`, payload, {
        headers: getAuthHeaders(),
      });
      await dispatch(fetchRbacBootstrap());
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to update role");
    }
  }
);

export const deleteRbacRole = createAsyncThunk(
  "rbac/deleteRole",
  async (id, { dispatch, rejectWithValue }) => {
    try {
      const res = await axios.delete(`${baseUrl}/rbac/roles/${id}`, {
        headers: getAuthHeaders(),
      });
      await dispatch(fetchRbacBootstrap());
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to delete role");
    }
  }
);

export const copyRbacRolePermissions = createAsyncThunk(
  "rbac/copyRolePermissions",
  async ({ roleId, sourceRoleId }, { dispatch, rejectWithValue }) => {
    try {
      const res = await axios.post(
        `${baseUrl}/rbac/roles/${roleId}/copy`,
        { sourceRoleId },
        { headers: getAuthHeaders() }
      );
      await dispatch(fetchRbacBootstrap());
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to copy role permissions");
    }
  }
);

export const resetRbacRolePermissions = createAsyncThunk(
  "rbac/resetRolePermissions",
  async (roleId, { dispatch, rejectWithValue }) => {
    try {
      const res = await axios.post(
        `${baseUrl}/rbac/roles/${roleId}/reset`,
        {},
        { headers: getAuthHeaders() }
      );
      await dispatch(fetchRbacBootstrap());
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to reset permissions");
    }
  }
);

export const saveRbacRolePermissions = createAsyncThunk(
  "rbac/saveRolePermissions",
  async ({ roleId, permissions }, { dispatch, rejectWithValue }) => {
    try {
      const res = await axios.put(
        `${baseUrl}/rbac/role-permissions/${roleId}`,
        { permissions },
        { headers: getAuthHeaders() }
      );
      await dispatch(fetchRbacBootstrap());
      await dispatch(fetchMyPermissions());
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to save permissions");
    }
  }
);

export const assignRbacUserRoles = createAsyncThunk(
  "rbac/assignUserRoles",
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/rbac/user-assignments`, payload, {
        headers: getAuthHeaders(),
      });
      await dispatch(fetchRbacBootstrap());
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to assign roles");
    }
  }
);

export const fetchRbacAuditLogs = createAsyncThunk(
  "rbac/fetchAuditLogs",
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${baseUrl}/rbac/audit-logs`, {
        params,
        headers: getAuthHeaders(),
      });
      return res.data.data || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to load audit logs");
    }
  }
);

const initialState = {
  myPermissions: null,
  myPermissionsLoaded: false,
  myPermissionsError: null,
  myPermissionsRequestId: null,
  catalog: [],
  actions: ["view", "add", "edit", "delete", "approve", "reject", "export", "import", "print"],
  roles: [],
  rolePermissions: {},
  users: [],
  auditLogs: [],
  currentUserIsSuperAdmin: false,
  loading: false,
  saving: false,
  error: null,
  success: null,
};

const rbacSlice = createSlice({
  name: "rbac",
  initialState,
  reducers: {
    clearRbacNotice: (state) => {
      state.error = null;
      state.success = null;
    },
    clearMyPermissions: (state) => {
      state.myPermissions = null;
      state.myPermissionsLoaded = false;
      state.myPermissionsError = null;
      state.myPermissionsRequestId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyPermissions.pending, (state, action) => {
        state.myPermissionsRequestId = action.meta.requestId;
        state.myPermissionsError = null;
        if (!state.myPermissions) {
          state.myPermissionsLoaded = false;
        }
      })
      .addCase(fetchMyPermissions.fulfilled, (state, action) => {
        if (state.myPermissionsRequestId !== action.meta.requestId) return;
        const payload = action.payload || null;
        state.myPermissions = payload;
        state.myPermissionsError = null;
        state.myPermissionsLoaded = true;
        state.myPermissionsRequestId = null;
        if (Array.isArray(payload?.catalog) && payload.catalog.length > 0) {
          state.catalog = payload.catalog;
        }
      })
      .addCase(fetchMyPermissions.rejected, (state, action) => {
        if (state.myPermissionsRequestId !== action.meta.requestId) return;
        state.myPermissions = null;
        state.myPermissionsLoaded = true;
        state.myPermissionsRequestId = null;
        state.myPermissionsError =
          action.payload || "Failed to verify your permissions. Please try again.";
      })
      .addCase(fetchRbacBootstrap.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRbacBootstrap.fulfilled, (state, action) => {
        state.loading = false;
        const d = action.payload || {};
        state.catalog = Array.isArray(d.catalog) ? d.catalog : [];
        state.actions = Array.isArray(d.actions) ? d.actions : initialState.actions;
        state.roles = Array.isArray(d.roles) ? d.roles : [];
        state.rolePermissions = d.rolePermissions || {};
        state.users = Array.isArray(d.users) ? d.users : [];
        state.auditLogs = Array.isArray(d.auditLogs) ? d.auditLogs : [];
        state.currentUserIsSuperAdmin = Boolean(d.currentUserIsSuperAdmin);
      })
      .addCase(fetchRbacBootstrap.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load RBAC data";
      })
      .addCase(fetchRbacAuditLogs.fulfilled, (state, action) => {
        state.auditLogs = Array.isArray(action.payload) ? action.payload : [];
      });

    const asyncMutators = [
      seedRbacDefaults,
      createRbacRole,
      updateRbacRole,
      deleteRbacRole,
      copyRbacRolePermissions,
      resetRbacRolePermissions,
      saveRbacRolePermissions,
      assignRbacUserRoles,
    ];
    for (const thunk of asyncMutators) {
      builder
        .addCase(thunk.pending, (state) => {
          state.saving = true;
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.saving = false;
          state.success = action.payload?.message || "Saved successfully";
        })
        .addCase(thunk.rejected, (state, action) => {
          state.saving = false;
          state.error = action.payload || "Action failed";
        });
    }
  },
});

export const { clearRbacNotice, clearMyPermissions } = rbacSlice.actions;
export default rbacSlice.reducer;
