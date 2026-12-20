import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authConfig = () => {
  const token = localStorage.getItem("token");
  return { headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } };
};

// Fetch global school setup settings (applied across the software)
export const fetchAllMasterSettings = createAsyncThunk(
  "masterConfiguration/fetchAllSettings",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/master-config/all-settings`, authConfig());
      return response.data?.data || {};
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load global school setup");
    }
  }
);

// Fetch all records for a module
export const fetchMasterConfig = createAsyncThunk(
  "masterConfiguration/fetch",
  async (module, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/master-config/${module}`, authConfig());
      return { module, records: response.data.data };
    } catch (error) {
      return rejectWithValue({ module, message: error.response?.data?.message || "Unable to load configuration" });
    }
  }
);

// Create new record
export const createMasterConfig = createAsyncThunk(
  "masterConfiguration/create",
  async ({ module, data }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/master-config/${module}`, data, authConfig());
      return { module, record: response.data.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to save configuration");
    }
  }
);

// Update existing record
export const updateMasterConfig = createAsyncThunk(
  "masterConfiguration/update",
  async ({ module, id, data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${baseUrl}/master-config/${module}/${id}`, data, authConfig());
      return { module, id, record: response.data.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update configuration");
    }
  }
);

// Set a record as the default/current for its module (unsets siblings)
export const setMasterConfigDefault = createAsyncThunk(
  "masterConfiguration/setDefault",
  async ({ module, id, key = "isDefault" }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/master-config/${module}/${id}/set-default`, { key }, authConfig());
      return { module, record: response.data.data, key };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to set default");
    }
  }
);

// Delete record
export const testMailConfiguration = createAsyncThunk(
  "masterConfiguration/testMail",
  async ({ id, recipient } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/master-config/mail/test`, { id, recipient }, authConfig());
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to test mail configuration");
    }
  }
);

export const deleteMasterConfig = createAsyncThunk(
  "masterConfiguration/delete",
  async ({ module, id }, { rejectWithValue }) => {
    try {
      await axios.delete(`${baseUrl}/master-config/${module}/${id}`, authConfig());
      return { module, id };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to remove configuration");
    }
  }
);

export const fetchSmsTemplateWorkspace = createAsyncThunk(
  "masterConfiguration/fetchSmsTemplateWorkspace",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/master-config/sms-templates`, authConfig());
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load SMS templates");
    }
  }
);

export const updateSystemSmsTemplate = createAsyncThunk(
  "masterConfiguration/updateSystemSmsTemplate",
  async ({ key, data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${baseUrl}/master-config/sms-templates/system/${key}`, data, authConfig());
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update system SMS template");
    }
  }
);

// Selector helper to get module data
const getModuleState = (state, module) => {
  const moduleState = state.modules[module];
  if (!moduleState) return { records: [], loading: false, error: null };
  return moduleState;
};

