import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = (params) => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return {
    headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` },
    ...(params ? { params } : {}),
  };
};

export const fetchMyProfile = createAsyncThunk(
  "myProfile/fetch",
  async (year = new Date().getFullYear(), { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/my-profile`, config({ year }));
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load profile");
    }
  }
);

export const updateMyProfile = createAsyncThunk(
  "myProfile/update",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${baseUrl}/my-profile`, payload, config());
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update profile");
    }
  }
);

export const applyMyLeave = createAsyncThunk(
  "myProfile/applyLeave",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/my-profile/leave`, payload, config());
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to apply leave");
    }
  }
);

export const cancelMyLeave = createAsyncThunk(
  "myProfile/cancelLeave",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.delete(`${baseUrl}/my-profile/leave/${id}`, config());
      return { id, message: response.data?.message || "Leave cancelled" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to cancel leave");
    }
  }
);

const slice = createSlice({
  name: "myProfile",
  initialState: {
    year: new Date().getFullYear(),
    profile: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      address: "",
      qualification: "",
    },
    attendance: [],
    payroll: [],
    leaves: [],
    leaveTypes: ["Casual Leave", "Sick Leave", "Earned Leave"],
    loading: false,
    saving: false,
    error: null,
    success: null,
  },
  reducers: {
    clearMyProfileNotice: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.year = action.payload.year;
        state.profile = action.payload.profile;
        state.attendance = action.payload.attendance || [];
        state.payroll = action.payload.payroll || [];
        state.leaves = action.payload.leaves || [];
        state.leaveTypes = action.payload.leaveTypes || state.leaveTypes;
      })
      .addCase(fetchMyProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateMyProfile.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateMyProfile.fulfilled, (state, action) => {
        state.saving = false;
        state.profile = { ...state.profile, ...(action.payload?.data || {}) };
        state.success = action.payload?.message || "Profile updated successfully";
      })
      .addCase(updateMyProfile.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(applyMyLeave.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(applyMyLeave.fulfilled, (state, action) => {
        state.saving = false;
        if (action.payload?.data) {
          state.leaves.unshift(action.payload.data);
        }
        state.success = action.payload?.message || "Leave application submitted";
      })
      .addCase(applyMyLeave.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(cancelMyLeave.fulfilled, (state, action) => {
        state.leaves = state.leaves.filter((l) => l._id !== action.payload.id);
        state.success = action.payload.message;
      })
      .addCase(cancelMyLeave.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearMyProfileNotice } = slice.actions;
export default slice.reducer;
