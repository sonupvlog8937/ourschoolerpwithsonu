import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchDatewiseFeeCollectedOptions = createAsyncThunk(
  "datewiseFeeCollectedReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/datewise-fee-collected/options`, {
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

export const searchDatewiseFeeCollectedReport = createAsyncThunk(
  "datewiseFeeCollectedReport/search",
  async (
    {
      startDate = "",
      endDate = "",
      classId = [],
      section = [],
      feeType = [],
      term = [],
      studentStatus = "",
      createdBy = "",
      session = "",
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const toParam = (v) => (Array.isArray(v) ? v.join(",") : v || "");
      const response = await axios.get(`${baseUrl}/reports/datewise-fee-collected`, {
        params: {
          startDate,
          endDate,
          classId: toParam(classId),
          section: toParam(section),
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
        error.response?.data?.message || "Unable to search datewise fee collected report"
      );
    }
  }
);

const datewiseFeeCollectedReportSlice = createSlice({
  name: "datewiseFeeCollectedReport",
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
    feeTypeColumns: [],
    records: [],
    hasSearched: false,
    loading: false,
    error: null,
  },
  reducers: {
    clearDatewiseFeeCollectedReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDatewiseFeeCollectedOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchDatewiseFeeCollectedReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchDatewiseFeeCollectedReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        const data = action.payload || {};
        state.feeTypeColumns = data.feeTypeColumns || [];
        state.records = data.records || [];
      })
      .addCase(searchDatewiseFeeCollectedReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearDatewiseFeeCollectedReportError } =
  datewiseFeeCollectedReportSlice.actions;
export default datewiseFeeCollectedReportSlice.reducer;
