import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const requestConfig = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
    },
  };
};

const getErrorMessage = (error, fallback) => error.response?.data?.message || fallback;

export const fetchCommunicateHomeworkOptions = createAsyncThunk(
  "homework/fetchOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/homework/communicate/options`, requestConfig());
      return response.data.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to load homework options."));
    }
  }
);

export const fetchCommunicateHomeworks = createAsyncThunk(
  "homework/fetchList",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams(
        Object.entries(filters).filter(([, value]) => value).map(([key, value]) => [key, String(value)])
      );
      const query = params.toString();
      const response = await axios.get(
        `${baseUrl}/homework/communicate/list${query ? `?${query}` : ""}`,
        requestConfig()
      );
      return response.data.data || [];
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to load homework."));
    }
  }
);

export const fetchCommunicateHomeworkById = createAsyncThunk(
  "homework/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/homework/communicate/${id}`, requestConfig());
      return response.data.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to load homework details."));
    }
  }
);

export const createCommunicateHomework = createAsyncThunk(
  "homework/create",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/homework/communicate`, formData, requestConfig());
      return { record: response.data.data, message: response.data.message };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to create homework."));
    }
  }
);

export const updateCommunicateHomework = createAsyncThunk(
  "homework/update",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${baseUrl}/homework/communicate/${id}`, formData, requestConfig());
      return { record: response.data.data, message: response.data.message };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to update homework."));
    }
  }
);

export const deleteCommunicateHomework = createAsyncThunk(
  "homework/delete",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.delete(`${baseUrl}/homework/communicate/${id}`, requestConfig());
      return { id, message: response.data.message };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Unable to delete homework."));
    }
  }
);

const homeworkSlice = createSlice({
  name: "homework",
  initialState: {
    options: { classes: [], sections: [], subjects: [], teachers: [] },
    records: [],
    current: null,
    loading: false,
    loadingOptions: false,
    loadingCurrent: false,
    saving: false,
    deletingId: null,
    error: "",
    success: "",
  },
  reducers: {
    clearHomeworkNotice(state) {
      state.error = "";
      state.success = "";
    },
    clearCurrentHomework(state) {
      state.current = null;
      state.loadingCurrent = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCommunicateHomeworkOptions.pending, (state) => {
        state.loadingOptions = true;
        state.error = "";
      })
      .addCase(fetchCommunicateHomeworkOptions.fulfilled, (state, action) => {
        state.loadingOptions = false;
        state.options = action.payload || { classes: [], sections: [], subjects: [], teachers: [] };
      })
      .addCase(fetchCommunicateHomeworkOptions.rejected, (state, action) => {
        state.loadingOptions = false;
        state.error = action.payload || action.error.message || "Unable to load homework options.";
      })
      .addCase(fetchCommunicateHomeworks.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchCommunicateHomeworks.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload;
      })
      .addCase(fetchCommunicateHomeworks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message || "Unable to load homework.";
      })
      .addCase(fetchCommunicateHomeworkById.pending, (state) => {
        state.loadingCurrent = true;
        state.current = null;
        state.error = "";
      })
      .addCase(fetchCommunicateHomeworkById.fulfilled, (state, action) => {
        state.loadingCurrent = false;
        state.current = action.payload;
      })
      .addCase(fetchCommunicateHomeworkById.rejected, (state, action) => {
        state.loadingCurrent = false;
        state.error = action.payload || action.error.message || "Unable to load homework details.";
      })
      .addCase(createCommunicateHomework.pending, (state) => {
        state.saving = true;
        state.error = "";
        state.success = "";
      })
      .addCase(createCommunicateHomework.fulfilled, (state, action) => {
        state.saving = false;
        state.success = action.payload.message || "Homework created successfully.";
      })
      .addCase(createCommunicateHomework.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload || action.error.message || "Unable to create homework.";
      })
      .addCase(updateCommunicateHomework.pending, (state) => {
        state.saving = true;
        state.error = "";
        state.success = "";
      })
      .addCase(updateCommunicateHomework.fulfilled, (state, action) => {
        state.saving = false;
        state.success = action.payload.message || "Homework updated successfully.";
      })
      .addCase(updateCommunicateHomework.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload || action.error.message || "Unable to update homework.";
      })
      .addCase(deleteCommunicateHomework.pending, (state, action) => {
        state.deletingId = action.meta.arg;
        state.error = "";
        state.success = "";
      })
      .addCase(deleteCommunicateHomework.fulfilled, (state, action) => {
        state.deletingId = null;
        state.records = state.records.filter((record) => record._id !== action.payload.id);
        state.success = action.payload.message || "Homework deleted successfully.";
      })
      .addCase(deleteCommunicateHomework.rejected, (state, action) => {
        state.deletingId = null;
        state.error = action.payload || action.error.message || "Unable to delete homework.";
      });
  },
});

export const { clearHomeworkNotice, clearCurrentHomework } = homeworkSlice.actions;
export default homeworkSlice.reducer;
