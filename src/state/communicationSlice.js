import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authConfig = () => {
  const token = localStorage.getItem("token");
  return { headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } };
};

export const fetchCommunication = createAsyncThunk("communication/fetch", async (input, { rejectWithValue }) => {
  try {
    const resource = typeof input === "string" ? input : input?.resource;
    const page = typeof input === "object" && input ? Number(input.page || 1) : 1;
    const limit = typeof input === "object" && input ? Number(input.limit || 10) : 10;
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    const response = await axios.get(`${baseUrl}/communicate/${resource}?${params.toString()}`, authConfig());
    const payload = response.data || {};
    return {
      resource,
      records: payload.data || payload.records || [],
      pagination: payload.pagination || {
        page,
        limit,
        total: payload.data?.length || payload.records?.length || 0,
        totalPages: 1,
      },
    };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load records");
  }
});
export const createCommunication = createAsyncThunk("communication/create", async ({ resource, data }, { rejectWithValue }) => {
  try { return (await axios.post(`${baseUrl}/communicate/${resource}`, data, authConfig())).data.data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to save record"); }
});
export const updateCommunication = createAsyncThunk("communication/update", async ({ resource, id, data }, { rejectWithValue }) => {
  try { return (await axios.put(`${baseUrl}/communicate/${resource}/${id}`, data, authConfig())).data.data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to update record"); }
});
export const deleteCommunication = createAsyncThunk("communication/delete", async ({ resource, id }, { rejectWithValue }) => {
  try { await axios.delete(`${baseUrl}/communicate/${resource}/${id}`, authConfig()); return id; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to remove record"); }
});
export const fetchCommunicationStats = createAsyncThunk("communication/stats", async (_, { rejectWithValue }) => {
  try { return (await axios.get(`${baseUrl}/communicate/stats`, authConfig())).data.data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load stats"); }
});
export const processScheduledMessages = createAsyncThunk("communication/processScheduled", async (_, { rejectWithValue }) => {
  try { return (await axios.post(`${baseUrl}/communicate/process-scheduled`, {}, authConfig())).data.data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to process scheduled messages"); }
});
export const updateCommunicationStatus = createAsyncThunk("communication/updateStatus", async ({ resource, id, status }, { rejectWithValue }) => {
  try { return (await axios.patch(`${baseUrl}/communicate/${resource}/${id}/status`, { status }, authConfig())).data.data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to update status"); }
});
export const sendCommunication = createAsyncThunk("communication/send", async (payload, { rejectWithValue }) => {
  try { return (await axios.post(`${baseUrl}/communicate/messages`, payload, authConfig())).data.data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to send message"); }
});

const slice = createSlice({
  name: "communication",
  initialState: {
    resource: "",
    records: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    loading: false,
    saving: false,
    error: null,
    success: null,
    stats: null,
  },
  reducers: { clearCommunicationNotice: (state) => { state.error = null; state.success = null; } },
  extraReducers: (builder) => {
    builder.addCase(fetchCommunication.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCommunication.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchCommunication.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(createCommunication.pending, (state) => { state.saving = true; state.error = null; })
      .addCase(createCommunication.fulfilled, (state, action) => { state.saving = false; state.records = [action.payload, ...state.records]; state.success = "Saved successfully"; })
      .addCase(createCommunication.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
      .addCase(updateCommunication.fulfilled, (state, action) => { state.saving = false; const i = state.records.findIndex((r) => r._id === action.payload?._id); if (i !== -1) state.records[i] = action.payload; state.success = "Updated successfully"; })
      .addCase(updateCommunication.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
      .addCase(deleteCommunication.fulfilled, (state, action) => { state.records = state.records.filter((record) => record._id !== action.payload); state.success = "Removed successfully"; })
      .addCase(deleteCommunication.rejected, (state, action) => { state.error = action.payload; })
      .addCase(sendCommunication.pending, (state) => { state.saving = true; state.error = null; })
      .addCase(sendCommunication.fulfilled, (state, action) => { state.saving = false; state.records = [action.payload, ...state.records]; state.success = "Message queued successfully"; })
      .addCase(sendCommunication.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
      .addCase(fetchCommunicationStats.fulfilled, (state, action) => { state.stats = action.payload; })
      .addCase(processScheduledMessages.fulfilled, (state, action) => { state.success = action.payload?.message || "Scheduled messages processed"; })
      .addCase(updateCommunicationStatus.fulfilled, (state, action) => { const i = state.records.findIndex((r) => r._id === action.payload?._id); if (i !== -1) state.records[i] = action.payload; });
  },
});

export const { clearCommunicationNotice } = slice.actions;
export default slice.reducer;