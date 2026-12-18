import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchDiseGenderReport = createAsyncThunk(
  "diseGenderReport/fetchReport",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/dise-gender`, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load dise gender report"
      );
    }
  }
);

const initialState = {
  items: [],
  totals: { boys: 0, girls: 0, other: 0 },
  schoolInfo: {},
  loading: false,
  error: null,
};

const diseGenderReportSlice = createSlice({
  name: "diseGenderReport",
  initialState,
  reducers: {
    clearDiseGenderReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDiseGenderReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDiseGenderReport.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload?.data) ? action.payload.data : [];
        state.totals = action.payload?.totals || initialState.totals;
        state.schoolInfo = action.payload?.schoolInfo || {};
      })
      .addCase(fetchDiseGenderReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load dise gender report";
      });
  },
});

export const { clearDiseGenderReportError } = diseGenderReportSlice.actions;
export default diseGenderReportSlice.reducer;
