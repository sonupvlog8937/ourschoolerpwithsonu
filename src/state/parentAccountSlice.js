import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = (params) => {
  const token = localStorage.getItem("token");
  return {
    headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` },
    ...(params ? { params } : {}),
  };
};

export const fetchParentAccount = createAsyncThunk(
  "parentAccount/fetch",
  async (resource, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/parent-account-resource/${resource}`, config());
      return { resource, records: response.data.data || [] };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load parent account records");
    }
  }
);

export const createParentAccount = createAsyncThunk(
  "parentAccount/create",
  async ({ resource, data }, { rejectWithValue }) => {
    try {
      return (await axios.post(`${baseUrl}/parent-account-resource/${resource}`, data, config())).data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to save parent account record");
    }
  }
);

export const deleteParentAccount = createAsyncThunk(
  "parentAccount/delete",
  async ({ resource, id }, { rejectWithValue }) => {
    try {
      await axios.delete(`${baseUrl}/parent-account-resource/${resource}/${id}`, config());
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to remove parent account record");
    }
  }
);

export const lookupParentStudent = createAsyncThunk(
  "parentAccount/lookup",
  async (username, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/parent-account-resource/lookup`,
        config({ username })
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to look up student");
    }
  }
);

export const manageParentAccount = createAsyncThunk(
  "parentAccount/manage",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${baseUrl}/parent-account-resource/manage`,
        payload,
        config()
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to save parent account");
    }
  }
);

const slice = createSlice({
  name: "parentAccount",
  initialState: {
    resource: "",
    records: [],
    loading: false,
    saving: false,
    error: null,
    success: null,
    lookupResult: null,
    lookupLoading: false,
  },
  reducers: {
    clearParentAccountNotice: (state) => {
      state.error = null;
      state.success = null;
    },
    clearLookupResult: (state) => {
      state.lookupResult = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchParentAccount.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchParentAccount.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
      })
      .addCase(fetchParentAccount.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createParentAccount.pending, (state) => {
        state.saving = true;
      })
      .addCase(createParentAccount.fulfilled, (state, action) => {
        state.saving = false;
        state.records.unshift(action.payload);
        state.success = "Saved successfully";
      })
      .addCase(createParentAccount.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteParentAccount.fulfilled, (state, action) => {
        state.records = state.records.filter((record) => record._id !== action.payload);
        state.success = "Removed successfully";
      })
      .addCase(deleteParentAccount.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(lookupParentStudent.pending, (state) => {
        state.lookupLoading = true;
        state.error = null;
      })
      .addCase(lookupParentStudent.fulfilled, (state, action) => {
        state.lookupLoading = false;
        state.lookupResult = action.payload;
      })
      .addCase(lookupParentStudent.rejected, (state, action) => {
        state.lookupLoading = false;
        state.lookupResult = null;
        state.error = action.payload;
      })
      .addCase(manageParentAccount.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(manageParentAccount.fulfilled, (state, action) => {
        state.saving = false;
        if (state.lookupResult && action.payload?.data) {
          state.lookupResult = {
            ...state.lookupResult,
            parentAccount: action.payload.data,
          };
        }
        state.success = action.payload?.message || "Parent account updated";
      })
      .addCase(manageParentAccount.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      });
  },
});

export const { clearParentAccountNotice, clearLookupResult } = slice.actions;
export default slice.reducer;
