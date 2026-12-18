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

export const fetchTransport = createAsyncThunk("transport/fetch", async (arg, { rejectWithValue }) => {
  try {
    const resource = typeof arg === "string" ? arg : arg.resource;
    const params = typeof arg === "object" && arg?.params ? arg.params : undefined;
    const response = await axios.get(`${baseUrl}/transport-resource/${resource}`, { ...config(), params });
    return { resource, records: response.data.data || [], summary: response.data.summary || {} };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load transport records");
  }
});

export const fetchStoppagePageData = createAsyncThunk("transport/fetchStoppagePageData", async (_, { rejectWithValue }) => {
  try {
    const reqConfig = config();
    const [stoppagesRes, routesRes] = await Promise.allSettled([
      axios.get(`${baseUrl}/transport-resource/stoppage`, reqConfig),
      axios.get(`${baseUrl}/transport-resource/routes`, { ...reqConfig, params: { status: "Active" } }),
    ]);

    return {
      stoppages: stoppagesRes.status === "fulfilled" ? stoppagesRes.value.data?.data || [] : [],
      routes: routesRes.status === "fulfilled" ? routesRes.value.data?.data || [] : [],
    };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load stoppage data");
  }
});

export const fetchAssignStudentOptions = createAsyncThunk(
  "transport/fetchAssignStudentOptions",
  async (_, { rejectWithValue }) => {
    try {
      const reqConfig = config();
      const [routesRes, stoppagesRes, classesRes, sectionsRes] = await Promise.allSettled([
        axios.get(`${baseUrl}/transport-resource/routes`, { ...reqConfig, params: { status: "Active" } }),
        axios.get(`${baseUrl}/transport-resource/stoppage`, { ...reqConfig, params: { status: "Active" } }),
        axios.get(`${baseUrl}/class/fetch-all`, reqConfig),
        axios.get(`${baseUrl}/sections`, reqConfig),
      ]);

      return {
        routes: routesRes.status === "fulfilled" ? routesRes.value.data?.data || [] : [],
        stoppages: stoppagesRes.status === "fulfilled" ? stoppagesRes.value.data?.data || [] : [],
        classes: classesRes.status === "fulfilled" ? classesRes.value.data?.data || [] : [],
        sections: sectionsRes.status === "fulfilled" ? sectionsRes.value.data?.data || [] : [],
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load assign student options");
    }
  }
);

export const searchAssignStudents = createAsyncThunk(
  "transport/searchAssignStudents",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/transport-resource/assign-student/students`, {
        ...config(),
        params,
      });
      return response.data?.data || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to search students");
    }
  }
);

export const assignStudentStoppage = createAsyncThunk(
  "transport/assignStudentStoppage",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/transport-resource/assign-student`, payload, config());
      return {
        studentId: payload.studentId,
        stoppageId: payload.stoppageId || "",
        routeId: payload.routeId || "",
        currentStoppage: payload.stoppageId ? `${payload.stoppageName} (${payload.farePerStudent})` : "",
        message: response.data?.message || "Updated stoppage",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to assign stoppage");
    }
  }
);

export const fetchVehiclePageData = createAsyncThunk(
  "transport/fetchVehiclePageData",
  async (_, { rejectWithValue }) => {
    try {
      const reqConfig = config();
      const [vehiclesRes, routesRes, staffRes] = await Promise.allSettled([
        axios.get(`${baseUrl}/transport-resource/vehicles`, reqConfig),
        axios.get(`${baseUrl}/transport-resource/routes`, { ...reqConfig, params: { status: "Active" } }),
        axios.get(`${baseUrl}/human-resource/manage-staff`, { ...reqConfig, params: { status: "Active" } }),
      ]);

      const staffList = staffRes.status === "fulfilled" ? staffRes.value.data?.data || [] : [];
      const drivers = staffList.map((s) => ({
        _id: s._id,
        name: s.data?.name || "-",
        username: s.data?.username || "",
        staffRole: s.data?.staffRole || "",
        label: s.data?.username ? `${s.data.username}|${s.data?.name || ""}` : s.data?.name || "-",
      }));

      return {
        vehicles: vehiclesRes.status === "fulfilled" ? vehiclesRes.value.data?.data || [] : [],
        routes: routesRes.status === "fulfilled" ? routesRes.value.data?.data || [] : [],
        drivers,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load vehicle data");
    }
  }
);

export const searchRouteSmsStudents = createAsyncThunk(
  "transport/searchRouteSmsStudents",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/transport-resource/route-student-sms/students`, {
        ...config(),
        params,
      });
      return response.data?.data || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load route students");
    }
  }
);

export const sendRouteStudentSms = createAsyncThunk(
  "transport/sendRouteStudentSms",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/transport-resource/route-student-sms`, payload, config());
      return { record: response.data?.data, message: response.data?.message || "Message sent successfully" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to send message");
    }
  }
);

