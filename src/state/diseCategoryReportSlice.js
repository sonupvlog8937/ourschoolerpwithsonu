import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchDiseCategoryReport = createAsyncThunk(
  "diseCategoryReport/fetchReport",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/dise-category`, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load dise category report"
      );
    }
  }
);

const initialState = {
  categories: [],
  items: [],
  totals: {},
  schoolInfo: {},
  loading: false,
  error: null,
};

const diseCategoryReportSlice = createSlice({
  name: "diseCategoryReport",
  initialState,
  reducers: {
    clearDiseCategoryReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDiseCategoryReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDiseCategoryReport.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = Array.isArray(action.payload?.categories)
          ? action.payload.categories
          : [];
        state.items = Array.isArray(action.payload?.data) ? action.payload.data : [];
        state.totals = action.payload?.totals || {};
        state.schoolInfo = action.payload?.schoolInfo || {};
      })
      .addCase(fetchDiseCategoryReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load dise category report";
      });
  },
});

export const { clearDiseCategoryReportError } = diseCategoryReportSlice.actions;
export default diseCategoryReportSlice.reducer;
