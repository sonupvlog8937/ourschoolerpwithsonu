import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchFeeBalanceOptions = createAsyncThunk(
  "feeBalanceReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/fee-balance/options`, {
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

export const searchFeeBalanceReport = createAsyncThunk(
  "feeBalanceReport/search",
  async (
    {
      classId = [],
      section = [],
      balanceMin = "",
      balanceMax = "",
      feeType = [],
      term = [],
      studentStatus = "",
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const toParam = (v) => (Array.isArray(v) ? v.join(",") : v || "");
      const response = await axios.get(`${baseUrl}/reports/fee-balance`, {
        params: {
          classId: toParam(classId),
          section: toParam(section),
          balanceMin,
          balanceMax,
          feeType: toParam(feeType),
          term: toParam(term),
          studentStatus,
        },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to search fee balance report"
      );
    }
  }
);

const feeBalanceReportSlice = createSlice({
  name: "feeBalanceReport",
  initialState: {
    options: {
      schoolInfo: {},
      classes: [],
      sections: [],
      feeTypes: [],
      terms: [],
      studentStatuses: [],
    },
    summary: {
      totalFee: 0,
      adjustmentFee: 0,
      totalPaid: 0,
      totalBalance: 0,
    },
    feeHeadColumns: [],
    records: [],
    hasSearched: false,
    loading: false,
    error: null,
  },
  reducers: {
    clearFeeBalanceReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeBalanceOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchFeeBalanceReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchFeeBalanceReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        const data = action.payload || {};
        state.summary = data.summary || {
          totalFee: 0,
          adjustmentFee: 0,
          totalPaid: 0,
          totalBalance: 0,
        };
        state.feeHeadColumns = data.feeHeadColumns || [];
        state.records = data.records || [];
      })
      .addCase(searchFeeBalanceReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearFeeBalanceReportError } = feeBalanceReportSlice.actions;
export default feeBalanceReportSlice.reducer;
