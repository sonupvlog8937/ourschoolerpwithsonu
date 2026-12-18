import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchTotalAdmissionCurrentAcyFilters = createAsyncThunk(
  "totalAdmissionCurrentAcyReport/fetchFilters",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/reports/total-admission-current-acy/filters`,
        { headers: getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load total admission filters"
      );
    }
  }
);

export const fetchTotalAdmissionCurrentAcyReport = createAsyncThunk(
  "totalAdmissionCurrentAcyReport/fetchReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/reports/total-admission-current-acy`,
        {
          params,
          headers: getAuthHeaders(),
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load total admission report"
      );
    }
  }
);

const initialState = {
  schoolInfo: {},
  classes: [],
  sections: [],
  studentTypes: [],
  genders: [],
  items: [],
  filtersLoading: false,
  loading: false,
  error: null,
};

const totalAdmissionCurrentAcyReportSlice = createSlice({
  name: "totalAdmissionCurrentAcyReport",
  initialState,
  reducers: {
    clearTotalAdmissionCurrentAcyReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTotalAdmissionCurrentAcyFilters.pending, (state) => {
        state.filtersLoading = true;
        state.error = null;
      })
      .addCase(fetchTotalAdmissionCurrentAcyFilters.fulfilled, (state, action) => {
        state.filtersLoading = false;
        const d = action.payload?.data || {};
        state.schoolInfo = d.schoolInfo || {};
        state.classes = Array.isArray(d.classes) ? d.classes : [];
        state.sections = Array.isArray(d.sections) ? d.sections : [];
        state.studentTypes = Array.isArray(d.studentTypes) ? d.studentTypes : [];
        state.genders = Array.isArray(d.genders) ? d.genders : [];
      })
      .addCase(fetchTotalAdmissionCurrentAcyFilters.rejected, (state, action) => {
        state.filtersLoading = false;
        state.error = action.payload || "Failed to load filters";
      })
      .addCase(fetchTotalAdmissionCurrentAcyReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTotalAdmissionCurrentAcyReport.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload?.data) ? action.payload.data : [];
        if (action.payload?.schoolInfo) {
          state.schoolInfo = action.payload.schoolInfo;
        }
      })
      .addCase(fetchTotalAdmissionCurrentAcyReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load total admission report";
      });
  },
});

export const { clearTotalAdmissionCurrentAcyReportError } =
  totalAdmissionCurrentAcyReportSlice.actions;
export default totalAdmissionCurrentAcyReportSlice.reducer;
