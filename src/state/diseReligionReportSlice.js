import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchDiseReligionReport = createAsyncThunk(
  "diseReligionReport/fetchReport",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/dise-religion`, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load dise religion report"
      );
    }
  }
);

const initialState = {
  religions: [],
  items: [],
  schoolInfo: {},
  loading: false,
  error: null,
};

const diseReligionReportSlice = createSlice({
  name: "diseReligionReport",
  initialState,
  reducers: {
    clearDiseReligionReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDiseReligionReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDiseReligionReport.fulfilled, (state, action) => {
        state.loading = false;
        state.religions = Array.isArray(action.payload?.religions)
          ? action.payload.religions
          : [];
        state.items = Array.isArray(action.payload?.data) ? action.payload.data : [];
        state.schoolInfo = action.payload?.schoolInfo || {};
      })
      .addCase(fetchDiseReligionReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load dise religion report";
      });
  },
});

export const { clearDiseReligionReportError } = diseReligionReportSlice.actions;
export default diseReligionReportSlice.reducer;
