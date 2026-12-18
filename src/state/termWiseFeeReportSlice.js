import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchTermWiseFeeOptions = createAsyncThunk(
  "termWiseFeeReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/term-wise-fee/options`, {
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

export const searchTermWiseFeeReport = createAsyncThunk(
  "termWiseFeeReport/search",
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
      const response = await axios.get(`${baseUrl}/reports/term-wise-fee`, {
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
        error.response?.data?.message || "Unable to load term wise fee report"
      );
    }
  }
);

const termWiseFeeReportSlice = createSlice({
  name: "termWiseFeeReport",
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
    clearTermWiseFeeReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTermWiseFeeOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchTermWiseFeeReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchTermWiseFeeReport.fulfilled, (state, action) => {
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
      .addCase(searchTermWiseFeeReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearTermWiseFeeReportError } = termWiseFeeReportSlice.actions;
export default termWiseFeeReportSlice.reducer;
