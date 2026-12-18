import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchSellSummaryOptions = createAsyncThunk(
  "sellSummaryReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/sell-summary/options`, {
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

export const searchSellSummaryReport = createAsyncThunk(
  "sellSummaryReport/search",
  async (
    {
      startDate = "",
      endDate = "",
      classId = [],
      section = [],
      balanceMin = "",
      paymentMethod = "",
      createdBy = "",
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const toParam = (v) => (Array.isArray(v) ? v.join(",") : v || "");
      const response = await axios.get(`${baseUrl}/reports/sell-summary`, {
        params: {
          startDate,
          endDate,
          classId: toParam(classId),
          section: toParam(section),
          balanceMin,
          paymentMethod,
          createdBy,
        },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to search sell summary report"
      );
    }
  }
);

const sellSummaryReportSlice = createSlice({
  name: "sellSummaryReport",
  initialState: {
    options: {
      schoolInfo: {},
      classes: [],
      sections: [],
      paymentMethods: [],
      createdByList: [],
    },
    summary: {
      totalSell: 0,
      paymentReceived: 0,
      totalBalance: 0,
    },
    records: [],
    hasSearched: false,
    loading: false,
    error: null,
  },
  reducers: {
    clearSellSummaryReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSellSummaryOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchSellSummaryReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchSellSummaryReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        const data = action.payload || {};
        state.summary = data.summary || {
          totalSell: 0,
          paymentReceived: 0,
          totalBalance: 0,
        };
        state.records = data.records || [];
      })
      .addCase(searchSellSummaryReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSellSummaryReportError } = sellSummaryReportSlice.actions;
export default sellSummaryReportSlice.reducer;
