import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchReceiptWiseFeeOptions = createAsyncThunk(
  "receiptWiseFeeReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/receipt-wise-fee/options`, {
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

export const searchReceiptWiseFeeReport = createAsyncThunk(
  "receiptWiseFeeReport/search",
  async (
    {
      startDate = "",
      endDate = "",
      classId = "",
      section = "",
      createdBy = "",
      paymentMethod = "",
      sessions = [],
      studentStatus = [],
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/receipt-wise-fee`, {
        params: {
          startDate,
          endDate,
          classId,
          section,
          createdBy,
          paymentMethod,
          sessions: Array.isArray(sessions) ? sessions.join(",") : sessions,
          studentStatus: Array.isArray(studentStatus) ? studentStatus.join(",") : studentStatus,
        },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to search receipt-wise fee report"
      );
    }
  }
);

const receiptWiseFeeReportSlice = createSlice({
  name: "receiptWiseFeeReport",
  initialState: {
    options: {
      schoolInfo: {},
      classes: [],
      sections: [],
      sessions: [],
      paymentMethods: [],
      createdByList: [],
      studentStatuses: [],
    },
    summary: {
      totalFee: 0,
      totalPaid: 0,
      totalDiscount: 0,
      totalBalance: 0,
      cashPaid: 0,
      onlinePaid: 0,
    },
    records: [],
    hasSearched: false,
    loading: false,
    error: null,
  },
  reducers: {
    clearReceiptWiseFeeReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReceiptWiseFeeOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchReceiptWiseFeeReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchReceiptWiseFeeReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        const data = action.payload || {};
        state.summary = data.summary || {
          totalFee: 0,
          totalPaid: 0,
          totalDiscount: 0,
          totalBalance: 0,
          cashPaid: 0,
          onlinePaid: 0,
        };
        state.records = data.records || [];
      })
      .addCase(searchReceiptWiseFeeReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearReceiptWiseFeeReportError } = receiptWiseFeeReportSlice.actions;
export default receiptWiseFeeReportSlice.reducer;
