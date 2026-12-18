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

export const fetchCurriculumPlanning = createAsyncThunk("curriculumPlanning/fetch", async (arg, { rejectWithValue }) => {
  try {
    const resource = typeof arg === "string" ? arg : arg.resource;
    const params = typeof arg === "object" && arg?.params ? arg.params : undefined;
    const response = await axios.get(`${baseUrl}/curriculum-planning/${resource}`, { ...config(), params });
    return { resource, records: response.data.data || [], summary: response.data.summary || {} };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load curriculum planning records");
  }
});

export const fetchCurriculumMapOptions = createAsyncThunk("curriculumPlanning/fetchMapOptions", async (_, { rejectWithValue }) => {
  try {
    const reqConfig = config();
    const [classesRes, sectionsRes, subjectsRes, frameworksRes] = await Promise.allSettled([
      axios.get(`${baseUrl}/class/fetch-all`, reqConfig),
      axios.get(`${baseUrl}/sections`, reqConfig),
      axios.get(`${baseUrl}/subject/fetch-all`, reqConfig),
      axios.get(`${baseUrl}/curriculum-planning/frameworks`, reqConfig),
    ]);

    return {
      classes: classesRes.status === "fulfilled" ? classesRes.value.data?.data || [] : [],
      sections: sectionsRes.status === "fulfilled" ? sectionsRes.value.data?.data || [] : [],
      subjects: subjectsRes.status === "fulfilled" ? subjectsRes.value.data?.data || [] : [],
      frameworks: frameworksRes.status === "fulfilled" ? frameworksRes.value.data?.data || [] : [],
    };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load curriculum map options");
  }
});

export const createCurriculumPlanning = createAsyncThunk("curriculumPlanning/create", async ({ resource, data }, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/curriculum-planning/${resource}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Saved successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to save curriculum record");
  }
});

export const updateCurriculumPlanning = createAsyncThunk("curriculumPlanning/update", async ({ resource, id, data }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${baseUrl}/curriculum-planning/${resource}/${id}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Updated successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update curriculum record");
  }
});

export const deleteCurriculumPlanning = createAsyncThunk("curriculumPlanning/delete", async ({ resource, id }, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${baseUrl}/curriculum-planning/${resource}/${id}`, config());
    return { resource, id, message: response.data.message || "Removed successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to remove curriculum record");
  }
});

const slice = createSlice({
  name: "curriculumPlanning",
  initialState: {
    resource: "",
    records: [],
    recordsByResource: {},
    summary: {},
    summaryByResource: {},
    options: {
      classes: [],
      sections: [],
      subjects: [],
    },
    optionsLoading: false,
    loading: false,
    saving: false,
    error: null,
    success: null,
  },
  reducers: {
    clearCurriculumPlanningNotice: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurriculumPlanning.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCurriculumPlanning.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.recordsByResource[action.payload.resource] = action.payload.records;
        state.summary = action.payload.summary;
        state.summaryByResource[action.payload.resource] = action.payload.summary;
      })
      .addCase(fetchCurriculumPlanning.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchCurriculumMapOptions.pending, (state) => {
        state.optionsLoading = true;
      })
      .addCase(fetchCurriculumMapOptions.fulfilled, (state, action) => {
        state.optionsLoading = false;
        state.options = {
          classes: action.payload.classes,
          sections: action.payload.sections,
          subjects: action.payload.subjects,
        };
        state.recordsByResource.frameworks = action.payload.frameworks;
      })
      .addCase(fetchCurriculumMapOptions.rejected, (state) => {
        state.optionsLoading = false;
      })
      .addCase(createCurriculumPlanning.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createCurriculumPlanning.fulfilled, (state, action) => {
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
      .addCase(createCurriculumPlanning.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateCurriculumPlanning.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateCurriculumPlanning.fulfilled, (state, action) => {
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
      .addCase(updateCurriculumPlanning.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteCurriculumPlanning.fulfilled, (state, action) => {
        const { resource, id, message } = action.payload;
        if (state.resource === resource) {
          state.records = state.records.filter((record) => record._id !== id);
        }
        const existing = state.recordsByResource[resource] || [];
        state.recordsByResource[resource] = existing.filter((record) => record._id !== id);
        state.success = message;
      })
      .addCase(deleteCurriculumPlanning.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearCurriculumPlanningNotice } = slice.actions;
export default slice.reducer;
