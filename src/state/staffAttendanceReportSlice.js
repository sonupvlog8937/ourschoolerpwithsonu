import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchStaffAttendanceFilters = createAsyncThunk(
  "staffAttendanceReport/fetchFilters",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/staff-attendance/filters`, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load staff attendance filters"
      );
    }
  }
);

export const fetchStaffAttendanceReport = createAsyncThunk(
  "staffAttendanceReport/fetchReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/staff-attendance`, {
        params,
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load staff attendance report"
      );
    }
  }
);

const initialState = {
  schoolInfo: {},
  roles: ["All"],
  years: [new Date().getFullYear()],
  items: [],
  days: [],
  monthName: "",
  year: new Date().getFullYear(),
  role: "",
  hasSearched: false,
  filtersLoading: false,
  loading: false,
  error: null,
};

const staffAttendanceReportSlice = createSlice({
  name: "staffAttendanceReport",
  initialState,
  reducers: {
    clearStaffAttendanceReportError: (state) => {
      state.error = null;
    },
    resetStaffAttendanceReport: (state) => {
      state.items = [];
      state.days = [];
      state.hasSearched = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStaffAttendanceFilters.pending, (state) => {
        state.filtersLoading = true;
        state.error = null;
      })
      .addCase(fetchStaffAttendanceFilters.fulfilled, (state, action) => {
        state.filtersLoading = false;
        const d = action.payload?.data || {};
        state.schoolInfo = d.schoolInfo || {};
        state.roles =
          Array.isArray(d.roles) && d.roles.length > 0 ? d.roles : ["All"];
        state.years =
          Array.isArray(d.years) && d.years.length > 0
            ? d.years
            : [new Date().getFullYear()];
      })
      .addCase(fetchStaffAttendanceFilters.rejected, (state, action) => {
        state.filtersLoading = false;
        state.error = action.payload || "Failed to load filters";
      })
      .addCase(fetchStaffAttendanceReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStaffAttendanceReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        state.items = Array.isArray(action.payload?.data) ? action.payload.data : [];
        state.days = Array.isArray(action.payload?.days) ? action.payload.days : [];
        state.monthName = action.payload?.monthName || "";
        state.year = action.payload?.year || new Date().getFullYear();
        state.role = action.payload?.role || "";
        if (action.payload?.schoolInfo) {
          state.schoolInfo = action.payload.schoolInfo;
        }
      })
      .addCase(fetchStaffAttendanceReport.rejected, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        state.error = action.payload || "Failed to load staff attendance report";
      });
  },
});

export const {
  clearStaffAttendanceReportError,
  resetStaffAttendanceReport,
} = staffAttendanceReportSlice.actions;
export default staffAttendanceReportSlice.reducer;
