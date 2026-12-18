import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchFeeAdjustmentOptions = createAsyncThunk(
  "feeAdjustmentReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/fee-adjustment/options`, {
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

export const searchFeeAdjustmentReport = createAsyncThunk(
  "feeAdjustmentReport/search",
  async (
    {
      startDate = "",
      endDate = "",
      classId = [],
      section = [],
      adjustmentMin = "",
      adjustmentMax = "",
      feeType = [],
      term = [],
      studentStatus = "",
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const toParam = (v) => (Array.isArray(v) ? v.join(",") : v || "");
      const response = await axios.get(`${baseUrl}/reports/fee-adjustment`, {
        params: {
          startDate,
          endDate,
          classId: toParam(classId),
          section: toParam(section),
          adjustmentMin,
          adjustmentMax,
          feeType: toParam(feeType),
          term: toParam(term),
          studentStatus,
        },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to search fee adjustment report"
      );
    }
  }
);

const feeAdjustmentReportSlice = createSlice({
  name: "feeAdjustmentReport",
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
    hasSearched: false,
    loading: false,
    error: null,
  },
  reducers: {
    clearFeeAdjustmentReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeAdjustmentOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchFeeAdjustmentReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchFeeAdjustmentReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        state.records = action.payload?.records || [];
      })
      .addCase(searchFeeAdjustmentReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearFeeAdjustmentReportError } =
  feeAdjustmentReportSlice.actions;
export default feeAdjustmentReportSlice.reducer;
