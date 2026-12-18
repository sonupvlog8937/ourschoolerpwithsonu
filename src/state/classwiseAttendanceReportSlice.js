import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchClasswiseAttendanceReport = createAsyncThunk(
  "classwiseAttendanceReport/fetchReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/classwise-attendance`, {
        params,
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load classwise attendance report"
      );
    }
  }
);

const initialState = {
  date: "",
  items: [],
  totals: { total: 0, present: 0, absent: 0, halfDay: 0, late: 0 },
  schoolInfo: {},
  loading: false,
  error: null,
};

const classwiseAttendanceReportSlice = createSlice({
  name: "classwiseAttendanceReport",
  initialState,
  reducers: {
    clearClasswiseAttendanceReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchClasswiseAttendanceReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchClasswiseAttendanceReport.fulfilled, (state, action) => {
        state.loading = false;
        state.date = action.payload?.date || "";
        state.items = Array.isArray(action.payload?.data) ? action.payload.data : [];
        state.totals = action.payload?.totals || initialState.totals;
        state.schoolInfo = action.payload?.schoolInfo || {};
      })
      .addCase(fetchClasswiseAttendanceReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load classwise attendance report";
      });
  },
});

export const { clearClasswiseAttendanceReportError } =
  classwiseAttendanceReportSlice.actions;
export default classwiseAttendanceReportSlice.reducer;
