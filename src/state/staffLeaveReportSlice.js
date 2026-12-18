import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchStaffLeaveReport = createAsyncThunk(
  "staffLeaveReport/fetchReport",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/staff-leave`, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load staff leave report"
      );
    }
  }
);

const initialState = {
  items: [],
  schoolInfo: {},
  loading: false,
  error: null,
};

const staffLeaveReportSlice = createSlice({
  name: "staffLeaveReport",
  initialState,
  reducers: {
    clearStaffLeaveReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStaffLeaveReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStaffLeaveReport.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload?.data) ? action.payload.data : [];
        state.schoolInfo = action.payload?.schoolInfo || {};
      })
      .addCase(fetchStaffLeaveReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load staff leave report";
      });
  },
});

export const { clearStaffLeaveReportError } = staffLeaveReportSlice.actions;
export default staffLeaveReportSlice.reducer;
