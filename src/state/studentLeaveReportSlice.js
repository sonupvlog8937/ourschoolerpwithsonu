import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchStudentLeaveReportOptions = createAsyncThunk(
  "studentLeaveReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/student-leave/options`, {
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load filter options"
      );
    }
  }
);

export const fetchStudentLeaveReport = createAsyncThunk(
  "studentLeaveReport/fetch",
  async (
    { classId = "", section = "", status = "", startDate = "", endDate = "", page = 1, limit = 10 } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/student-leave`, {
        params: { classId, section, status, startDate, endDate, page, limit },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load student leave report"
      );
    }
  }
);

export const exportStudentLeaveReportCsv = createAsyncThunk(
  "studentLeaveReport/export",
  async ({ classId = "", section = "", status = "", startDate = "", endDate = "" } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/student-leave/export`, {
        params: { classId, section, status, startDate, endDate },
        headers: authHeaders(),
        responseType: "blob",
      });

      const disposition = response.headers?.["content-disposition"] || "";
      const match = disposition.match(/filename="?([^";]+)"?/i);
      const fileName = match?.[1] || "student-leave-report.csv";

      const blob = new Blob([response.data], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      return true;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to export student leave report"
      );
    }
  }
);

const studentLeaveReportSlice = createSlice({
  name: "studentLeaveReport",
  initialState: {
    options: {
      classes: [],
      sections: [],
      statuses: [],
    },
    summary: {
      totalLeaves: 0,
      approved: 0,
      rejected: 0,
      pending: 0,
      approvedDays: 0,
      students: 0,
    },
    records: [],
    byClass: [],
    byLeaveType: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    loading: false,
    exporting: false,
    error: null,
  },
  reducers: {
    clearStudentLeaveReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentLeaveReportOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(fetchStudentLeaveReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStudentLeaveReport.fulfilled, (state, action) => {
        state.loading = false;
        const data = action.payload || {};
        state.summary = data.summary || {
          totalLeaves: 0,
          approved: 0,
          rejected: 0,
          pending: 0,
          approvedDays: 0,
          students: 0,
        };
        state.records = data.records || [];
        state.byClass = data.byClass || [];
        state.byLeaveType = data.byLeaveType || [];
        state.pagination = data.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 };
      })
      .addCase(fetchStudentLeaveReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(exportStudentLeaveReportCsv.pending, (state) => {
        state.exporting = true;
        state.error = null;
      })
      .addCase(exportStudentLeaveReportCsv.fulfilled, (state) => {
        state.exporting = false;
      })
      .addCase(exportStudentLeaveReportCsv.rejected, (state, action) => {
        state.exporting = false;
        state.error = action.payload;
      });
  },
});

export const { clearStudentLeaveReportError } = studentLeaveReportSlice.actions;
export default studentLeaveReportSlice.reducer;
