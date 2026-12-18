import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = () => {
  const token = localStorage.getItem("token");
  return { headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } };
};

export const fetchLibraryResource = createAsyncThunk("libraryResource/fetch", async (arg, { rejectWithValue }) => {
  try {
    const resource = typeof arg === "string" ? arg : arg.resource;
    const params = typeof arg === "object" && arg?.params ? arg.params : undefined;
    const response = await axios.get(`${baseUrl}/library-resource/${resource}`, { ...config(), params });
    return { resource, records: response.data.data || [], summary: response.data.summary || {} };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load library records");
  }
});

export const fetchIssueLogPageData = createAsyncThunk(
  "libraryResource/fetchIssueLogPageData",
  async (_, { rejectWithValue }) => {
    try {
      const reqConfig = config();
      const [logsRes, optionsRes] = await Promise.allSettled([
        axios.get(`${baseUrl}/library-resource/issue-logs`, reqConfig),
        axios.get(`${baseUrl}/library-resource/issue-logs/options`, reqConfig),
      ]);

      const optionsData = optionsRes.status === "fulfilled" ? optionsRes.value.data?.data || {} : {};
      return {
        logs: logsRes.status === "fulfilled" ? logsRes.value.data?.data || [] : [],
        books: optionsData.books || [],
        members: optionsData.members || [],
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load issue logs");
    }
  }
);

export const createLibraryResource = createAsyncThunk("libraryResource/create", async ({ resource, data }, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/library-resource/${resource}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Saved successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to save library record");
  }
});

export const updateLibraryResource = createAsyncThunk("libraryResource/update", async ({ resource, id, data }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${baseUrl}/library-resource/${resource}/${id}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Updated successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update library record");
  }
});

export const deleteLibraryResource = createAsyncThunk("libraryResource/delete", async ({ resource, id }, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${baseUrl}/library-resource/${resource}/${id}`, config());
    return { resource, id, message: response.data.message || "Removed successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to remove library record");
  }
});

const slice = createSlice({
  name: "libraryResource",
  initialState: {
    resource: "",
    records: [],
    recordsByResource: {},
    summary: {},
    issueOptions: {
      books: [],
      members: [],
    },
    loading: false,
    saving: false,
    error: null,
    success: null,
  },
  reducers: {
    clearLibraryResourceNotice: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLibraryResource.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLibraryResource.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.recordsByResource[action.payload.resource] = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchLibraryResource.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchIssueLogPageData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIssueLogPageData.fulfilled, (state, action) => {
        state.loading = false;
        state.recordsByResource["issue-logs"] = action.payload.logs;
        state.recordsByResource["book-list"] = action.payload.books;
        state.issueOptions = {
          books: action.payload.books,
          members: action.payload.members,
        };
      })
      .addCase(fetchIssueLogPageData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createLibraryResource.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createLibraryResource.fulfilled, (state, action) => {
        state.saving = false;
        const { resource, record, message } = action.payload;
        if (record) {
          const upsert = (list) => {
            const exists = list.some((item) => item._id === record._id);
            return exists ? list.map((item) => (item._id === record._id ? record : item)) : [record, ...list];
          };
          if (state.resource === resource) {
            state.records = upsert(state.records);
          }
          state.recordsByResource[resource] = upsert(state.recordsByResource[resource] || []);
        }
        state.success = message;
      })
      .addCase(createLibraryResource.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateLibraryResource.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateLibraryResource.fulfilled, (state, action) => {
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
      .addCase(updateLibraryResource.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteLibraryResource.fulfilled, (state, action) => {
        const { resource, id, message } = action.payload;
        if (state.resource === resource) {
          state.records = state.records.filter((record) => record._id !== id);
        }
        const existing = state.recordsByResource[resource] || [];
        state.recordsByResource[resource] = existing.filter((record) => record._id !== id);
        state.success = message;
      })
      .addCase(deleteLibraryResource.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearLibraryResourceNotice } = slice.actions;
export default slice.reducer;
