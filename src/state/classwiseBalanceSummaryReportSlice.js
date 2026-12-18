import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchClasswiseBalanceSummaryOptions = createAsyncThunk(
  "classwiseBalanceSummaryReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/reports/classwise-balance-summary/options`,
        { headers: authHeaders() }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load filter options"
      );
    }
  }
);

export const searchClasswiseBalanceSummaryReport = createAsyncThunk(
  "classwiseBalanceSummaryReport/search",
  async (
    {
      classId = [],
      section = [],
      feeType = [],
      term = [],
      studentStatus = "",
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const toParam = (v) => (Array.isArray(v) ? v.join(",") : v || "");
      const response = await axios.get(`${baseUrl}/reports/classwise-balance-summary`, {
        params: {
          classId: toParam(classId),
          section: toParam(section),
          feeType: toParam(feeType),
          term: toParam(term),
          studentStatus,
        },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load classwise balance summary"
      );
    }
  }
);

const classwiseBalanceSummaryReportSlice = createSlice({
  name: "classwiseBalanceSummaryReport",
  initialState: {
    options: {
      schoolInfo: {},
      classes: [],
      sections: [],
      feeTypes: [],
      terms: [],
      studentStatuses: [],
    },
    records: [],
    totals: {
      fee: 0,
      adjustmentFee: 0,
      totalFee: 0,
      amountPaid: 0,
      balance: 0,
    },
    loading: false,
    error: null,
  },
  reducers: {
    clearClasswiseBalanceSummaryReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchClasswiseBalanceSummaryOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchClasswiseBalanceSummaryReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchClasswiseBalanceSummaryReport.fulfilled, (state, action) => {
        state.loading = false;
        const data = action.payload || {};
        state.records = data.records || [];
        state.totals = data.totals || {
          fee: 0,
          adjustmentFee: 0,
          totalFee: 0,
          amountPaid: 0,
          balance: 0,
        };
      })
      .addCase(searchClasswiseBalanceSummaryReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearClasswiseBalanceSummaryReportError } =
  classwiseBalanceSummaryReportSlice.actions;
export default classwiseBalanceSummaryReportSlice.reducer;
