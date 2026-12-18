import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
    },
  };
};

export const fetchHumanResource = createAsyncThunk("humanResource/fetch", async (arg, { rejectWithValue }) => {
  try {
    const resource = typeof arg === "string" ? arg : arg?.resource || "add-staff";
    const params = new URLSearchParams();
    if (typeof arg === "object" && arg?.status) params.set("status", arg.status);
    if (typeof arg === "object" && arg?.role) params.set("role", arg.role);
    if (typeof arg === "object" && arg?.username) params.set("username", arg.username);
    if (typeof arg === "object" && arg?.search) params.set("search", arg.search);
    if (typeof arg === "object" && arg?.month) params.set("month", arg.month);
    if (typeof arg === "object" && arg?.year) params.set("year", arg.year);
    const qs = params.toString();
    const response = await axios.get(`${baseUrl}/human-resource/${resource}${qs ? `?${qs}` : ""}`, config());
    return { resource, records: response.data.data || [], summary: response.data.summary || {} };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load human resource records");
  }
});

export const createHumanResource = createAsyncThunk("humanResource/create", async ({ resource, data }, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/human-resource/${resource}`, data, config());
    return { record: response.data.data, message: response.data.message || "Saved successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to save human resource record");
  }
});

export const fetchAddStaffOptions = createAsyncThunk("humanResource/fetchAddStaffOptions", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/human-resource/add-staff/options`, config());
    return (
      response.data.data || {
        lastUsername: "",
        nextUsername: "",
        biometricShifts: [],
        departments: [],
        designations: [],
        staffRoles: [],
        payrollTypes: [],
        bloodGroups: [],
        genders: [],
        maritalStatuses: [],
      }
    );
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load add staff options");
  }
});

export const deleteHumanResource = createAsyncThunk("humanResource/delete", async ({ resource, id }, { rejectWithValue }) => {
  try {
    await axios.delete(`${baseUrl}/human-resource/${resource}/${id}`, config());
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to remove human resource record");
  }
});

export const updateHumanResource = createAsyncThunk(
  "humanResource/update",
  async ({ resource, id, data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${baseUrl}/human-resource/${resource}/${id}`, data, config());
      return { record: response.data.data, message: response.data.message || "Updated successfully" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update record");
    }
  }
);

export const updateStaffStatus = createAsyncThunk(
  "humanResource/updateStaffStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${baseUrl}/human-resource/manage-staff/${id}/status`, { status }, config());
      return { record: response.data.data, message: response.data.message || "Status updated" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update status");
    }
  }
);

export const fetchStaffAttendance = createAsyncThunk(
  "humanResource/fetchStaffAttendance",
  async ({ date = "", role = "", designation = "", attendanceStatus = "" } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (date) params.set("date", date);
      if (role) params.set("role", role);
      if (designation) params.set("designation", designation);
      if (attendanceStatus) params.set("attendanceStatus", attendanceStatus);
      const qs = params.toString();
      const response = await axios.get(
        `${baseUrl}/human-resource/staff-attendance/list${qs ? `?${qs}` : ""}`,
        config()
      );
      return response.data.data || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load staff attendance");
    }
  }
);

export const markStaffAttendance = createAsyncThunk(
  "humanResource/markStaffAttendance",
  async ({ staffId, date, status, checkIn = "", checkOut = "" }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${baseUrl}/human-resource/staff-attendance/mark`,
        { staffId, date, status, checkIn, checkOut },
        config()
      );
      return { ...(response.data.data || {}), message: response.data.message || "Attendance updated" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to mark attendance");
    }
  }
);

export const updateStaffPassword = createAsyncThunk(
  "humanResource/updateStaffPassword",
  async ({ id, password }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${baseUrl}/human-resource/manage-staff/${id}/password`, { password }, config());
      return { record: response.data.data, message: response.data.message || "Password updated" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update password");
    }
  }
);

export const updateStaffPhoto = createAsyncThunk(
  "humanResource/updateStaffPhoto",
  async ({ id, photo }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${baseUrl}/human-resource/manage-staff/${id}/photo`, { photo }, config());
      return { record: response.data.data, message: response.data.message || "Photo updated" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update photo");
    }
  }
);

export const fetchPayrollOptions = createAsyncThunk("humanResource/fetchPayrollOptions", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/human-resource/payroll/options`, config());
    return response.data.data || { users: [], months: [], years: [] };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load payroll options");
  }
});

export const generatePayroll = createAsyncThunk("humanResource/generatePayroll", async (payload, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/human-resource/payroll/generate`, payload, config());
    return { record: response.data.data, message: response.data.message || "Payroll generated" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to generate payroll");
  }
});

export const payPayroll = createAsyncThunk("humanResource/payPayroll", async ({ id, ...body }, { rejectWithValue }) => {
  try {
    const response = await axios.patch(`${baseUrl}/human-resource/payroll/${id}/pay`, body, config());
    return { record: response.data.data, message: response.data.message || "Payment recorded" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to record payment");
  }
});

export const updatePayrollStatus = createAsyncThunk(
  "humanResource/updatePayrollStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${baseUrl}/human-resource/payroll/${id}/status`, { status }, config());
      return { record: response.data.data, message: response.data.message || "Status updated" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update status");
    }
  }
);

