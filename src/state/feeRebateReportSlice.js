import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchFeeRebateOptions = createAsyncThunk(
  "feeRebateReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/fee-rebate/options`, {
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

export const searchFeeRebateReport = createAsyncThunk(
  "feeRebateReport/search",
  async (
    { classId = "", section = "", studentType = "", gender = "", page = 1, limit = 25 } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/fee-rebate`, {
        params: { classId, section, studentType, gender, page, limit },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load fee rebate report"
      );
    }
  }
);

const feeRebateReportSlice = createSlice({
  name: "feeRebateReport",
  initialState: {
    options: {
      schoolInfo: {},
      classes: [],
      sections: [],
      studentTypes: [],
      genders: [],
    },
    summary: {
      totalStudents: 0,
      totalOriginalFee: 0,
      totalRebate: 0,
      totalFinalFee: 0,
    },
    breakdown: [],
    records: [],
    pagination: { page: 1, limit: 25, total: 0, totalPages: 1 },
    loading: false,
    error: null,
  },
  reducers: {
    clearFeeRebateReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeRebateOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchFeeRebateReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchFeeRebateReport.fulfilled, (state, action) => {
        state.loading = false;
        const data = action.payload || {};
        state.summary = data.summary || {
          totalStudents: 0,
          totalOriginalFee: 0,
          totalRebate: 0,
          totalFinalFee: 0,
        };
        state.breakdown = data.breakdown || [];
        state.records = data.records || [];
        state.pagination = data.pagination || { page: 1, limit: 25, total: 0, totalPages: 1 };
      })
      .addCase(searchFeeRebateReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearFeeRebateReportError } = feeRebateReportSlice.actions;
export default feeRebateReportSlice.reducer;
