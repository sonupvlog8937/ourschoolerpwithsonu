import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchMessageReport = createAsyncThunk(
  "messageReport/fetchReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/message`, {
        params,
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load message report"
      );
    }
  }
);

const initialState = {
  items: [],
  schoolInfo: {},
  hasSearched: false,
  loading: false,
  error: null,
};

const messageReportSlice = createSlice({
  name: "messageReport",
  initialState,
  reducers: {
    clearMessageReportError: (state) => {
      state.error = null;
    },
    resetMessageReport: (state) => {
      state.items = [];
      state.hasSearched = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMessageReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMessageReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        state.items = Array.isArray(action.payload?.data) ? action.payload.data : [];
        state.schoolInfo = action.payload?.schoolInfo || {};
      })
      .addCase(fetchMessageReport.rejected, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        state.error = action.payload || "Failed to load message report";
      });
  },
});

export const { clearMessageReportError, resetMessageReport } =
  messageReportSlice.actions;
export default messageReportSlice.reducer;
