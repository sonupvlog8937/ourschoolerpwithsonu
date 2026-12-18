import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchStudentLeaveConsumptionOptions = createAsyncThunk(
  "studentLeaveConsumption/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/student-leave-consumption/options`, {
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

export const fetchStudentLeaveConsumption = createAsyncThunk(
  "studentLeaveConsumption/fetch",
  async (
    { classId = "", section = "", search = "", sortBy = "", sortDir = "asc", page = 1, limit = 25 } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/student-leave-consumption`, {
        params: { classId, section, search, sortBy, sortDir, page, limit },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load student leave consumption report"
      );
    }
  }
);

export const exportStudentLeaveConsumptionCsv = createAsyncThunk(
  "studentLeaveConsumption/export",
  async ({ classId = "", section = "", search = "", sortBy = "", sortDir = "asc" } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/student-leave-consumption/export`, {
        params: { classId, section, search, sortBy, sortDir },
        headers: authHeaders(),
        responseType: "blob",
      });

      const disposition = response.headers?.["content-disposition"] || "";
      const match = disposition.match(/filename="?([^";]+)"?/i);
      const fileName = match?.[1] || "student-leave-consumption.csv";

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
        error.response?.data?.message || "Unable to export student leave consumption CSV"
      );
    }
  }
);

const studentLeaveConsumptionSlice = createSlice({
  name: "studentLeaveConsumption",
  initialState: {
    options: {
      classes: [],
      sections: [],
    },
    summary: {
      students: 0,
      leaveConsumed: 0,
      leaveRemaining: 0,
      allowancePerStudent: 0,
    },
    records: [],
    pagination: { page: 1, limit: 25, total: 0, totalPages: 1 },
    hasSearched: false,
    loading: false,
    exporting: false,
    error: null,
  },
  reducers: {
    clearStudentLeaveConsumptionError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentLeaveConsumptionOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(fetchStudentLeaveConsumption.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStudentLeaveConsumption.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        const data = action.payload || {};
        state.summary = data.summary || {
          students: 0,
          leaveConsumed: 0,
          leaveRemaining: 0,
          allowancePerStudent: 0,
        };
        state.records = data.records || [];
        state.pagination = data.pagination || { page: 1, limit: 25, total: 0, totalPages: 1 };
      })
      .addCase(fetchStudentLeaveConsumption.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(exportStudentLeaveConsumptionCsv.pending, (state) => {
        state.exporting = true;
        state.error = null;
      })
      .addCase(exportStudentLeaveConsumptionCsv.fulfilled, (state) => {
        state.exporting = false;
      })
      .addCase(exportStudentLeaveConsumptionCsv.rejected, (state, action) => {
        state.exporting = false;
        state.error = action.payload;
      });
  },
});

export const { clearStudentLeaveConsumptionError } = studentLeaveConsumptionSlice.actions;
export default studentLeaveConsumptionSlice.reducer;
