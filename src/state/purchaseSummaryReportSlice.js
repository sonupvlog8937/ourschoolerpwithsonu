import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchPurchaseSummaryOptions = createAsyncThunk(
  "purchaseSummaryReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/purchase-summary/options`, {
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

export const searchPurchaseSummaryReport = createAsyncThunk(
  "purchaseSummaryReport/search",
  async ({ startDate = "", endDate = "", supplier = "", balanceMin = "" } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/purchase-summary`, {
        params: { startDate, endDate, supplier, balanceMin },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to search purchase summary report"
      );
    }
  }
);

const purchaseSummaryReportSlice = createSlice({
  name: "purchaseSummaryReport",
  initialState: {
    options: {
      schoolInfo: {},
      suppliers: [],
    },
    summary: {
      totalPurchase: 0,
      paymentPaid: 0,
      totalBalance: 0,
    },
    records: [],
    hasSearched: false,
    loading: false,
    error: null,
  },
  reducers: {
    clearPurchaseSummaryReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPurchaseSummaryOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchPurchaseSummaryReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchPurchaseSummaryReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        const data = action.payload || {};
        state.summary = data.summary || {
          totalPurchase: 0,
          paymentPaid: 0,
          totalBalance: 0,
        };
        state.records = data.records || [];
      })
      .addCase(searchPurchaseSummaryReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearPurchaseSummaryReportError } =
  purchaseSummaryReportSlice.actions;
export default purchaseSummaryReportSlice.reducer;
