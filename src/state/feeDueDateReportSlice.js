import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchFeeDueDateOptions = createAsyncThunk(
  "feeDueDateReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/fee-due-date/options`, {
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

export const searchFeeDueDateReport = createAsyncThunk(
  "feeDueDateReport/search",
  async (
    { dueDate = "", classId = "", section = "", page = 1, limit = 50 } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/fee-due-date`, {
        params: { dueDate, classId, section, page, limit },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load fee due date report"
      );
    }
  }
);

const feeDueDateReportSlice = createSlice({
  name: "feeDueDateReport",
  initialState: {
    options: {
      schoolInfo: {},
      classes: [],
      sections: [],
    },
    studentsCount: 0,
    pageSummary: {
      totalFee: 0,
      paidFee: 0,
      adjustment: 0,
      balance: 0,
    },
    records: [],
    pagination: { page: 1, limit: 50, total: 0, totalPages: 1 },
    loading: false,
    error: null,
  },
  reducers: {
    clearFeeDueDateReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeDueDateOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchFeeDueDateReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchFeeDueDateReport.fulfilled, (state, action) => {
        state.loading = false;
        const data = action.payload || {};
        state.studentsCount = data.studentsCount || 0;
        state.pageSummary = data.pageSummary || {
          totalFee: 0,
          paidFee: 0,
          adjustment: 0,
          balance: 0,
        };
        state.records = data.records || [];
        state.pagination = data.pagination || { page: 1, limit: 50, total: 0, totalPages: 1 };
      })
      .addCase(searchFeeDueDateReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearFeeDueDateReportError } = feeDueDateReportSlice.actions;
export default feeDueDateReportSlice.reducer;
