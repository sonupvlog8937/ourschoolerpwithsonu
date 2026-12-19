import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE = "/api/school-activity/student-id-card";

const reject = (err) => err.response?.data?.message || err.message;

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchIdCardSettings = createAsyncThunk(
  "activityStudentIdCard/fetchSettings",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${BASE}/settings`);
      return res.data?.data ?? res.data;
    } catch (err) {
      return rejectWithValue(reject(err));
    }
  }
);

export const saveIdCardSettings = createAsyncThunk(
  "activityStudentIdCard/saveSettings",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axios.put(`${BASE}/settings`, payload);
      return res.data;
    } catch (err) {
      return rejectWithValue(reject(err));
    }
  }
);

export const fetchIdCardStudents = createAsyncThunk(
  "activityStudentIdCard/fetchStudents",
  async (params = {}, { rejectWithValue }) => {
    try {
      const clean = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== "" && v !== null && v !== undefined)
      );
      const res = await axios.get(`${BASE}/students`, { params: clean });
      return { data: res.data?.data ?? [], meta: res.data?.meta ?? {} };
    } catch (err) {
      return rejectWithValue(reject(err));
    }
  }
);

export const fetchIdCardData = createAsyncThunk(
  "activityStudentIdCard/fetchCardData",
  async (id, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${BASE}/card-data/${id}`);
      return res.data?.data ?? res.data;
    } catch (err) {
      return rejectWithValue(reject(err));
    }
  }
);

// ─── State ────────────────────────────────────────────────────────────────────

const initialState = {
  settings: null,
  students: [],
  meta: {},
  cardData: null,
  loading: false,
  submitLoading: false,
  error: null,
  successMsg: null,
};

const activityStudentIdCardSlice = createSlice({
  name: "activityStudentIdCard",
  initialState,
  reducers: {
    clearIdCardMessages(state) {
      state.error = null;
      state.successMsg = null;
    },
    resetIdCardSelection(state) {
      state.cardData = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchIdCardSettings.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchIdCardSettings.fulfilled, (s, { payload }) => { s.loading = false; s.settings = payload; })
      .addCase(fetchIdCardSettings.rejected, (s, { payload }) => { s.loading = false; s.error = payload || "Failed to load settings"; })

      .addCase(saveIdCardSettings.pending, (s) => { s.submitLoading = true; s.error = null; s.successMsg = null; })
      .addCase(saveIdCardSettings.fulfilled, (s, { payload }) => {
        s.submitLoading = false;
        s.successMsg = payload?.message || "Settings saved";
        if (payload?.data) s.settings = payload.data;
      })
      .addCase(saveIdCardSettings.rejected, (s, { payload }) => { s.submitLoading = false; s.error = payload || "Failed to save settings"; })

      .addCase(fetchIdCardStudents.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchIdCardStudents.fulfilled, (s, { payload }) => {
        s.loading = false;
        s.students = payload?.data ?? [];
        if (payload?.meta) s.meta = payload.meta;
      })
      .addCase(fetchIdCardStudents.rejected, (s, { payload }) => { s.loading = false; s.error = payload || "Failed to load students"; })

      .addCase(fetchIdCardData.pending, (s) => { s.loading = true; s.error = null; s.cardData = null; })
      .addCase(fetchIdCardData.fulfilled, (s, { payload }) => { s.loading = false; s.cardData = payload; })
      .addCase(fetchIdCardData.rejected, (s, { payload }) => { s.loading = false; s.error = payload || "Failed to load card data"; });
  },
});

export const { clearIdCardMessages, resetIdCardSelection } = activityStudentIdCardSlice.actions;
export const selectIdCardState = (state) => state.activityStudentIdCard;

const activityStudentIdCardReducer = activityStudentIdCardSlice.reducer;
export default activityStudentIdCardReducer;
