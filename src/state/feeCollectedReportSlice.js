import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchFeeCollectedOptions = createAsyncThunk(
  "feeCollectedReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/fee-collected/options`, {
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

export const searchFeeCollectedReport = createAsyncThunk(
  "feeCollectedReport/search",
  async (
    {
      mode = "fee-collected",
      startDate = "",
      endDate = "",
      classId = "",
      section = "",
      balanceMin = "",
      balanceMax = "",
      feeType = "",
      term = "",
      studentStatus = [],
      createdBy = "",
      sessions = [],
      bankAccount = "",
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const toParam = (v) => (Array.isArray(v) ? v.join(",") : v || "");
      const response = await axios.get(`${baseUrl}/reports/fee-collected`, {
        params: {
          mode,
          startDate,
          endDate,
          classId: toParam(classId),
          section: toParam(section),
          balanceMin,
          balanceMax,
          feeType: toParam(feeType),
          term: toParam(term),
          studentStatus: toParam(studentStatus),
          createdBy,
          sessions: toParam(sessions),
          bankAccount,
        },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to search fee collected report"
      );
    }
  }
);

const feeCollectedReportSlice = createSlice({
  name: "feeCollectedReport",
  initialState: {
    options: {
      schoolInfo: {},
      classes: [],
      sections: [],
      sessions: [],
      feeTypes: [],
      terms: [],
      createdByList: [],
      studentStatuses: [],
      bankAccounts: [],
    },
    summary: {
      totalFee: 0,
      totalPaid: 0,
      totalCollected: 0,
      totalDiscount: 0,
      totalBalance: 0,
      cashPaid: 0,
      onlinePaid: 0,
      totalRecords: 0,
    },
    feeHeadColumns: [],
    records: [],
    hasSearched: false,
    loading: false,
    error: null,
  },
  reducers: {
    clearFeeCollectedReportError: (state) => {
      state.error = null;
    },
    resetFeeCollectedResults: (state) => {
      state.hasSearched = false;
      state.records = [];
      state.feeHeadColumns = [];
      state.summary = {
        totalFee: 0,
        totalPaid: 0,
        totalCollected: 0,
        totalDiscount: 0,
        totalBalance: 0,
        cashPaid: 0,
        onlinePaid: 0,
        totalRecords: 0,
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeCollectedOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchFeeCollectedReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchFeeCollectedReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        const data = action.payload || {};
        state.summary = data.summary || {
          totalFee: 0,
          totalPaid: 0,
          totalCollected: 0,
          totalDiscount: 0,
          totalBalance: 0,
          cashPaid: 0,
          onlinePaid: 0,
          totalRecords: 0,
        };
        state.feeHeadColumns = data.feeHeadColumns || [];
        state.records = data.records || [];
      })
      .addCase(searchFeeCollectedReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearFeeCollectedReportError, resetFeeCollectedResults } =
  feeCollectedReportSlice.actions;
export default feeCollectedReportSlice.reducer;
