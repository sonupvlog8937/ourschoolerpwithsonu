import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchFeeDiscountOptions = createAsyncThunk(
  "feeDiscountReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/fee-discount/options`, {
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

export const searchFeeDiscountReport = createAsyncThunk(
  "feeDiscountReport/search",
  async (
    {
      startDate = "",
      endDate = "",
      classId = "",
      section = "",
      balanceMin = "",
      balanceMax = "",
      feeType = "",
      term = "",
      studentStatus = "",
      createdBy = "",
      session = "",
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const toParam = (v) => (Array.isArray(v) ? v.join(",") : v || "");
      const response = await axios.get(`${baseUrl}/reports/fee-discount`, {
        params: {
          startDate,
          endDate,
          classId: toParam(classId),
          section: toParam(section),
          balanceMin,
          balanceMax,
          feeType: toParam(feeType),
          term: toParam(term),
          studentStatus,
          createdBy,
          session,
        },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to search fee discount report"
      );
    }
  }
);

const feeDiscountReportSlice = createSlice({
  name: "feeDiscountReport",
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
    },
    feeHeadColumns: [],
    records: [],
    hasSearched: false,
    loading: false,
    error: null,
  },
  reducers: {
    clearFeeDiscountReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeDiscountOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchFeeDiscountReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchFeeDiscountReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        const data = action.payload || {};
        state.feeHeadColumns = data.feeHeadColumns || [];
        state.records = data.records || [];
      })
      .addCase(searchFeeDiscountReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearFeeDiscountReportError } = feeDiscountReportSlice.actions;
export default feeDiscountReportSlice.reducer;
