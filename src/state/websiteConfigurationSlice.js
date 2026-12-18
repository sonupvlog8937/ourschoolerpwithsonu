import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = () => {
  const token = localStorage.getItem("token");
  return { headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } };
};

export const fetchWebsiteConfiguration = createAsyncThunk("websiteConfiguration/fetch", async (arg, { rejectWithValue }) => {
  try {
    const resource = typeof arg === "string" ? arg : arg.resource;
    const params = typeof arg === "object" && arg?.params ? arg.params : undefined;
    const response = await axios.get(`${baseUrl}/website-configuration-resource/${resource}`, { ...config(), params });
    return { resource, records: response.data.data || [], summary: response.data.summary || {} };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load website configuration records");
  }
});

export const createWebsiteConfiguration = createAsyncThunk("websiteConfiguration/create", async ({ resource, data }, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/website-configuration-resource/${resource}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Saved successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to save website configuration record");
  }
});

export const updateWebsiteConfiguration = createAsyncThunk("websiteConfiguration/update", async ({ resource, id, data }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${baseUrl}/website-configuration-resource/${resource}/${id}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Updated successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update website configuration record");
  }
});

export const deleteWebsiteConfiguration = createAsyncThunk("websiteConfiguration/delete", async ({ resource, id }, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${baseUrl}/website-configuration-resource/${resource}/${id}`, config());
    return { resource, id, message: response.data.message || "Removed successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to remove website configuration record");
  }
});

const slice = createSlice({
  name: "websiteConfiguration",
  initialState: {
    resource: "",
    records: [],
    recordsByResource: {},
    summary: {},
    loading: false,
    saving: false,
    error: null,
    success: null,
  },
  reducers: {
    clearWebsiteConfigurationNotice: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWebsiteConfiguration.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWebsiteConfiguration.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.recordsByResource[action.payload.resource] = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchWebsiteConfiguration.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createWebsiteConfiguration.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createWebsiteConfiguration.fulfilled, (state, action) => {
        state.saving = false;
        const { resource, record, message } = action.payload;
        if (record) {
          if (state.resource === resource) {
            state.records.unshift(record);
          }
          const existing = state.recordsByResource[resource] || [];
          state.recordsByResource[resource] = [record, ...existing];
        }
        state.success = message;
      })
      .addCase(createWebsiteConfiguration.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateWebsiteConfiguration.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateWebsiteConfiguration.fulfilled, (state, action) => {
        state.saving = false;
        const { resource, record: updated, message } = action.payload;
        if (updated?._id) {
          if (state.resource === resource) {
            state.records = state.records.map((record) => (record._id === updated._id ? updated : record));
          }
          const existing = state.recordsByResource[resource] || [];
          state.recordsByResource[resource] = existing.map((record) => (record._id === updated._id ? updated : record));
        }
        state.success = message;
      })
      .addCase(updateWebsiteConfiguration.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteWebsiteConfiguration.fulfilled, (state, action) => {
        const { resource, id, message } = action.payload;
        if (state.resource === resource) {
          state.records = state.records.filter((record) => record._id !== id);
        }
        const existing = state.recordsByResource[resource] || [];
        state.recordsByResource[resource] = existing.filter((record) => record._id !== id);
        state.success = message;
      })
      .addCase(deleteWebsiteConfiguration.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearWebsiteConfigurationNotice } = slice.actions;
export default slice.reducer;
