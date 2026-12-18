import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchStudentAttendanceFilters = createAsyncThunk(
  "studentAttendanceReport/fetchFilters",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/student-attendance/filters`, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load student attendance filters"
      );
    }
  }
);

export const fetchStudentAttendanceReport = createAsyncThunk(
  "studentAttendanceReport/fetchReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/student-attendance`, {
        params,
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load student attendance report"
      );
    }
  }
);

const initialState = {
  schoolInfo: {},
  classes: [],
  sections: [],
  years: [new Date().getFullYear()],
  items: [],
  days: [],
  monthName: "",
  year: new Date().getFullYear(),
  className: "",
  section: "",
  hasSearched: false,
  filtersLoading: false,
  loading: false,
  error: null,
};

const studentAttendanceReportSlice = createSlice({
  name: "studentAttendanceReport",
  initialState,
  reducers: {
    clearStudentAttendanceReportError: (state) => {
      state.error = null;
    },
    resetStudentAttendanceReport: (state) => {
      state.items = [];
      state.days = [];
      state.hasSearched = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentAttendanceFilters.pending, (state) => {
        state.filtersLoading = true;
        state.error = null;
      })
      .addCase(fetchStudentAttendanceFilters.fulfilled, (state, action) => {
        state.filtersLoading = false;
        const d = action.payload?.data || {};
        state.schoolInfo = d.schoolInfo || {};
        state.classes = Array.isArray(d.classes) ? d.classes : [];
        state.sections = Array.isArray(d.sections) ? d.sections : [];
        state.years =
          Array.isArray(d.years) && d.years.length > 0
            ? d.years
            : [new Date().getFullYear()];
      })
      .addCase(fetchStudentAttendanceFilters.rejected, (state, action) => {
        state.filtersLoading = false;
        state.error = action.payload || "Failed to load filters";
      })
      .addCase(fetchStudentAttendanceReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStudentAttendanceReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        state.items = Array.isArray(action.payload?.data) ? action.payload.data : [];
        state.days = Array.isArray(action.payload?.days) ? action.payload.days : [];
        state.monthName = action.payload?.monthName || "";
        state.year = action.payload?.year || new Date().getFullYear();
        state.className = action.payload?.className || "";
        state.section = action.payload?.section || "";
        if (action.payload?.schoolInfo) {
          state.schoolInfo = action.payload.schoolInfo;
        }
      })
      .addCase(fetchStudentAttendanceReport.rejected, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        state.error = action.payload || "Failed to load student attendance report";
      });
  },
});

export const {
  clearStudentAttendanceReportError,
  resetStudentAttendanceReport,
} = studentAttendanceReportSlice.actions;
export default studentAttendanceReportSlice.reducer;
