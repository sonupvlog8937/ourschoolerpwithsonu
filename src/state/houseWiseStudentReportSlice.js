import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchHouseWiseStudentFilters = createAsyncThunk(
  "houseWiseStudentReport/fetchFilters",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/house-wise-student/filters`, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load house-wise student filters"
      );
    }
  }
);

export const fetchHouseWiseStudentReport = createAsyncThunk(
  "houseWiseStudentReport/fetchReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/house-wise-student`, {
        params,
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load house-wise student report"
      );
    }
  }
);

const initialState = {
  houses: [],
  classes: [],
  sections: [],
  genders: [],
  statuses: ["CURRENTLY STUDYING"],
  items: [],
  summary: {
    total: 0,
    houses: [],
  },
  pagination: {
    page: 1,
    limit: 50,
    totalCount: 0,
    totalPages: 1,
  },
  filtersLoading: false,
  loading: false,
  error: null,
};

const houseWiseStudentReportSlice = createSlice({
  name: "houseWiseStudentReport",
  initialState,
  reducers: {
    clearHouseWiseStudentReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHouseWiseStudentFilters.pending, (state) => {
        state.filtersLoading = true;
        state.error = null;
      })
      .addCase(fetchHouseWiseStudentFilters.fulfilled, (state, action) => {
        state.filtersLoading = false;
        const d = action.payload?.data || {};
        state.houses = Array.isArray(d.houses) ? d.houses : [];
        state.classes = Array.isArray(d.classes) ? d.classes : [];
        state.sections = Array.isArray(d.sections) ? d.sections : [];
        state.genders = Array.isArray(d.genders) ? d.genders : [];
        state.statuses =
          Array.isArray(d.statuses) && d.statuses.length > 0
            ? d.statuses
            : ["CURRENTLY STUDYING"];
      })
      .addCase(fetchHouseWiseStudentFilters.rejected, (state, action) => {
        state.filtersLoading = false;
        state.error = action.payload || "Failed to load filters";
      })
      .addCase(fetchHouseWiseStudentReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHouseWiseStudentReport.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload?.data) ? action.payload.data : [];
        state.summary = action.payload?.summary || initialState.summary;
        state.pagination = action.payload?.pagination || initialState.pagination;
      })
      .addCase(fetchHouseWiseStudentReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load house-wise student report";
      });
  },
});

export const { clearHouseWiseStudentReportError } =
  houseWiseStudentReportSlice.actions;
export default houseWiseStudentReportSlice.reducer;
