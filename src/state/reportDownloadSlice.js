import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchReportDownloadOptions = createAsyncThunk(
  "reportDownload/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/report-downloads/options`, {
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load report options");
    }
  }
);

export const fetchReportDownloads = createAsyncThunk(
  "reportDownload/fetchList",
  async ({ page = 1, limit = 10 } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/report-downloads`, {
        params: { page, limit },
        headers: authHeaders(),
      });
      return {
        records: response.data.data || [],
        pagination: response.data.pagination || { page, limit, total: 0, totalPages: 1 },
        queue: response.data.queue || { processing: 0, waiting: 0 },
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load reports");
    }
  }
);

export const generateReportDownload = createAsyncThunk(
  "reportDownload/generate",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/report-downloads`, payload, {
        headers: authHeaders(),
      });
      return {
        record: response.data.data,
        message: response.data.message || "Report requested successfully",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to generate report");
    }
  }
);

export const downloadReportCsv = createAsyncThunk(
  "reportDownload/downloadCsv",
  async ({ id, fileName }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/report-downloads/${id}/download`, {
        headers: authHeaders(),
        responseType: "blob",
      });

      const disposition = response.headers?.["content-disposition"] || "";
      const match = disposition.match(/filename="?([^";]+)"?/i);
      const resolvedName = match?.[1] || fileName || "report.csv";

      const blob = new Blob([response.data], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", resolvedName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      return id;
    } catch (error) {
      let message = "Unable to download CSV";
      if (error.response?.data instanceof Blob) {
        try {
          const text = await error.response.data.text();
          const parsed = JSON.parse(text);
          if (parsed?.message) message = parsed.message;
        } catch {
          // ignore blob parse error
        }
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      }
      return rejectWithValue(message);
    }
  }
);

const reportDownloadSlice = createSlice({
  name: "reportDownload",
  initialState: {
    options: {
      reports: [
        { value: "complaint-book", label: "Complaint Book" },
        { value: "fee-collected", label: "Fee Collected Report" },
        { value: "fee-receipt-wise", label: "Fee Receipt-wise Report" },
        { value: "student-list", label: "Student List (session-wise)" },
      ],
      sessions: [{ value: "Current", label: "Current" }],
      studentStatuses: ["currentlystudying", "dropout", "graduated"],
      currentSession: "",
    },
    records: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    queue: { processing: 0, waiting: 0 },
    loading: false,
    generating: false,
    downloadingId: null,
    error: null,
    success: null,
  },
  reducers: {
    clearReportDownloadNotice: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReportDownloadOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(fetchReportDownloads.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReportDownloads.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload.records;
        state.pagination = action.payload.pagination;
        state.queue = action.payload.queue;
      })
      .addCase(fetchReportDownloads.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(generateReportDownload.pending, (state) => {
        state.generating = true;
        state.error = null;
        state.success = null;
      })
      .addCase(generateReportDownload.fulfilled, (state, action) => {
        state.generating = false;
        if (action.payload.record) {
          state.records = [action.payload.record, ...state.records].slice(0, state.pagination.limit);
          state.pagination.total += 1;
        }
        state.success = action.payload.message;
      })
      .addCase(generateReportDownload.rejected, (state, action) => {
        state.generating = false;
        state.error = action.payload;
      })
      .addCase(downloadReportCsv.pending, (state, action) => {
        state.downloadingId = action.meta.arg?.id || null;
        state.error = null;
      })
      .addCase(downloadReportCsv.fulfilled, (state) => {
        state.downloadingId = null;
      })
      .addCase(downloadReportCsv.rejected, (state, action) => {
        state.downloadingId = null;
        state.error = action.payload;
      });
  },
});

export const { clearReportDownloadNotice } = reportDownloadSlice.actions;
export default reportDownloadSlice.reducer;
