import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = () => { const token = localStorage.getItem("token"); return { headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } }; };
export const fetchStudentInfo = createAsyncThunk("studentInfo/fetch", async (resource, { rejectWithValue }) => { try { return { resource, records: (await axios.get(`${baseUrl}/student-info/${resource}`, config())).data.data || [] }; } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load student info"); } });
export const createStudentInfo = createAsyncThunk("studentInfo/create", async ({ resource, data }, { rejectWithValue }) => { try { return (await axios.post(`${baseUrl}/student-info/${resource}`, data, config())).data.data; } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to save student info"); } });
export const deleteStudentInfo = createAsyncThunk("studentInfo/delete", async ({ resource, id }, { rejectWithValue }) => { try { await axios.delete(`${baseUrl}/student-info/${resource}/${id}`, config()); return id; } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to remove student info"); } });

export const fetchStudentDropdown = createAsyncThunk("studentInfo/dropdown", async (params = {}, { rejectWithValue }) => {
  try {
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v != null));
    return (await axios.get(`${baseUrl}/student-info/dropdowns/students`, { ...config(), params: clean })).data.data || [];
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load students"); }
});
export const fetchClassDropdown = createAsyncThunk("studentInfo/classes", async (_, { rejectWithValue }) => {
  try { return (await axios.get(`${baseUrl}/student-info/dropdowns/classes`, config())).data.data || []; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load classes"); }
});
export const fetchAttendanceMessage = createAsyncThunk("studentInfo/attendanceMessage", async (params, { rejectWithValue }) => {
  try {
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v != null));
    return (await axios.get(`${baseUrl}/student-info/attendance-message`, { ...config(), params: clean })).data.data;
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to generate attendance message"); }
});
export const promoteStudents = createAsyncThunk("studentInfo/promote", async (promotions, { rejectWithValue }) => {
  try { return (await axios.post(`${baseUrl}/student-info/promote`, { promotions }, config())).data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to promote students"); }
});
export const fetchLeavingCertificate = createAsyncThunk("studentInfo/tc", async (studentId, { rejectWithValue }) => {
  try { return (await axios.get(`${baseUrl}/student-info/leaving-certificate/${studentId}`, config())).data.data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load leaving certificate"); }
});
export const fetchLeaveQuotaUsage = createAsyncThunk("studentInfo/quotaUsage", async (studentId, { rejectWithValue }) => {
  try { return (await axios.get(`${baseUrl}/student-info/leave-quota/usage`, { ...config(), params: { studentId } })).data.data || {}; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load leave usage"); }
});

const slice = createSlice({ name: "studentInfo", initialState: { resource: "", records: [], students: [], classes: [], loading: false, saving: false, error: null, success: null, extra: {} }, reducers: { clearStudentInfoNotice: (state) => { state.error = null; state.success = null; state.extra = {}; } }, extraReducers: (builder) => { builder.addCase(fetchStudentInfo.pending, (state) => { state.loading = true; state.error = null; }).addCase(fetchStudentInfo.fulfilled, (state, action) => { state.loading = false; state.resource = action.payload.resource; state.records = action.payload.records; }).addCase(fetchStudentInfo.rejected, (state, action) => { state.loading = false; state.error = action.payload; }).addCase(createStudentInfo.pending, (state) => { state.saving = true; }).addCase(createStudentInfo.fulfilled, (state, action) => { state.saving = false; state.records.unshift(action.payload); state.success = "Saved successfully"; }).addCase(createStudentInfo.rejected, (state, action) => { state.saving = false; state.error = action.payload; }).addCase(deleteStudentInfo.fulfilled, (state, action) => { state.records = state.records.filter((record) => record._id !== action.payload); state.success = "Removed successfully"; }).addCase(deleteStudentInfo.rejected, (state, action) => { state.error = action.payload; })
    .addCase(fetchStudentDropdown.fulfilled, (state, action) => { state.students = action.payload; })
    .addCase(fetchClassDropdown.fulfilled, (state, action) => { state.classes = action.payload; })
    .addCase(fetchAttendanceMessage.fulfilled, (state, action) => { state.extra.attendanceMessage = action.payload; })
    .addCase(fetchAttendanceMessage.rejected, (state, action) => { state.error = action.payload; })
    .addCase(promoteStudents.fulfilled, (state) => { state.success = "Students promoted successfully"; })
    .addCase(promoteStudents.rejected, (state, action) => { state.error = action.payload; })
    .addCase(fetchLeavingCertificate.fulfilled, (state, action) => { state.extra.certificate = action.payload; })
    .addCase(fetchLeavingCertificate.rejected, (state, action) => { state.error = action.payload; })
    .addCase(fetchLeaveQuotaUsage.fulfilled, (state, action) => { state.extra.quotaUsage = action.payload; });
  } });
export const { clearStudentInfoNotice } = slice.actions;
export default slice.reducer;