import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchDeletedFeeReceiptOptions = createAsyncThunk(
  "deletedFeeReceiptReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/reports/deleted-fee-receipt/options`,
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

export const searchDeletedFeeReceiptReport = createAsyncThunk(
  "deletedFeeReceiptReport/search",
  async ({ startDate = "", endDate = "", createdBy = "" } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/deleted-fee-receipt`, {
        params: { startDate, endDate, createdBy },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to search deleted fee receipt report"
      );
    }
  }
);

const deletedFeeReceiptReportSlice = createSlice({
  name: "deletedFeeReceiptReport",
  initialState: {
    options: {
      schoolInfo: {},
      createdByList: [],
    },
    records: [],
    hasSearched: false,
    loading: false,
    error: null,
  },
  reducers: {
    clearDeletedFeeReceiptReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDeletedFeeReceiptOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchDeletedFeeReceiptReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchDeletedFeeReceiptReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        state.records = action.payload?.records || [];
      })
      .addCase(searchDeletedFeeReceiptReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearDeletedFeeReceiptReportError } =
  deletedFeeReceiptReportSlice.actions;
export default deletedFeeReceiptReportSlice.reducer;
