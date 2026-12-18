import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchRouteStudentFilters = createAsyncThunk(
  "routeStudentReport/fetchFilters",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/route-student/filters`, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load route student filters"
      );
    }
  }
);

export const fetchRouteStudentReport = createAsyncThunk(
  "routeStudentReport/fetchReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/route-student`, {
        params,
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load route student report"
      );
    }
  }
);

const initialState = {
  routes: [],
  stoppages: [],
  statuses: ["CURRENTLY STUDYING"],
  items: [],
  school: null,
  hasSearched: false,
  filtersLoading: false,
  loading: false,
  error: null,
};

const routeStudentReportSlice = createSlice({
  name: "routeStudentReport",
  initialState,
  reducers: {
    clearRouteStudentReportError: (state) => {
      state.error = null;
    },
    resetRouteStudentReport: (state) => {
      state.items = [];
      state.hasSearched = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRouteStudentFilters.pending, (state) => {
        state.filtersLoading = true;
        state.error = null;
      })
      .addCase(fetchRouteStudentFilters.fulfilled, (state, action) => {
        state.filtersLoading = false;
        state.routes = Array.isArray(action.payload?.routes) ? action.payload.routes : [];
        state.stoppages = Array.isArray(action.payload?.stoppages)
          ? action.payload.stoppages
          : [];
        state.statuses =
          Array.isArray(action.payload?.statuses) && action.payload.statuses.length > 0
            ? action.payload.statuses
            : ["CURRENTLY STUDYING"];
      })
      .addCase(fetchRouteStudentFilters.rejected, (state, action) => {
        state.filtersLoading = false;
        state.error = action.payload || "Failed to load filters";
      })
      .addCase(fetchRouteStudentReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRouteStudentReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        state.items = Array.isArray(action.payload?.data) ? action.payload.data : [];
        state.school = action.payload?.school || null;
      })
      .addCase(fetchRouteStudentReport.rejected, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        state.error = action.payload || "Failed to load route student report";
      });
  },
});

export const { clearRouteStudentReportError, resetRouteStudentReport } =
  routeStudentReportSlice.actions;
export default routeStudentReportSlice.reducer;
