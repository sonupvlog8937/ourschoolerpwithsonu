import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchDaywiseStaffAttendanceReport = createAsyncThunk(
  "daywiseStaffAttendanceReport/fetchReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/daywise-staff-attendance`, {
        params,
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load daywise staff attendance report"
      );
    }
  }
);

const initialState = {
  date: "",
  items: [],
  pagination: {
    page: 1,
    limit: 10,
    totalCount: 0,
    totalPages: 1,
  },
  schoolInfo: {},
  loading: false,
  error: null,
};

const daywiseStaffAttendanceReportSlice = createSlice({
  name: "daywiseStaffAttendanceReport",
  initialState,
  reducers: {
    clearDaywiseStaffAttendanceReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDaywiseStaffAttendanceReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDaywiseStaffAttendanceReport.fulfilled, (state, action) => {
        state.loading = false;
        state.date = action.payload?.date || "";
        state.items = Array.isArray(action.payload?.data) ? action.payload.data : [];
        state.pagination = action.payload?.pagination || initialState.pagination;
        state.schoolInfo = action.payload?.schoolInfo || {};
      })
      .addCase(fetchDaywiseStaffAttendanceReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load daywise staff attendance report";
      });
  },
});

export const { clearDaywiseStaffAttendanceReportError } =
  daywiseStaffAttendanceReportSlice.actions;
export default daywiseStaffAttendanceReportSlice.reducer;