const slice = createSlice({
  name: "masterConfiguration",
  initialState: {
    sessions: [],
    allSettings: {
      schoolInfo: null,
      modules: {},
      defaultSession: null,
      dynamicOptions: {},
    },
    loading: false,
    error: null,
    modules: {}, // Generic storage for other modules
    smsTemplateWorkspace: { systemMessages: [], myTemplates: [] },
    smsTemplateLoading: false,
    smsTemplateSaving: false,
    smsTemplateError: null,
    smsTemplateSuccess: null,
  },
  reducers: {
    clearSmsTemplateNotice: (state) => {
      state.smsTemplateError = null;
      state.smsTemplateSuccess = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch
    builder.addCase(fetchMasterConfig.pending, (state, action) => {
      const module = action.meta.arg;
      if (module === "session") {
        state.loading = true;
        state.error = null;
      } else {
        state.modules[module] = { records: [], loading: true, error: null };
      }
    });
    builder.addCase(fetchMasterConfig.fulfilled, (state, action) => {
      const { module, records } = action.payload;
      if (module === "session") {
        state.sessions = records;
        state.loading = false;
      } else {
        state.modules[module] = { records, loading: false, error: null };
      }
    });
    builder.addCase(fetchMasterConfig.rejected, (state, action) => {
      const failure = action.payload;
      if (failure?.module === "session") {
        state.loading = false;
        state.error = failure.message;
      } else if (failure) {
        state.modules[failure.module] = { records: [], loading: false, error: failure.message };
      }
    });

    // Create
    builder.addCase(createMasterConfig.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createMasterConfig.fulfilled, (state, action) => {
      const { module, record } = action.payload;
      if (module === "session") {
        state.sessions = record.data?.isCurrentSession
          ? [
              record,
              ...state.sessions.map((session) => ({
                ...session,
                data: { ...(session.data || {}), isCurrentSession: false },
              })),
            ]
          : [record, ...state.sessions];
        state.loading = false;
      } else {
        const current = state.modules[module] || { records: [] };
        current.records = [record, ...current.records];
        state.modules[module] = { ...current, loading: false };
      }
    });
    builder.addCase(createMasterConfig.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || "Failed to create";
    });

    // Update
    builder.addCase(updateMasterConfig.fulfilled, (state, action) => {
      const { module, id, record } = action.payload;
      if (module === "session") {
        state.sessions = state.sessions.map((session) =>
          record.data?.isCurrentSession
            ? session._id === id
              ? record
              : { ...session, data: { ...(session.data || {}), isCurrentSession: false } }
            : session._id === id
              ? record
              : session
        );
      } else {
        const current = state.modules[module];
        if (current) {
          const index = current.records.findIndex((r) => r._id === id);
          if (index !== -1) current.records[index] = record;
        }
      }
    });

    builder.addCase(fetchAllMasterSettings.fulfilled, (state, action) => {
      state.allSettings = {
        schoolInfo: action.payload?.schoolInfo || null,
        modules: action.payload?.modules || {},
        defaultSession: action.payload?.defaultSession || null,
        dynamicOptions: action.payload?.dynamicOptions || {},
      };
      if (Array.isArray(action.payload?.modules?.session)) {
        state.sessions = action.payload.modules.session;
      }
    });

    builder.addCase(setMasterConfigDefault.fulfilled, (state, action) => {
      const { module, record, key } = action.payload;
      if (module === "session") {
        state.sessions = state.sessions.map((session) =>
          session._id === record._id
            ? record
            : { ...session, data: { ...(session.data || {}), [key]: false } }
        );
      } else {
        const current = state.modules[module];
        if (current) {
          current.records = current.records.map((item) =>
            item._id === record._id
              ? record
              : { ...item, data: { ...(item.data || {}), [key]: false } }
          );
        }
      }
    });

    // Delete
    builder.addCase(deleteMasterConfig.fulfilled, (state, action) => {
      const { module, id } = action.payload;
      if (module === "session") {
        state.sessions = state.sessions.filter((s) => s._id !== id);
      } else {
        const current = state.modules[module];
        if (current) {
          current.records = current.records.filter((r) => r._id !== id);
        }
      }
    });

    builder
      .addCase(fetchSmsTemplateWorkspace.pending, (state) => {
        state.smsTemplateLoading = true;
        state.smsTemplateError = null;
      })
      .addCase(fetchSmsTemplateWorkspace.fulfilled, (state, action) => {
        state.smsTemplateLoading = false;
        state.smsTemplateWorkspace = action.payload || { systemMessages: [], myTemplates: [] };
      })
      .addCase(fetchSmsTemplateWorkspace.rejected, (state, action) => {
        state.smsTemplateLoading = false;
        state.smsTemplateError = action.payload;
      })
      .addCase(updateSystemSmsTemplate.pending, (state) => {
        state.smsTemplateSaving = true;
        state.smsTemplateError = null;
        state.smsTemplateSuccess = null;
      })
      .addCase(updateSystemSmsTemplate.fulfilled, (state, action) => {
        state.smsTemplateSaving = false;
        state.smsTemplateSuccess = action.payload.message;
      })
      .addCase(updateSystemSmsTemplate.rejected, (state, action) => {
        state.smsTemplateSaving = false;
        state.smsTemplateError = action.payload;
      });
  },
});

export const { clearSmsTemplateNotice } = slice.actions;
export default slice.reducer;
