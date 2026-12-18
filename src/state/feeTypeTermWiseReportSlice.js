import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchFeeTypeTermWiseOptions = createAsyncThunk(
  "feeTypeTermWiseReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/fee-type-term-wise/options`, {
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

export const searchFeeTypeTermWiseReport = createAsyncThunk(
  "feeTypeTermWiseReport/search",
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
      const response = await axios.get(`${baseUrl}/reports/fee-type-term-wise`, {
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
        error.response?.data?.message || "Unable to search fee type/term wise report"
      );
    }
  }
);

const feeTypeTermWiseReportSlice = createSlice({
  name: "feeTypeTermWiseReport",
  initialState: {
    options: {
      schoolInfo: {},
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
    clearFeeTypeTermWiseReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeTypeTermWiseOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchFeeTypeTermWiseReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchFeeTypeTermWiseReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        const data = action.payload || {};
        state.feeTypeColumns = data.feeTypeColumns || [];
        state.records = data.records || [];
        state.totals = data.totals || { termName: "Total", amounts: {}, total: 0 };
      })
      .addCase(searchFeeTypeTermWiseReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearFeeTypeTermWiseReportError } = feeTypeTermWiseReportSlice.actions;
export default feeTypeTermWiseReportSlice.reducer;
