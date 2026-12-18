import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchAttendanceWorkingDaysFilters = createAsyncThunk(
  "attendanceWorkingDaysReport/fetchFilters",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/reports/attendance-with-working-days/filters`,
        { headers: getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load attendance working days filters"
      );
    }
  }
);

export const fetchAttendanceWorkingDaysReport = createAsyncThunk(
  "attendanceWorkingDaysReport/fetchReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/reports/attendance-with-working-days`,
        {
          params,
          headers: getAuthHeaders(),
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load attendance working days report"
      );
    }
  }
);

const initialState = {
  schoolInfo: {},
  classes: [],
  sections: [],
  terms: [],
  items: [],
  selectedClassNames: "",
  selectedSections: "",
  hasSearched: false,
  filtersLoading: false,
  loading: false,
  error: null,
};

const attendanceWorkingDaysReportSlice = createSlice({
  name: "attendanceWorkingDaysReport",
  initialState,
  reducers: {
    clearAttendanceWorkingDaysReportError: (state) => {
      state.error = null;
    },
    resetAttendanceWorkingDaysReport: (state) => {
      state.items = [];
      state.hasSearched = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendanceWorkingDaysFilters.pending, (state) => {
        state.filtersLoading = true;
        state.error = null;
      })
      .addCase(fetchAttendanceWorkingDaysFilters.fulfilled, (state, action) => {
        state.filtersLoading = false;
        const d = action.payload?.data || {};
        state.schoolInfo = d.schoolInfo || {};
        state.classes = Array.isArray(d.classes) ? d.classes : [];
        state.sections = Array.isArray(d.sections) ? d.sections : [];
        state.terms = Array.isArray(d.terms) ? d.terms : [];
      })
      .addCase(fetchAttendanceWorkingDaysFilters.rejected, (state, action) => {
        state.filtersLoading = false;
        state.error = action.payload || "Failed to load filters";
      })
      .addCase(fetchAttendanceWorkingDaysReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAttendanceWorkingDaysReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        state.items = Array.isArray(action.payload?.data) ? action.payload.data : [];
        state.selectedClassNames = action.payload?.selectedClassNames || "";
        state.selectedSections = action.payload?.selectedSections || "";
        if (action.payload?.schoolInfo) {
          state.schoolInfo = action.payload.schoolInfo;
        }
      })
      .addCase(fetchAttendanceWorkingDaysReport.rejected, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        state.error = action.payload || "Failed to load attendance working days report";
      });
  },
});

export const {
  clearAttendanceWorkingDaysReportError,
  resetAttendanceWorkingDaysReport,
} = attendanceWorkingDaysReportSlice.actions;
export default attendanceWorkingDaysReportSlice.reducer;
