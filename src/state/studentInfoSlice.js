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
    const clean = Object.fromEntries(Object.entries(params || {}).filter(([, v]) => v !== "" && v != null));
    return (await axios.get(`${baseUrl}/student-info/attendance-message`, { ...config(), params: clean })).data.data;
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to generate attendance message"); }
});

export const sendAttendanceMessage = createAsyncThunk("studentInfo/sendAttendanceMessage", async (payload, { rejectWithValue }) => {
  try {
    return (await axios.post(`${baseUrl}/student-info/attendance-message/send`, payload, config())).data;
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to send attendance message"); }
});

export const applyStudentLeave = createAsyncThunk("studentInfo/applyStudentLeave", async (payload, { rejectWithValue }) => {
  try {
    return (await axios.post(`${baseUrl}/student-info/student-leave/apply`, payload, config())).data;
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to submit student leave"); }
});

export const fetchStudentLeaveRecords = createAsyncThunk("studentInfo/fetchStudentLeaveRecords", async (params, { rejectWithValue }) => {
  try {
    const clean = Object.fromEntries(Object.entries(params || {}).filter(([, v]) => v !== "" && v != null));
    return (await axios.get(`${baseUrl}/student-info/student-leave/records`, { ...config(), params: clean })).data.data;
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load student leave records"); }
});

export const updateStudentLeaveStatus = createAsyncThunk("studentInfo/updateStudentLeaveStatus", async ({ id, status, remarks }, { rejectWithValue }) => {
  try {
    return (await axios.put(`${baseUrl}/student-info/student-leave/${id}/status`, { status, remarks }, config())).data;
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to update leave status"); }
});

export const fetchLeaveQuotas = createAsyncThunk("studentInfo/fetchLeaveQuotas", async (_, { rejectWithValue }) => {
  try {
    return (await axios.get(`${baseUrl}/student-info/student-leave/quotas`, config())).data.data;
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load student leave quotas"); }
});

export const saveLeaveQuota = createAsyncThunk("studentInfo/saveLeaveQuota", async (payload, { rejectWithValue }) => {
  try {
    return (await axios.post(`${baseUrl}/student-info/student-leave/quotas`, payload, config())).data;
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to save student leave quota"); }
});

export const deleteLeaveQuota = createAsyncThunk("studentInfo/deleteLeaveQuota", async (id, { rejectWithValue }) => {
  try {
    return (await axios.delete(`${baseUrl}/student-info/student-leave/quotas/${id}`, config())).data;
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to delete student leave quota"); }
});

export const fetchStudentRemarks = createAsyncThunk("studentInfo/fetchStudentRemarks", async (params, { rejectWithValue }) => {
  try {
    const clean = Object.fromEntries(Object.entries(params || {}).filter(([, v]) => v !== "" && v != null));
    return (await axios.get(`${baseUrl}/student-info/student-remarks`, { ...config(), params: clean })).data.data;
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load student remarks"); }
});

export const saveStudentRemark = createAsyncThunk("studentInfo/saveStudentRemark", async (payload, { rejectWithValue }) => {
  try {
    return (await axios.post(`${baseUrl}/student-info/student-remarks`, payload, config())).data;
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to save student remark"); }
});

export const deleteStudentRemark = createAsyncThunk("studentInfo/deleteStudentRemark", async (id, { rejectWithValue }) => {
  try {
    return (await axios.delete(`${baseUrl}/student-info/student-remarks/${id}`, config())).data;
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to delete student remark"); }
});

export const fetchStudentPerformance = createAsyncThunk("studentInfo/fetchStudentPerformance", async (studentId, { rejectWithValue }) => {
  try {
    const params = studentId ? { studentId } : {};
    return (await axios.get(`${baseUrl}/student-info/student-performance`, { ...config(), params })).data.data;
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load student performance"); }
});

export const saveStudentPerformanceMarks = createAsyncThunk("studentInfo/saveStudentPerformanceMarks", async (payload, { rejectWithValue }) => {
  try {
    return (await axios.post(`${baseUrl}/student-info/student-performance`, payload, config())).data;
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to save performance marks"); }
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
    .addCase(fetchAttendanceMessage.pending, (state) => { state.loading = true; state.error = null; })
    .addCase(fetchAttendanceMessage.fulfilled, (state, action) => { state.loading = false; state.extra.attendanceMessage = action.payload; })
    .addCase(fetchAttendanceMessage.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
    .addCase(sendAttendanceMessage.pending, (state) => { state.saving = true; state.error = null; state.success = null; })
    .addCase(sendAttendanceMessage.fulfilled, (state, action) => { state.saving = false; state.success = action.payload?.message || "Attendance message sent"; })
    .addCase(sendAttendanceMessage.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
    .addCase(applyStudentLeave.pending, (state) => { state.saving = true; state.error = null; state.success = null; })
    .addCase(applyStudentLeave.fulfilled, (state, action) => { state.saving = false; state.success = action.payload?.message || "Leave applied successfully"; })
    .addCase(applyStudentLeave.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
    .addCase(fetchStudentLeaveRecords.pending, (state) => { state.loading = true; state.error = null; })
    .addCase(fetchStudentLeaveRecords.fulfilled, (state, action) => { state.loading = false; state.extra.studentLeaveRecords = action.payload; })
    .addCase(fetchStudentLeaveRecords.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
    .addCase(updateStudentLeaveStatus.pending, (state) => { state.saving = true; state.error = null; state.success = null; })
    .addCase(updateStudentLeaveStatus.fulfilled, (state, action) => {
      state.saving = false;
      state.success = action.payload?.message || "Leave status updated";
      const updated = action.payload?.data;
      if (updated && state.extra?.studentLeaveRecords?.records) {
        state.extra.studentLeaveRecords.records = state.extra.studentLeaveRecords.records.map((r) =>
          r._id === updated._id ? { ...r, status: updated.status } : r
        );
      }
    })
    .addCase(updateStudentLeaveStatus.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
    .addCase(fetchLeaveQuotas.pending, (state) => { state.loading = true; state.error = null; })
    .addCase(fetchLeaveQuotas.fulfilled, (state, action) => { state.loading = false; state.extra.leaveQuotas = action.payload; })
    .addCase(fetchLeaveQuotas.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
    .addCase(saveLeaveQuota.pending, (state) => { state.saving = true; state.error = null; state.success = null; })
    .addCase(saveLeaveQuota.fulfilled, (state, action) => { state.saving = false; state.success = action.payload?.message || "Leave quota saved"; })
    .addCase(saveLeaveQuota.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
    .addCase(deleteLeaveQuota.pending, (state) => { state.saving = true; state.error = null; state.success = null; })
    .addCase(deleteLeaveQuota.fulfilled, (state, action) => { state.saving = false; state.success = action.payload?.message || "Leave quota deleted"; })
    .addCase(deleteLeaveQuota.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
    .addCase(fetchStudentRemarks.pending, (state) => { state.loading = true; state.error = null; })
    .addCase(fetchStudentRemarks.fulfilled, (state, action) => { state.loading = false; state.extra.studentRemarks = action.payload; })
    .addCase(fetchStudentRemarks.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
    .addCase(saveStudentRemark.pending, (state) => { state.saving = true; state.error = null; state.success = null; })
    .addCase(saveStudentRemark.fulfilled, (state, action) => { state.saving = false; state.success = action.payload?.message || "Remark saved"; })
    .addCase(saveStudentRemark.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
    .addCase(deleteStudentRemark.pending, (state) => { state.saving = true; state.error = null; state.success = null; })
    .addCase(deleteStudentRemark.fulfilled, (state, action) => { state.saving = false; state.success = action.payload?.message || "Remark deleted"; })
    .addCase(deleteStudentRemark.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
    .addCase(fetchStudentPerformance.pending, (state) => { state.loading = true; state.error = null; })
    .addCase(fetchStudentPerformance.fulfilled, (state, action) => { state.loading = false; state.extra.studentPerformance = action.payload; })
    .addCase(fetchStudentPerformance.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
    .addCase(saveStudentPerformanceMarks.pending, (state) => { state.saving = true; state.error = null; state.success = null; })
    .addCase(saveStudentPerformanceMarks.fulfilled, (state, action) => { state.saving = false; state.success = action.payload?.message || "Performance marks saved"; })
    .addCase(saveStudentPerformanceMarks.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
    .addCase(promoteStudents.fulfilled, (state) => { state.success = "Students promoted successfully"; })
    .addCase(promoteStudents.rejected, (state, action) => { state.error = action.payload; })
    .addCase(fetchLeavingCertificate.fulfilled, (state, action) => { state.extra.certificate = action.payload; })
    .addCase(fetchLeavingCertificate.rejected, (state, action) => { state.error = action.payload; })
    .addCase(fetchLeaveQuotaUsage.fulfilled, (state, action) => { state.extra.quotaUsage = action.payload; });
  } });
export const { clearStudentInfoNotice } = slice.actions;
export default slice.reducer;