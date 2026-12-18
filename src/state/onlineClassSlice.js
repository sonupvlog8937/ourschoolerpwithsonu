import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = () => {
  const token = localStorage.getItem("token");
  return { headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } };
};

export const fetchOnlineClass = createAsyncThunk("onlineClass/fetch", async (arg, { rejectWithValue }) => {
  try {
    const resource = typeof arg === "string" ? arg : arg.resource;
    const params = typeof arg === "object" && arg?.params ? arg.params : undefined;
    const response = await axios.get(`${baseUrl}/online-class-resource/${resource}`, { ...config(), params });
    return { resource, records: response.data.data || [], summary: response.data.summary || {} };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load online class records");
  }
});

export const fetchCourseOptions = createAsyncThunk("onlineClass/fetchCourseOptions", async (_, { rejectWithValue }) => {
  try {
    const reqConfig = config();
    const [subjectsRes, classesRes, sectionsRes, staffRes] = await Promise.allSettled([
      axios.get(`${baseUrl}/subject/fetch-all`, reqConfig),
      axios.get(`${baseUrl}/class/fetch-all`, reqConfig),
      axios.get(`${baseUrl}/sections`, reqConfig),
      axios.get(`${baseUrl}/human-resource/manage-staff`, { ...reqConfig, params: { status: "Active" } }),
    ]);

    const staffList = staffRes.status === "fulfilled" ? staffRes.value.data?.data || [] : [];
    const coordinators = staffList.map((staff) => {
      const username = String(staff.data?.username || "").trim();
      const name = String(staff.data?.name || "").trim();
      const label = username && name ? `${username}|${name}` : name || username || "Staff";
      return {
        _id: staff._id,
        name,
        username,
        label,
      };
    });

    return {
      subjects: subjectsRes.status === "fulfilled" ? subjectsRes.value.data?.data || [] : [],
      classes: classesRes.status === "fulfilled" ? classesRes.value.data?.data || [] : [],
      sections: sectionsRes.status === "fulfilled" ? sectionsRes.value.data?.data || [] : [],
      coordinators,
    };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load course options");
  }
});

export const createOnlineClass = createAsyncThunk("onlineClass/create", async ({ resource, data }, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/online-class-resource/${resource}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Saved successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to save online class record");
  }
});

export const updateOnlineClass = createAsyncThunk("onlineClass/update", async ({ resource, id, data }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${baseUrl}/online-class-resource/${resource}/${id}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Updated successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update online class record");
  }
});

export const deleteOnlineClass = createAsyncThunk("onlineClass/delete", async ({ resource, id }, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${baseUrl}/online-class-resource/${resource}/${id}`, config());
    return { resource, id, message: response.data.message || "Removed successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to remove online class record");
  }
});

const slice = createSlice({
  name: "onlineClass",
  initialState: {
    resource: "",
    records: [],
    recordsByResource: {},
    summary: {},
    summaryByResource: {},
    options: {
      subjects: [],
      classes: [],
      sections: [],
      coordinators: [],
    },
    loading: false,
    saving: false,
    error: null,
    success: null,
  },
  reducers: {
    clearOnlineClassNotice: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOnlineClass.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOnlineClass.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.recordsByResource[action.payload.resource] = action.payload.records;
        state.summary = action.payload.summary;
        state.summaryByResource[action.payload.resource] = action.payload.summary;
      })
      .addCase(fetchOnlineClass.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchCourseOptions.fulfilled, (state, action) => {
        state.options = action.payload;
      })
      .addCase(createOnlineClass.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createOnlineClass.fulfilled, (state, action) => {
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
      .addCase(createOnlineClass.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateOnlineClass.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateOnlineClass.fulfilled, (state, action) => {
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
      .addCase(updateOnlineClass.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteOnlineClass.fulfilled, (state, action) => {
        const { resource, id, message } = action.payload;
        if (state.resource === resource) {
          state.records = state.records.filter((record) => record._id !== id);
        }
        const existing = state.recordsByResource[resource] || [];
        state.recordsByResource[resource] = existing.filter((record) => record._id !== id);
        state.success = message;
      })
      .addCase(deleteOnlineClass.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearOnlineClassNotice } = slice.actions;
export default slice.reducer;
