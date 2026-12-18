import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchFeeTypeTermwiseBalanceOptions = createAsyncThunk(
  "feeTypeTermwiseBalanceReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/reports/fee-type-termwise-balance/options`,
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

export const searchFeeTypeTermwiseBalanceReport = createAsyncThunk(
  "feeTypeTermwiseBalanceReport/search",
  async (
    {
      classId = [],
      section = [],
      feeType = [],
      term = [],
      studentStatus = "",
      createdBy = "",
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const toParam = (v) => (Array.isArray(v) ? v.join(",") : v || "");
      const response = await axios.get(`${baseUrl}/reports/fee-type-termwise-balance`, {
        params: {
          classId: toParam(classId),
          section: toParam(section),
          feeType: toParam(feeType),
          term: toParam(term),
          studentStatus,
          createdBy,
        },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Unable to search fee type/termwise balance report"
      );
    }
  }
);

const feeTypeTermwiseBalanceReportSlice = createSlice({
  name: "feeTypeTermwiseBalanceReport",
  initialState: {
    options: {
      schoolInfo: {},
      currentSession: "",
      classes: [],
      sections: [],
      feeTypes: [],
      terms: [],
      createdByList: [],
      studentStatuses: [],
    },
    feeTypeColumns: [],
    records: [],
    totals: { termName: "Total", amounts: {}, total: 0 },
    hasSearched: false,
    loading: false,
    error: null,
  },
  reducers: {
    clearFeeTypeTermwiseBalanceReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeTypeTermwiseBalanceOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchFeeTypeTermwiseBalanceReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchFeeTypeTermwiseBalanceReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        const data = action.payload || {};
        state.feeTypeColumns = data.feeTypeColumns || [];
        state.records = data.records || [];
        state.totals = data.totals || { termName: "Total", amounts: {}, total: 0 };
      })
      .addCase(searchFeeTypeTermwiseBalanceReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearFeeTypeTermwiseBalanceReportError } =
  feeTypeTermwiseBalanceReportSlice.actions;
export default feeTypeTermwiseBalanceReportSlice.reducer;
