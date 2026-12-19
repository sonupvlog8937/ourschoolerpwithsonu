import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = () => { const token = localStorage.getItem("token"); return { headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } }; };

export const fetchStudentProfile = createAsyncThunk("studentProfile/fetch", async ({ resource, query }, { rejectWithValue }) => {
  try {
    const res = (await axios.get(`${baseUrl}/student-profile/${resource}`, { ...config(), params: query || {} })).data;
    return { resource, records: res.data || [], meta: res.meta || {} };
  }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load records"); }
});
export const fetchProfileStudents = createAsyncThunk("studentProfile/fetchStudents", async (query, { rejectWithValue }) => {
  try {
    const res = (await axios.get(`${baseUrl}/student-profile/students`, { ...config(), params: query || {} })).data;
    return { data: res.data || [], meta: res.meta || {}, pagination: res.pagination || null };
  }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load students"); }
});
export const fetchStudentCV = createAsyncThunk("studentProfile/fetchCV", async (studentId, { rejectWithValue }) => {
  try { return (await axios.get(`${baseUrl}/student-profile/student/${studentId}/cv`, config())).data.data || null; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load student CV"); }
});
export const fetchProfileStats = createAsyncThunk("studentProfile/fetchStats", async (resource, { rejectWithValue }) => {
  try { return { resource, stats: (await axios.get(`${baseUrl}/student-profile/stats`, { ...config(), params: { resource } })).data.data || { total: 0, byStatus: {} } }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load stats"); }
});
export const fetchStudentProfileDashboard = createAsyncThunk("studentProfile/dashboard", async (_, { rejectWithValue }) => {
  try { return (await axios.get(`${baseUrl}/student-profile/dashboard`, config())).data.data || {}; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load dashboard"); }
});
export const createStudentProfile = createAsyncThunk("studentProfile/create", async ({ resource, data }, { rejectWithValue }) => {
  try { return { resource, record: (await axios.post(`${baseUrl}/student-profile/${resource}`, data, config())).data.data }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to save record"); }
});
export const updateStudentProfile = createAsyncThunk("studentProfile/update", async ({ resource, id, data }, { rejectWithValue }) => {
  try { return { resource, record: (await axios.put(`${baseUrl}/student-profile/${resource}/${id}`, data, config())).data.data }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to update record"); }
});
export const reviewStudentProfile = createAsyncThunk("studentProfile/review", async ({ resource, id, action, remark }, { rejectWithValue }) => {
  try { return { resource, record: (await axios.post(`${baseUrl}/student-profile/${resource}/${id}/review`, { action, remark }, config())).data.data }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to review entry"); }
});
export const fetchMyProfileEntries = createAsyncThunk("studentProfile/myEntries", async (resource, { rejectWithValue }) => {
  try { return { resource: resource || "entry", records: (await axios.get(`${baseUrl}/student-profile/my-entries`, { ...config(), params: { resource } })).data.data || [] }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load your entries"); }
});
export const deleteStudentProfile = createAsyncThunk("studentProfile/delete", async ({ resource, id }, { rejectWithValue }) => {
  try { await axios.delete(`${baseUrl}/student-profile/${resource}/${id}`, config()); return { resource, id }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to remove record"); }
});

const slice = createSlice({
  name: "studentProfile",
  initialState: { byResource: {}, metaByResource: {}, students: [], studentsMeta: {}, studentsPagination: { page: 1, limit: 20, total: 0, totalPages: 1 }, cvData: null, stats: {}, dashboard: null, loading: {}, saving: false, error: null, success: null },
  reducers: { clearStudentProfileNotice: (state) => { state.error = null; state.success = null; } },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentProfile.pending, (state, action) => { state.loading[action.meta.arg?.resource || ""] = true; state.error = null; })
      .addCase(fetchStudentProfile.fulfilled, (state, action) => {
        state.loading[action.payload.resource] = false;
        state.byResource[action.payload.resource] = action.payload.records;
        state.metaByResource[action.payload.resource] = action.payload.meta || {};
      })
      .addCase(fetchStudentProfile.rejected, (state, action) => { state.loading[action.meta.arg?.resource || ""] = false; state.error = action.payload; })
      .addCase(fetchProfileStudents.fulfilled, (state, action) => {
        state.students = action.payload?.data || [];
        state.studentsMeta = action.payload?.meta || {};
        if (action.payload?.pagination) state.studentsPagination = action.payload.pagination;
      })
      .addCase(fetchProfileStudents.rejected, (state, action) => { state.error = action.payload; })
      .addCase(fetchStudentCV.pending, (state) => { state.loading.cv = true; state.error = null; })
      .addCase(fetchStudentCV.fulfilled, (state, action) => { state.loading.cv = false; state.cvData = action.payload; })
      .addCase(fetchStudentCV.rejected, (state, action) => { state.loading.cv = false; state.error = action.payload; })
      .addCase(fetchProfileStats.fulfilled, (state, action) => { state.stats[action.payload.resource] = action.payload.stats; })
      .addCase(createStudentProfile.pending, (state) => { state.saving = true; })
      .addCase(createStudentProfile.fulfilled, (state, action) => { state.saving = false; const list = state.byResource[action.payload.resource] || []; state.byResource[action.payload.resource] = [action.payload.record, ...list]; state.success = "Saved successfully"; })
      .addCase(createStudentProfile.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
      .addCase(updateStudentProfile.fulfilled, (state, action) => { const list = state.byResource[action.payload.resource] || []; state.byResource[action.payload.resource] = list.map((record) => record._id === action.payload.record._id ? action.payload.record : record); state.success = "Updated successfully"; })
      .addCase(updateStudentProfile.rejected, (state, action) => { state.error = action.payload; })
      .addCase(reviewStudentProfile.fulfilled, (state, action) => { const list = state.byResource[action.payload.resource] || []; state.byResource[action.payload.resource] = list.map((record) => record._id === action.payload.record._id ? action.payload.record : record); state.success = "Review saved"; })
      .addCase(reviewStudentProfile.rejected, (state, action) => { state.error = action.payload; })
      .addCase(fetchMyProfileEntries.fulfilled, (state, action) => { state.byResource[`${action.payload.resource}:mine`] = action.payload.records; })
      .addCase(deleteStudentProfile.fulfilled, (state, action) => { const list = state.byResource[action.payload.resource] || []; state.byResource[action.payload.resource] = list.filter((record) => record._id !== action.payload.id); state.success = "Removed successfully"; })
      .addCase(deleteStudentProfile.rejected, (state, action) => { state.error = action.payload; })
      .addCase(fetchStudentProfileDashboard.pending, (state) => { state.loading.dashboard = true; state.error = null; })
      .addCase(fetchStudentProfileDashboard.fulfilled, (state, action) => { state.loading.dashboard = false; state.dashboard = action.payload; })
      .addCase(fetchStudentProfileDashboard.rejected, (state, action) => { state.loading.dashboard = false; state.error = action.payload; });
  },
});
export const { clearStudentProfileNotice } = slice.actions;
export default slice.reducer;
