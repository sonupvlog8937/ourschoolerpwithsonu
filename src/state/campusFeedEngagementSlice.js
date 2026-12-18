import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchCampusFeedEngagement = createAsyncThunk(
  "campusFeedEngagement/fetch",
  async ({ startDate = "", endDate = "" } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/campus-feed-engagement`, {
        params: { startDate, endDate },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load campus feed engagement"
      );
    }
  }
);

export const exportCampusFeedEngagementCsv = createAsyncThunk(
  "campusFeedEngagement/export",
  async ({ startDate = "", endDate = "" } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/campus-feed-engagement/export`, {
        params: { startDate, endDate },
        headers: authHeaders(),
        responseType: "blob",
      });

      const disposition = response.headers?.["content-disposition"] || "";
      const match = disposition.match(/filename="?([^";]+)"?/i);
      const fileName = match?.[1] || "campus-feed-engagement.csv";

      const blob = new Blob([response.data], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      return true;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to export campus feed engagement"
      );
    }
  }
);

const campusFeedEngagementSlice = createSlice({
  name: "campusFeedEngagement",
  initialState: {
    range: { startDate: "", endDate: "" },
    summary: {
      posts: 0,
      likes: 0,
      comments: 0,
      activeUsers: 0,
      contributors: 0,
      engagementPerPost: 0,
    },
    contributorActivity: [],
    postsByAudience: [],
    postsByRole: [],
    dailyTrend: [],
    loading: false,
    exporting: false,
    error: null,
  },
  reducers: {
    clearCampusFeedEngagementError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCampusFeedEngagement.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCampusFeedEngagement.fulfilled, (state, action) => {
        state.loading = false;
        const data = action.payload || {};
        state.range = data.range || { startDate: "", endDate: "" };
        state.summary = data.summary || {
          posts: 0,
          likes: 0,
          comments: 0,
          activeUsers: 0,
          contributors: 0,
          engagementPerPost: 0,
        };
        state.contributorActivity = data.contributorActivity || [];
        state.postsByAudience = data.postsByAudience || [];
        state.postsByRole = data.postsByRole || [];
        state.dailyTrend = data.dailyTrend || [];
      })
      .addCase(fetchCampusFeedEngagement.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(exportCampusFeedEngagementCsv.pending, (state) => {
        state.exporting = true;
        state.error = null;
      })
      .addCase(exportCampusFeedEngagementCsv.fulfilled, (state) => {
        state.exporting = false;
      })
      .addCase(exportCampusFeedEngagementCsv.rejected, (state, action) => {
        state.exporting = false;
        state.error = action.payload;
      });
  },
});

export const { clearCampusFeedEngagementError } = campusFeedEngagementSlice.actions;
export default campusFeedEngagementSlice.reducer;
