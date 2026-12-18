import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchHobbyClubFilters = createAsyncThunk(
  "hobbyClubReport/fetchFilters",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/hobby-club/filters`, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load hobby club filters"
      );
    }
  }
);

export const fetchHobbyClubReport = createAsyncThunk(
  "hobbyClubReport/fetchReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/hobby-club`, {
        params,
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load hobby club report"
      );
    }
  }
);

const initialState = {
  hobbies: [],
  items: [],
  pagination: {
    page: 1,
    limit: 10,
    totalCount: 0,
    totalPages: 1,
  },
  schoolInfo: {},
  filtersLoading: false,
  loading: false,
  error: null,
};

const hobbyClubReportSlice = createSlice({
  name: "hobbyClubReport",
  initialState,
  reducers: {
    clearHobbyClubReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHobbyClubFilters.pending, (state) => {
        state.filtersLoading = true;
        state.error = null;
      })
      .addCase(fetchHobbyClubFilters.fulfilled, (state, action) => {
        state.filtersLoading = false;
        state.hobbies = Array.isArray(action.payload?.hobbies)
          ? action.payload.hobbies
          : [];
      })
      .addCase(fetchHobbyClubFilters.rejected, (state, action) => {
        state.filtersLoading = false;
        state.error = action.payload || "Failed to load hobby club filters";
      })
      .addCase(fetchHobbyClubReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHobbyClubReport.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload?.data) ? action.payload.data : [];
        state.pagination = action.payload?.pagination || initialState.pagination;
        state.schoolInfo = action.payload?.schoolInfo || {};
      })
      .addCase(fetchHobbyClubReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load hobby club report";
      });
  },
});

export const { clearHobbyClubReportError } = hobbyClubReportSlice.actions;
export default hobbyClubReportSlice.reducer;