const slice = createSlice({
  name: "humanResource",
  initialState: {
    resource: "",
    records: [],
    summary: {},
    addStaffOptions: {
      lastUsername: "",
      nextUsername: "",
      biometricShifts: [],
      departments: [],
      designations: [],
      staffRoles: [],
      payrollTypes: [],
      bloodGroups: [],
      genders: [],
      maritalStatuses: [],
    },
    payrollOptions: { users: [], months: [], years: [] },
    staffAttendanceRecords: [],
    staffAttendanceLoading: false,
    optionsLoading: false,
    loading: false,
    saving: false,
    error: null,
    success: null,
  },
  reducers: {
    clearHumanResourceNotice: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHumanResource.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHumanResource.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchHumanResource.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createHumanResource.pending, (state) => {
        state.saving = true;
      })
      .addCase(createHumanResource.fulfilled, (state, action) => {
        state.saving = false;
        if (action.payload?.record) {
          state.records.unshift(action.payload.record);
        }
        state.success = action.payload?.message || "Saved successfully";
      })
      .addCase(createHumanResource.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(fetchAddStaffOptions.pending, (state) => {
        state.optionsLoading = true;
      })
      .addCase(fetchAddStaffOptions.fulfilled, (state, action) => {
        state.optionsLoading = false;
        state.addStaffOptions = action.payload;
      })
      .addCase(fetchAddStaffOptions.rejected, (state) => {
        state.optionsLoading = false;
      })
      .addCase(deleteHumanResource.fulfilled, (state, action) => {
        state.records = state.records.filter((record) => record._id !== action.payload);
        state.success = "Removed successfully";
      })
      .addCase(deleteHumanResource.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateHumanResource.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateHumanResource.fulfilled, (state, action) => {
        state.saving = false;
        const updated = action.payload?.record;
        if (updated?._id) {
          state.records = state.records.map((r) => (r._id === updated._id ? updated : r));
        }
        state.success = action.payload?.message || "Updated successfully";
      })
      .addCase(updateHumanResource.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateStaffStatus.fulfilled, (state, action) => {
        const updated = action.payload?.record;
        if (updated?._id) {
          state.records = state.records.filter((r) => r._id !== updated._id);
        }
        state.success = action.payload?.message || "Status updated";
      })
      .addCase(updateStaffStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateStaffPassword.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateStaffPassword.fulfilled, (state, action) => {
        state.saving = false;
        const updated = action.payload?.record;
        if (updated?._id) {
          state.records = state.records.map((r) => (r._id === updated._id ? updated : r));
        }
        state.success = action.payload?.message || "Password updated";
      })
      .addCase(updateStaffPassword.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateStaffPhoto.fulfilled, (state, action) => {
        const updated = action.payload?.record;
        if (updated?._id) {
          state.records = state.records.map((r) => (r._id === updated._id ? updated : r));
        }
        state.success = action.payload?.message || "Photo updated";
      })
      .addCase(updateStaffPhoto.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchPayrollOptions.fulfilled, (state, action) => {
        state.payrollOptions = action.payload || { users: [], months: [], years: [] };
      })
      .addCase(generatePayroll.pending, (state) => {
        state.saving = true;
      })
      .addCase(generatePayroll.fulfilled, (state, action) => {
        state.saving = false;
        if (action.payload?.record) {
          state.records.unshift(action.payload.record);
        }
        state.success = action.payload?.message || "Payroll generated";
      })
      .addCase(generatePayroll.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(payPayroll.pending, (state) => {
        state.saving = true;
      })
      .addCase(payPayroll.fulfilled, (state, action) => {
        state.saving = false;
        const updated = action.payload?.record;
        if (updated?._id) {
          state.records = state.records.map((r) => (r._id === updated._id ? updated : r));
        }
        state.success = action.payload?.message || "Payment recorded";
      })
      .addCase(payPayroll.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updatePayrollStatus.fulfilled, (state, action) => {
        const updated = action.payload?.record;
        if (updated?._id) {
          state.records = state.records.filter((r) => r._id !== updated._id);
        }
        state.success = action.payload?.message || "Status updated";
      })
      .addCase(updatePayrollStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchStaffAttendance.pending, (state) => {
        state.staffAttendanceLoading = true;
        state.error = null;
      })
      .addCase(fetchStaffAttendance.fulfilled, (state, action) => {
        state.staffAttendanceLoading = false;
        state.staffAttendanceRecords = action.payload || [];
      })
      .addCase(fetchStaffAttendance.rejected, (state, action) => {
        state.staffAttendanceLoading = false;
        state.error = action.payload;
      })
      .addCase(markStaffAttendance.fulfilled, (state, action) => {
        const { staffId, attendanceStatus, checkIn, checkOut } = action.payload || {};
        if (staffId) {
          state.staffAttendanceRecords = state.staffAttendanceRecords.map((r) =>
            r._id === staffId ? { ...r, attendanceStatus, checkIn, checkOut } : r
          );
        }
        state.success = action.payload?.message || "Attendance updated";
      })
      .addCase(markStaffAttendance.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearHumanResourceNotice } = slice.actions;
export default slice.reducer;
