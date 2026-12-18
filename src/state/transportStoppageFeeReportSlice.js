import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchTransportStoppageFeeFilters = createAsyncThunk(
  "transportStoppageFeeReport/fetchFilters",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/reports/transport-stoppage-fee/filters`,
        { headers: getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load transport stoppage fee filters"
      );
    }
  }
);

export const fetchTransportStoppageFeeReport = createAsyncThunk(
  "transportStoppageFeeReport/fetchReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/transport-stoppage-fee`, {
        params,
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load transport stoppage fee report"
      );
    }
  }
);

const initialState = {
  schoolInfo: {},
  classes: [],
  sections: [],
  routes: [],
  stoppages: [],
  terms: [],
  studentStatuses: ["CURRENTLY STUDYING"],
  items: [],
  termLabel: "",
  hasSearched: false,
  filtersLoading: false,
  loading: false,
  error: null,
};

const transportStoppageFeeReportSlice = createSlice({
  name: "transportStoppageFeeReport",
  initialState,
  reducers: {
    clearTransportStoppageFeeReportError: (state) => {
      state.error = null;
    },
    resetTransportStoppageFeeReport: (state) => {
      state.items = [];
      state.termLabel = "";
      state.hasSearched = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransportStoppageFeeFilters.pending, (state) => {
        state.filtersLoading = true;
        state.error = null;
      })
      .addCase(fetchTransportStoppageFeeFilters.fulfilled, (state, action) => {
        state.filtersLoading = false;
        const d = action.payload?.data || {};
        state.schoolInfo = d.schoolInfo || {};
        state.classes = Array.isArray(d.classes) ? d.classes : [];
        state.sections = Array.isArray(d.sections) ? d.sections : [];
        state.routes = Array.isArray(d.routes) ? d.routes : [];
        state.stoppages = Array.isArray(d.stoppages) ? d.stoppages : [];
        state.terms = Array.isArray(d.terms) ? d.terms : [];
        state.studentStatuses =
          Array.isArray(d.studentStatuses) && d.studentStatuses.length > 0
            ? d.studentStatuses
            : ["CURRENTLY STUDYING"];
      })
      .addCase(fetchTransportStoppageFeeFilters.rejected, (state, action) => {
        state.filtersLoading = false;
        state.error = action.payload || "Failed to load filters";
      })
      .addCase(fetchTransportStoppageFeeReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTransportStoppageFeeReport.fulfilled, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        state.items = Array.isArray(action.payload?.data) ? action.payload.data : [];
        state.termLabel = action.payload?.termLabel || "";
        if (action.payload?.schoolInfo) {
          state.schoolInfo = action.payload.schoolInfo;
        }
      })
      .addCase(fetchTransportStoppageFeeReport.rejected, (state, action) => {
        state.loading = false;
        state.hasSearched = true;
        state.error = action.payload || "Failed to load transport stoppage fee report";
      });
  },
});

export const {
  clearTransportStoppageFeeReportError,
  resetTransportStoppageFeeReport,
} = transportStoppageFeeReportSlice.actions;
export default transportStoppageFeeReportSlice.reducer;