export const createTransport = createAsyncThunk("transport/create", async ({ resource, data }, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/transport-resource/${resource}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Saved successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to save transport record");
  }
});

export const updateTransport = createAsyncThunk("transport/update", async ({ resource, id, data }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${baseUrl}/transport-resource/${resource}/${id}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Updated successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update transport record");
  }
});

export const deleteTransport = createAsyncThunk("transport/delete", async ({ resource, id }, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${baseUrl}/transport-resource/${resource}/${id}`, config());
    return { resource, id, message: response.data.message || "Removed successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to remove transport record");
  }
});

const slice = createSlice({
  name: "transport",
  initialState: {
    resource: "",
    records: [],
    recordsByResource: {},
    summary: {},
    assignOptions: {
      classes: [],
      sections: [],
      drivers: [],
    },
    assignStudents: [],
    assignLoading: false,
    smsStudents: [],
    smsLoading: false,
    loading: false,
    saving: false,
    error: null,
    success: null,
  },
  reducers: {
    clearTransportNotice: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTransport.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.recordsByResource[action.payload.resource] = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchTransport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchStoppagePageData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStoppagePageData.fulfilled, (state, action) => {
        state.loading = false;
        state.recordsByResource.stoppage = action.payload.stoppages;
        state.recordsByResource.routes = action.payload.routes;
      })
      .addCase(fetchStoppagePageData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAssignStudentOptions.fulfilled, (state, action) => {
        state.recordsByResource.routes = action.payload.routes;
        state.recordsByResource.stoppage = action.payload.stoppages;
        state.assignOptions = {
          classes: action.payload.classes,
          sections: action.payload.sections,
        };
      })
      .addCase(searchAssignStudents.pending, (state) => {
        state.assignLoading = true;
        state.error = null;
      })
      .addCase(searchAssignStudents.fulfilled, (state, action) => {
        state.assignLoading = false;
        state.assignStudents = action.payload;
      })
      .addCase(searchAssignStudents.rejected, (state, action) => {
        state.assignLoading = false;
        state.error = action.payload;
      })
      .addCase(assignStudentStoppage.fulfilled, (state, action) => {
        const { studentId, stoppageId, routeId, currentStoppage, message } = action.payload;
        state.assignStudents = state.assignStudents.map((st) =>
          st._id === studentId ? { ...st, stoppageId, routeId, currentStoppage } : st
        );
        state.success = message;
      })
      .addCase(assignStudentStoppage.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchVehiclePageData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVehiclePageData.fulfilled, (state, action) => {
        state.loading = false;
        state.recordsByResource.vehicles = action.payload.vehicles;
        state.recordsByResource.routes = action.payload.routes;
        state.assignOptions = {
          ...state.assignOptions,
          drivers: action.payload.drivers,
        };
      })
      .addCase(fetchVehiclePageData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(searchRouteSmsStudents.pending, (state) => {
        state.smsLoading = true;
        state.error = null;
      })
      .addCase(searchRouteSmsStudents.fulfilled, (state, action) => {
        state.smsLoading = false;
        state.smsStudents = action.payload;
      })
      .addCase(searchRouteSmsStudents.rejected, (state, action) => {
        state.smsLoading = false;
        state.error = action.payload;
      })
      .addCase(sendRouteStudentSms.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(sendRouteStudentSms.fulfilled, (state, action) => {
        state.saving = false;
        state.success = action.payload.message;
      })
      .addCase(sendRouteStudentSms.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(createTransport.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createTransport.fulfilled, (state, action) => {
        state.saving = false;
        const { resource, record, message } = action.payload;
        if (record) {
          if (state.resource === resource) {
            state.records.unshift(record);
          }
          const existing = state.recordsByResource[resource] || [];
          state.recordsByResource[resource] = [record, ...existing];
        }
        state.success = message;
      })
      .addCase(createTransport.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateTransport.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateTransport.fulfilled, (state, action) => {
        state.saving = false;
        const { resource, record: updated, message } = action.payload;
        if (updated?._id) {
          if (state.resource === resource) {
            state.records = state.records.map((record) => (record._id === updated._id ? updated : record));
          }
          const existing = state.recordsByResource[resource] || [];
          state.recordsByResource[resource] = existing.map((record) => (record._id === updated._id ? updated : record));
        }
        state.success = message;
      })
      .addCase(updateTransport.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteTransport.fulfilled, (state, action) => {
        const { resource, id, message } = action.payload;
        if (state.resource === resource) {
          state.records = state.records.filter((record) => record._id !== id);
        }
        const existing = state.recordsByResource[resource] || [];
        state.recordsByResource[resource] = existing.filter((record) => record._id !== id);
        state.success = message;
      })
      .addCase(deleteTransport.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearTransportNotice } = slice.actions;
export default slice.reducer;
