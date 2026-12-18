import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
  };
};

export const fetchStudentMoreBalanceOptions = createAsyncThunk(
  "studentMoreBalanceReport/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/reports/student-more-balance/options`,
        { headers: authHeaders() }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load filter options"
      );
    }
  }
);

export const searchStudentMoreBalanceReport = createAsyncThunk(
  "studentMoreBalanceReport/search",
  async ({ classId = "", section = "", term = "", limit = 20 } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/student-more-balance`, {
        params: { classId, section, term, limit },
        headers: authHeaders(),
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load student with more balance report"
      );
    }
  }
);

const studentMoreBalanceReportSlice = createSlice({
  name: "studentMoreBalanceReport",
  initialState: {
    options: {
      schoolInfo: {},
      classes: [],
      sections: [],
      terms: [],
    },
    records: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearStudentMoreBalanceReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentMoreBalanceOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.options = action.payload;
        }
      })
      .addCase(searchStudentMoreBalanceReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchStudentMoreBalanceReport.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload?.records || [];
      })
      .addCase(searchStudentMoreBalanceReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearStudentMoreBalanceReportError } =
  studentMoreBalanceReportSlice.actions;
export default studentMoreBalanceReportSlice.reducer;
