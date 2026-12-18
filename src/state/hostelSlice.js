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

export const fetchHostel = createAsyncThunk("hostel/fetch", async (arg, { rejectWithValue }) => {
  try {
    const resource = typeof arg === "string" ? arg : arg.resource;
    const params = typeof arg === "object" && arg?.params ? arg.params : undefined;
    const response = await axios.get(`${baseUrl}/hostel-resource/${resource}`, { ...config(), params });
    return { resource, records: response.data.data || [], summary: response.data.summary || {} };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load hostel records");
  }
});

export const fetchHostelRoomsPageData = createAsyncThunk(
  "hostel/fetchHostelRoomsPageData",
  async (_, { rejectWithValue }) => {
    try {
      const reqConfig = config();
      const [roomsRes, hostelsRes, roomTypesRes, staffRes] = await Promise.allSettled([
        axios.get(`${baseUrl}/hostel-resource/rooms`, reqConfig),
        axios.get(`${baseUrl}/hostel-resource/hostels`, { ...reqConfig, params: { status: "Active" } }),
        axios.get(`${baseUrl}/hostel-resource/room-type`, { ...reqConfig, params: { status: "Active" } }),
        axios.get(`${baseUrl}/human-resource/manage-staff`, { ...reqConfig, params: { status: "Active" } }),
      ]);

      const staffList = staffRes.status === "fulfilled" ? staffRes.value.data?.data || [] : [];
      const staff = staffList.map((s) => {
        const name = String(s.data?.name || "").trim();
        const username = String(s.data?.username || "").trim();
        return {
          _id: s._id,
          name,
          username,
          label: name && username ? `${name} (${username})` : name || username || "Staff",
        };
      });

      return {
        rooms: roomsRes.status === "fulfilled" ? roomsRes.value.data?.data || [] : [],
        hostels: hostelsRes.status === "fulfilled" ? hostelsRes.value.data?.data || [] : [],
        roomTypes: roomTypesRes.status === "fulfilled" ? roomTypesRes.value.data?.data || [] : [],
        staff,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load hostel rooms data");
    }
  }
);

export const fetchAssignFeeOptions = createAsyncThunk(
  "hostel/fetchAssignFeeOptions",
  async (_, { rejectWithValue }) => {
    try {
      const reqConfig = config();
      const [roomTypesRes, classesRes, sectionsRes] = await Promise.allSettled([
        axios.get(`${baseUrl}/hostel-resource/room-type`, { ...reqConfig, params: { status: "Active" } }),
        axios.get(`${baseUrl}/class/fetch-all`, reqConfig),
        axios.get(`${baseUrl}/sections`, reqConfig),
      ]);

      return {
        roomTypes: roomTypesRes.status === "fulfilled" ? roomTypesRes.value.data?.data || [] : [],
        classes: classesRes.status === "fulfilled" ? classesRes.value.data?.data || [] : [],
        sections: sectionsRes.status === "fulfilled" ? sectionsRes.value.data?.data || [] : [],
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load assign fee options");
    }
  }
);

export const searchAssignFeeStudents = createAsyncThunk(
  "hostel/searchAssignFeeStudents",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/hostel-resource/assign-fee/students`, {
        ...config(),
        params,
      });
      return response.data?.data || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to search students");
    }
  }
);

export const assignStudentHostelFee = createAsyncThunk(
  "hostel/assignStudentHostelFee",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/hostel-resource/assign-fee`, payload, config());
      return {
        studentId: payload.studentId,
        roomTypeId: payload.roomTypeId || "",
        roomTypeLabel: payload.roomTypeId ? `${payload.roomTypeName} (${payload.rent})` : "",
        message: response.data?.message || "Hostel room type updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to assign room type");
    }
  }
);

export const createHostel = createAsyncThunk("hostel/create", async ({ resource, data }, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/hostel-resource/${resource}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Saved successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to save hostel record");
  }
});

export const updateHostel = createAsyncThunk("hostel/update", async ({ resource, id, data }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${baseUrl}/hostel-resource/${resource}/${id}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Updated successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update hostel record");
  }
});

export const deleteHostel = createAsyncThunk("hostel/delete", async ({ resource, id }, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${baseUrl}/hostel-resource/${resource}/${id}`, config());
    return { resource, id, message: response.data.message || "Removed successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to remove hostel record");
  }
});

const slice = createSlice({
  name: "hostel",
  initialState: {
    resource: "",
    records: [],
    recordsByResource: {},
    summary: {},
    staff: [],
    assignFeeOptions: {
      classes: [],
      sections: [],
    },
    assignFeeStudents: [],
    assignFeeLoading: false,
    loading: false,
    saving: false,
    error: null,
    success: null,
  },
  reducers: {
    clearHostelNotice: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHostel.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHostel.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.recordsByResource[action.payload.resource] = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchHostel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchHostelRoomsPageData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHostelRoomsPageData.fulfilled, (state, action) => {
        state.loading = false;
        state.recordsByResource.rooms = action.payload.rooms;
        state.recordsByResource.hostels = action.payload.hostels;
        state.recordsByResource["room-type"] = action.payload.roomTypes;
        state.staff = action.payload.staff;
      })
      .addCase(fetchHostelRoomsPageData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAssignFeeOptions.fulfilled, (state, action) => {
        state.recordsByResource["room-type"] = action.payload.roomTypes;
        state.assignFeeOptions = {
          classes: action.payload.classes,
          sections: action.payload.sections,
        };
      })
      .addCase(searchAssignFeeStudents.pending, (state) => {
        state.assignFeeLoading = true;
        state.error = null;
      })
      .addCase(searchAssignFeeStudents.fulfilled, (state, action) => {
        state.assignFeeLoading = false;
        state.assignFeeStudents = action.payload;
      })
      .addCase(searchAssignFeeStudents.rejected, (state, action) => {
        state.assignFeeLoading = false;
        state.error = action.payload;
      })
      .addCase(assignStudentHostelFee.fulfilled, (state, action) => {
        const { studentId, roomTypeId, roomTypeLabel, message } = action.payload;
        state.assignFeeStudents = state.assignFeeStudents.map((st) =>
          st._id === studentId ? { ...st, roomTypeId, roomTypeLabel } : st
        );
        state.success = message;
      })
      .addCase(assignStudentHostelFee.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(createHostel.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createHostel.fulfilled, (state, action) => {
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
      .addCase(createHostel.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateHostel.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateHostel.fulfilled, (state, action) => {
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
      .addCase(updateHostel.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteHostel.fulfilled, (state, action) => {
        const { resource, id, message } = action.payload;
        if (state.resource === resource) {
          state.records = state.records.filter((record) => record._id !== id);
        }
        const existing = state.recordsByResource[resource] || [];
        state.recordsByResource[resource] = existing.filter((record) => record._id !== id);
        state.success = message;
      })
      .addCase(deleteHostel.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearHostelNotice } = slice.actions;
export default slice.reducer;
