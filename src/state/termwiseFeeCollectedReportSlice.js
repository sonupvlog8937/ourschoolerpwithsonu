import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchTermwiseFeeCollectedOptions = createAsyncThunk(
  "termwiseFeeCollectedReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/termwise-fee-collected/options`, {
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

export const searchTermwiseFeeCollectedReport = createAsyncThunk(
  "termwiseFeeCollectedReport/search",
  async (
    {
      classId = [],
      section = [],
      balanceMin = "",
      balanceMax = "",
      feeType = [],
      term = [],
      studentStatus = "",
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const toParam = (v) => (Array.isArray(v) ? v.join(",") : v || "");
      const response = await axios.get(`${baseUrl}/reports/termwise-fee-collected`, {
        params: {
          classId: toParam(classId),
          section: toParam(section),
          balanceMin,
          balanceMax,
          feeType: toParam(feeType),
          term: toParam(term),
          studentStatus,
        },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to search termwise fee collected report"
      );
    }
  }
);

const termwiseFeeCollectedReportSlice = createSlice({
  name: "termwiseFeeCollectedReport",
  initialState: {
    options: {
      schoolInfo: {},
      classes: [],
      sections: [],
      feeTypes: [],
      terms: [],
      studentStatuses: [],
    },
    termColumns: [],
    records: [],
    hasSearched: false,
    loading: false,
    error: null,
  },
  reducers: {
    clearTermwiseFeeCollectedReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTermwiseFeeCollectedOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchTermwiseFeeCollectedReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchTermwiseFeeCollectedReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        const data = action.payload || {};
        state.termColumns = data.termColumns || [];
        state.records = data.records || [];
      })
      .addCase(searchTermwiseFeeCollectedReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearTermwiseFeeCollectedReportError } =
  termwiseFeeCollectedReportSlice.actions;
export default termwiseFeeCollectedReportSlice.reducer;
