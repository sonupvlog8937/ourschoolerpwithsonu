import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = () => { const token = localStorage.getItem("token"); return { headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } }; };

export const fetchExam = createAsyncThunk("exam/fetch", async (arg, { rejectWithValue }) => {
  const isObj = arg && typeof arg === "object";
  const resource = isObj ? arg.resource : arg;
  const params = isObj ? arg.params : undefined;
  try {
    const res = await axios.get(`${baseUrl}/exam/${resource}`, { ...config(), params });
    return { resource, records: res.data.data || [], pagination: res.data.pagination || null };
  }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load exam records"); }
});
export const createExam = createAsyncThunk("exam/create", async ({ resource, data }, { rejectWithValue }) => {
  try { return { resource, record: (await axios.post(`${baseUrl}/exam/${resource}`, data, config())).data.data }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to save exam record"); }
});
export const updateExam = createAsyncThunk("exam/update", async ({ resource, id, data }, { rejectWithValue }) => {
  try { return { resource, record: (await axios.put(`${baseUrl}/exam/${resource}/${id}`, data, config())).data.data }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to update exam record"); }
});
export const deleteExam = createAsyncThunk("exam/delete", async ({ resource, id }, { rejectWithValue }) => {
  try { await axios.delete(`${baseUrl}/exam/${resource}/${id}`, config()); return { resource, id }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to remove exam record"); }
});
export const fetchExamSummary = createAsyncThunk("exam/summary", async (_, { rejectWithValue }) => {
  try { return (await axios.get(`${baseUrl}/exam/summary`, config())).data.data || {}; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load exam summary"); }
});
export const fetchExamOptions = createAsyncThunk("exam/options", async (_, { rejectWithValue }) => {
  try { return (await axios.get(`${baseUrl}/exam/options`, config())).data.data || {}; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load exam options"); }
});
export const uploadExamSignature = createAsyncThunk("exam/uploadSignature", async (file, { rejectWithValue }) => {
  try {
    const formData = new FormData();
    formData.append("image", file);
    return (await axios.post(`${baseUrl}/exam/signature-image`, formData, config())).data.data.url;
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to upload signature image"); }
});
export const uploadExamQuestionFile = createAsyncThunk("exam/uploadQuestionFile", async (file, { rejectWithValue }) => {
  try {
    const formData = new FormData();
    formData.append("file", file);
    return (await axios.post(`${baseUrl}/exam/question-file`, formData, config())).data.data;
  } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to upload file"); }
});
export const fetchExamStudents = createAsyncThunk("exam/students", async (params, { rejectWithValue }) => {
  try { return (await axios.get(`${baseUrl}/exam/students`, { ...config(), params })).data.data || []; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load students"); }
});
export const fetchRegisterData = createAsyncThunk("exam/register", async (params, { rejectWithValue }) => {
  try { return (await axios.get(`${baseUrl}/exam/register`, { ...config(), params })).data.data || { rows: [], subjects: [] }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load register data"); }
});
export const autoScheduleExam = createAsyncThunk("exam/autoSchedule", async (data, { rejectWithValue }) => {
  try { return (await axios.post(`${baseUrl}/exam/auto-schedule`, data, config())).data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to auto schedule"); }
});
export const importExamMarks = createAsyncThunk("exam/importMarks", async (data, { rejectWithValue }) => {
  try { return (await axios.post(`${baseUrl}/exam/import-marks`, data, config())).data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to import marks"); }
});
export const purgeExamMarks = createAsyncThunk("exam/purgeMarks", async (data, { rejectWithValue }) => {
  try { return (await axios.post(`${baseUrl}/exam/purge-marks`, data, config())).data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to purge marks"); }
});
export const importExamRemarks = createAsyncThunk("exam/importRemarks", async (data, { rejectWithValue }) => {
  try { return (await axios.post(`${baseUrl}/exam/import-remarks`, data, config())).data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to import remarks"); }
});
export const generateHallTickets = createAsyncThunk("exam/hallTickets", async (data, { rejectWithValue }) => {
  try { return (await axios.post(`${baseUrl}/exam/hall-tickets/generate`, data, config())).data; }
  catch (error) {
    const response = error.response?.data;
    const message = response?.error ? `${response.message || "Unable to generate hall tickets"}: ${response.error}` : response?.message || error.message;
    return rejectWithValue(message || "Unable to generate hall tickets");
  }
});
export const saveCoScholasticMarksBulk = createAsyncThunk("exam/coScholasticMarksBulk", async (data, { rejectWithValue }) => {
  try { return (await axios.post(`${baseUrl}/exam/co-scholastic-marks/bulk`, data, config())).data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to save co-scholastic marks"); }
});
export const saveSubjectRemarksBulk = createAsyncThunk("exam/subjectRemarksBulk", async (data, { rejectWithValue }) => {
  try { return (await axios.post(`${baseUrl}/exam/subject-remarks/bulk`, data, config())).data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to save remarks"); }
});
export const promoteStructureExecute = createAsyncThunk("exam/promoteStructureExecute", async (data, { rejectWithValue }) => {
  try { return (await axios.post(`${baseUrl}/exam/promote-structure/execute`, data, config())).data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to promote exam structure"); }
});
export const fetchReportCardData = createAsyncThunk("exam/reportCardData", async (params, { rejectWithValue }) => {
  try { return (await axios.get(`${baseUrl}/exam/report-card-data`, { ...config(), params })).data.data || {}; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load report card data"); }
});
export const fetchReportCardConfig = createAsyncThunk("exam/reportCardConfig", async (params, { rejectWithValue }) => {
  try { return (await axios.get(`${baseUrl}/exam/report-card-config`, { ...config(), params })).data.data || {}; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load report card settings"); }
});
export const saveReportCardConfig = createAsyncThunk("exam/saveReportCardConfig", async (data, { rejectWithValue }) => {
  try { return (await axios.put(`${baseUrl}/exam/report-card-config`, data, config())).data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to save report card settings"); }
});
export const fetchHallTicketStudents = createAsyncThunk("exam/hallTicketStudents", async (params, { rejectWithValue }) => {
  try { return (await axios.get(`${baseUrl}/exam/hall-ticket/students`, { ...config(), params })).data.data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load hall ticket students"); }
});
export const downloadExamTemplate = async (params) => {
  const res = await axios.get(`${baseUrl}/exam/marks-template`, { ...config(), params, responseType: "blob" });
  const url = window.URL.createObjectURL(new Blob([res.data]));
  const a = document.createElement("a");
  a.href = url; a.download = `${params.kind || "marks"}-template.xlsx`; a.click();
  window.URL.revokeObjectURL(url);
};

const upsert = (list, record) => {
  const index = list.findIndex((item) => item._id === record._id);
  if (index >= 0) { list[index] = record; return [...list]; }
  return [record, ...list];
};

const slice = createSlice({
  name: "exam",
  initialState: { byResource: {}, loading: {}, paginationByResource: {}, saving: false, error: null, success: null, summary: {}, options: null, optionsLoading: false, reportCardConfig: null },
  reducers: { clearExamNotice: (state) => { state.error = null; state.success = null; } },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExam.pending, (state, action) => {
        const resource = typeof action.meta.arg === "object" ? action.meta.arg.resource : action.meta.arg;
        state.loading[resource] = true;
        state.error = null;
      })
      .addCase(fetchExam.fulfilled, (state, action) => {
        state.loading[action.payload.resource] = false;
        state.byResource[action.payload.resource] = action.payload.records;
        if (action.payload.pagination) {
          state.paginationByResource[action.payload.resource] = action.payload.pagination;
        }
      })
      .addCase(fetchExam.rejected, (state, action) => {
        const resource = typeof action.meta.arg === "object" ? action.meta.arg.resource : action.meta.arg;
        state.loading[resource] = false;
        state.error = action.payload;
      })
      .addCase(createExam.pending, (state) => { state.saving = true; })
      .addCase(createExam.fulfilled, (state, action) => { state.saving = false; state.byResource[action.payload.resource] = upsert(state.byResource[action.payload.resource] || [], action.payload.record); state.success = "Saved successfully"; })
      .addCase(createExam.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
      .addCase(updateExam.pending, (state) => { state.saving = true; })
      .addCase(updateExam.fulfilled, (state, action) => { state.saving = false; state.byResource[action.payload.resource] = upsert(state.byResource[action.payload.resource] || [], action.payload.record); state.success = "Updated successfully"; })
      .addCase(updateExam.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
      .addCase(deleteExam.fulfilled, (state, action) => { state.byResource[action.payload.resource] = (state.byResource[action.payload.resource] || []).filter((record) => record._id !== action.payload.id); state.success = "Removed successfully"; })
      .addCase(deleteExam.rejected, (state, action) => { state.error = action.payload; })
      .addCase(fetchExamSummary.fulfilled, (state, action) => { state.summary = action.payload; })
      .addCase(fetchExamOptions.pending, (state) => { state.optionsLoading = true; })
      .addCase(fetchExamOptions.fulfilled, (state, action) => { state.optionsLoading = false; state.options = action.payload; })
      .addCase(fetchExamOptions.rejected, (state) => { state.optionsLoading = false; })
      .addCase(autoScheduleExam.fulfilled, (state, action) => { state.success = action.payload?.message || "Scheduled"; state.byResource.schedule = [action.payload?.data, ...(state.byResource.schedule || [])]; })
      .addCase(autoScheduleExam.rejected, (state, action) => { state.error = action.payload; })
      .addCase(generateHallTickets.fulfilled, (state, action) => { state.success = action.payload?.message || "Hall tickets generated"; })
      .addCase(generateHallTickets.rejected, (state, action) => { state.error = action.payload; })
      .addCase(importExamMarks.pending, (state) => { state.saving = true; state.error = null; state.success = null; })
      .addCase(importExamMarks.fulfilled, (state, action) => { state.saving = false; state.success = action.payload?.message || "Marks imported"; })
      .addCase(importExamMarks.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
      .addCase(purgeExamMarks.pending, (state) => { state.saving = true; })
      .addCase(purgeExamMarks.fulfilled, (state, action) => { state.saving = false; state.success = action.payload?.message || "Marks purged"; })
      .addCase(purgeExamMarks.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
      .addCase(importExamRemarks.fulfilled, (state, action) => { state.success = action.payload?.message || "Remarks imported"; })
      .addCase(importExamRemarks.rejected, (state, action) => { state.error = action.payload; })
      .addCase(saveCoScholasticMarksBulk.fulfilled, (state, action) => { state.success = action.payload?.message || "Co-scholastic marks saved"; })
      .addCase(saveCoScholasticMarksBulk.rejected, (state, action) => { state.error = action.payload; })
      .addCase(promoteStructureExecute.pending, (state) => { state.saving = true; })
      .addCase(promoteStructureExecute.fulfilled, (state, action) => { state.saving = false; state.success = action.payload?.message || "Structure promoted successfully"; })
      .addCase(promoteStructureExecute.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
      .addCase(fetchReportCardData.rejected, (state, action) => { state.error = action.payload; })
      .addCase(fetchReportCardConfig.fulfilled, (state, action) => { state.reportCardConfig = action.payload; })
      .addCase(fetchReportCardConfig.rejected, (state, action) => { state.error = action.payload; })
      .addCase(saveReportCardConfig.fulfilled, (state, action) => { state.success = action.payload?.message || "Settings saved"; })
      .addCase(saveReportCardConfig.rejected, (state, action) => { state.error = action.payload; });
  },
});
export const { clearExamNotice } = slice.actions;
export default slice.reducer;
