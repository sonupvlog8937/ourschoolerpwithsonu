import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
    },
  };
};

export const fetchLeave = createAsyncThunk("leave/fetch", async (arg, { rejectWithValue }) => {
  try {
    const resource = typeof arg === "string" ? arg : arg?.resource || "type";
    const params = new URLSearchParams();
    if (typeof arg === "object" && arg?.status) params.set("status", arg.status);
    const qs = params.toString();
    const response = await axios.get(`${baseUrl}/leave-resource/${resource}${qs ? `?${qs}` : ""}`, config());
    return { resource, records: response.data.data || [], summary: response.data.summary || {} };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load leave records");
  }
});

export const createLeave = createAsyncThunk("leave/create", async ({ resource, data }, { rejectWithValue }) => {
  try {
    return (await axios.post(`${baseUrl}/leave-resource/${resource}`, data, config())).data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to save leave record");
  }
});

export const deleteLeave = createAsyncThunk("leave/delete", async ({ resource, id }, { rejectWithValue }) => {
  try {
    await axios.delete(`${baseUrl}/leave-resource/${resource}/${id}`, config());
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to remove leave record");
  }
});

export const updateLeave = createAsyncThunk(
  "leave/update",
  async ({ resource, id, data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${baseUrl}/leave-resource/${resource}/${id}`, data, config());
      return { record: response.data.data, message: response.data.message || "Updated successfully" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update leave record");
    }
  }
);

export const updateLeaveTypeStatus = createAsyncThunk(
  "leave/updateLeaveTypeStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${baseUrl}/leave-resource/type/${id}/status`, { status }, config());
      return { record: response.data.data, message: response.data.message || "Status updated" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update leave type status");
    }
  }
);

export const fetchDefinePolicyOptions = createAsyncThunk(
  "leave/fetchDefinePolicyOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/leave-resource/define-policy/options`, config());
      return response.data.data || { leaveTypes: [], roles: [] };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load policy options");
    }
  }
);

export const updateLeavePolicyStatus = createAsyncThunk(
  "leave/updateLeavePolicyStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${baseUrl}/leave-resource/define-policy/${id}/status`, { status }, config());
      return { record: response.data.data, message: response.data.message || "Status updated" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update leave policy status");
    }
  }
);

export const updateStaffLeaveStatus = createAsyncThunk(
  "leave/updateStaffLeaveStatus",
  async ({ id, status, remark = "" }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${baseUrl}/leave-resource/staff-requests/${id}/status`,
        { status, remark },
        config()
      );
      return { record: response.data.data, message: response.data.message || `Leave ${status}` };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update leave request");
    }
  }
);

export const initializeStaffBalances = createAsyncThunk(
  "leave/initializeStaffBalances",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/leave-resource/staff-balance/initialize`, {}, config());
      return { records: response.data.data || [], message: response.data.message || "Balances initialized" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to initialize balances");
    }
  }
);

const slice = createSlice({
  name: "leave",
  initialState: {
    resource: "",
    records: [],
    summary: {},
    policyOptions: { leaveTypes: [], roles: [] },
    loading: false,
    saving: false,
    error: null,
    success: null,
  },
  reducers: {
    clearLeaveNotice: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeave.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLeave.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchLeave.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createLeave.pending, (state) => {
        state.saving = true;
      })
      .addCase(createLeave.fulfilled, (state, action) => {
        state.saving = false;
        state.records.unshift(action.payload);
        state.success = "Saved successfully";
      })
      .addCase(createLeave.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteLeave.fulfilled, (state, action) => {
        state.records = state.records.filter((record) => record._id !== action.payload);
        state.success = "Removed successfully";
      })
      .addCase(deleteLeave.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateLeave.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateLeave.fulfilled, (state, action) => {
        state.saving = false;
        const updated = action.payload?.record;
        if (updated?._id) {
          state.records = state.records.map((r) => (r._id === updated._id ? updated : r));
        }
        state.success = action.payload?.message || "Updated successfully";
      })
      .addCase(updateLeave.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateLeaveTypeStatus.fulfilled, (state, action) => {
        const updated = action.payload?.record;
        if (updated?._id) {
          state.records = state.records.filter((r) => r._id !== updated._id);
        }
        state.success = action.payload?.message || "Status updated";
      })
      .addCase(updateLeaveTypeStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchDefinePolicyOptions.fulfilled, (state, action) => {
        state.policyOptions = action.payload || { leaveTypes: [], roles: [] };
      })
      .addCase(updateLeavePolicyStatus.fulfilled, (state, action) => {
        const updated = action.payload?.record;
        if (updated?._id) {
          state.records = state.records.filter((r) => r._id !== updated._id);
        }
        state.success = action.payload?.message || "Status updated";
      })
      .addCase(updateLeavePolicyStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateStaffLeaveStatus.fulfilled, (state, action) => {
        const updated = action.payload?.record;
        if (updated?._id) {
          state.records = state.records.map((r) => (r._id === updated._id ? updated : r));
        }
        state.success = action.payload?.message || "Leave request updated";
      })
      .addCase(updateStaffLeaveStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(initializeStaffBalances.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(initializeStaffBalances.fulfilled, (state, action) => {
        state.saving = false;
        state.records = action.payload?.records || [];
        state.success = action.payload?.message || "Balances initialized";
      })
      .addCase(initializeStaffBalances.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      });
  },
});

export const { clearLeaveNotice } = slice.actions;
export default slice.reducer;
