import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = () => {
  const token = localStorage.getItem("token");
  return { headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } };
};

export const fetchAcademicContent = createAsyncThunk("academicContent/fetch", async (arg, { rejectWithValue }) => {
  try {
    const resource = typeof arg === "string" ? arg : arg.resource;
    const params = typeof arg === "object" && arg?.params ? arg.params : undefined;
    const response = await axios.get(`${baseUrl}/academic-content-resource/${resource}`, { ...config(), params });
    return { resource, records: response.data.data || [], summary: response.data.summary || {} };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load academic content records");
  }
});

const DEFAULT_ROLES = [
  "SUPERADMIN",
  "ADMIN",
  "TEACHER",
  "LIBRARIAN",
  "ACCOUNTANT",
  "EMPLOYEE",
  "DRIVER",
  "PARENT",
  "STUDENT",
];

export const fetchUploadContentOptions = createAsyncThunk(
  "academicContent/fetchUploadContentOptions",
  async (_, { rejectWithValue }) => {
    try {
      const reqConfig = config();
      const [contentTypesRes, classesRes, sectionsRes, staffOptionsRes] = await Promise.allSettled([
        axios.get(`${baseUrl}/academic-content-resource/content-types`, { ...reqConfig, params: { status: "Active" } }),
        axios.get(`${baseUrl}/class/fetch-all`, reqConfig),
        axios.get(`${baseUrl}/sections`, reqConfig),
        axios.get(`${baseUrl}/human-resource/add-staff/options`, reqConfig),
      ]);

      const hrRoles =
        staffOptionsRes.status === "fulfilled" ? staffOptionsRes.value.data?.data?.staffRoles || [] : [];
      const mergedRoles = Array.from(new Set([...DEFAULT_ROLES, ...hrRoles]));

      return {
        contentTypes: contentTypesRes.status === "fulfilled" ? contentTypesRes.value.data?.data || [] : [],
        classes: classesRes.status === "fulfilled" ? classesRes.value.data?.data || [] : [],
        sections: sectionsRes.status === "fulfilled" ? sectionsRes.value.data?.data || [] : [],
        roles: mergedRoles,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load upload content options");
    }
  }
);

export const createAcademicContent = createAsyncThunk("academicContent/create", async ({ resource, data }, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/academic-content-resource/${resource}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Saved successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to save academic content record");
  }
});

export const updateAcademicContent = createAsyncThunk("academicContent/update", async ({ resource, id, data }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${baseUrl}/academic-content-resource/${resource}/${id}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Updated successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update academic content record");
  }
});

export const deleteAcademicContent = createAsyncThunk("academicContent/delete", async ({ resource, id }, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${baseUrl}/academic-content-resource/${resource}/${id}`, config());
    return { resource, id, message: response.data.message || "Removed successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to remove academic content record");
  }
});

const slice = createSlice({
  name: "academicContent",
  initialState: {
    resource: "",
    records: [],
    recordsByResource: {},
    summary: {},
    options: {
      classes: [],
      sections: [],
      roles: DEFAULT_ROLES,
    },
    loading: false,
    saving: false,
    error: null,
    success: null,
  },
  reducers: {
    clearAcademicContentNotice: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAcademicContent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAcademicContent.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.recordsByResource[action.payload.resource] = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchAcademicContent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchUploadContentOptions.fulfilled, (state, action) => {
        state.recordsByResource["content-types"] = action.payload.contentTypes;
        state.options = {
          classes: action.payload.classes,
          sections: action.payload.sections,
          roles: action.payload.roles,
        };
      })
      .addCase(createAcademicContent.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createAcademicContent.fulfilled, (state, action) => {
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
      .addCase(createAcademicContent.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateAcademicContent.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateAcademicContent.fulfilled, (state, action) => {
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
      .addCase(updateAcademicContent.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteAcademicContent.fulfilled, (state, action) => {
        const { resource, id, message } = action.payload;
        if (state.resource === resource) {
          state.records = state.records.filter((record) => record._id !== id);
        }
        const existing = state.recordsByResource[resource] || [];
        state.recordsByResource[resource] = existing.filter((record) => record._id !== id);
        state.success = message;
      })
      .addCase(deleteAcademicContent.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearAcademicContentNotice } = slice.actions;
export default slice.reducer;
