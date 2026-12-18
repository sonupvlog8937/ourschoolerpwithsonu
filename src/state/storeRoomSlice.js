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

export const fetchStoreRoom = createAsyncThunk("storeRoom/fetch", async (arg, { rejectWithValue }) => {
  try {
    const resource = typeof arg === "string" ? arg : arg?.resource || "rooms";
    const search = typeof arg === "object" && arg?.search ? `?search=${encodeURIComponent(arg.search)}` : "";
    const response = await axios.get(`${baseUrl}/store-room/${resource}${search}`, config());
    return { resource, records: response.data.data || [], summary: response.data.summary || {} };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load store room records");
  }
});

export const fetchStoreRoomDashboard = createAsyncThunk(
  "storeRoom/fetchDashboard",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/store-room/dashboard`, config());
      return response.data.data || {};
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load store room dashboard");
    }
  }
);

export const fetchStoreRoomUsers = createAsyncThunk(
  "storeRoom/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/store-room/rooms/users`, config());
      return response.data.data || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load users");
    }
  }
);

export const updateStoreRoom = createAsyncThunk(
  "storeRoom/update",
  async ({ resource, id, data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${baseUrl}/store-room/${resource}/${id}`, data, config());
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update store room record");
    }
  }
);

export const updateRoomStatus = createAsyncThunk(
  "storeRoom/updateRoomStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${baseUrl}/store-room/rooms/${id}/status`, { status }, config());
      return {
        record: response.data.data,
        message: response.data.message || "Room status updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update room status");
    }
  }
);

export const fetchStoreItemOptions = createAsyncThunk(
  "storeRoom/fetchItemOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/store-room/items/options`, config());
      return response.data.data || { categories: [], units: [] };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load item options");
    }
  }
);

export const updateItemStatus = createAsyncThunk(
  "storeRoom/updateItemStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${baseUrl}/store-room/items/${id}/status`, { status }, config());
      return {
        record: response.data.data,
        message: response.data.message || "Item status updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update item status");
    }
  }
);

export const fetchCurrentStock = createAsyncThunk(
  "storeRoom/fetchCurrentStock",
  async ({ search = "", room = "", lowOnly = false } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (room) params.set("room", room);
      if (lowOnly) params.set("lowOnly", "true");
      const qs = params.toString();
      const response = await axios.get(`${baseUrl}/store-room/current-stock${qs ? `?${qs}` : ""}`, config());
      return {
        records: response.data.data || [],
        rooms: response.data.rooms || [],
        summary: response.data.summary || {},
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load current stock");
    }
  }
);

export const fetchStockTransactions = createAsyncThunk(
  "storeRoom/fetchTransactions",
  async ({ search = "", type = "", room = "", item = "", startDate = "", endDate = "" } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (type) params.set("type", type);
      if (room) params.set("room", room);
      if (item) params.set("item", item);
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      const qs = params.toString();
      const response = await axios.get(`${baseUrl}/store-room/transactions${qs ? `?${qs}` : ""}`, config());
      return {
        records: response.data.data || [],
        rooms: response.data.rooms || [],
        items: response.data.items || [],
        summary: response.data.summary || {},
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load stock transactions");
    }
  }
);

export const recordStockTransaction = createAsyncThunk(
  "storeRoom/recordTransaction",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/store-room/transactions/record`, payload, config());
      return {
        record: response.data.data,
        message: response.data.message || "Transaction recorded",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to record transaction");
    }
  }
);

export const createStoreRoom = createAsyncThunk("storeRoom/create", async ({ resource, data }, { rejectWithValue }) => {
  try {
    return (await axios.post(`${baseUrl}/store-room/${resource}`, data, config())).data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to save store room record");
  }
});

export const deleteStoreRoom = createAsyncThunk("storeRoom/delete", async ({ resource, id }, { rejectWithValue }) => {
  try {
    await axios.delete(`${baseUrl}/store-room/${resource}/${id}`, config());
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to remove store room record");
  }
});

const slice = createSlice({
  name: "storeRoom",
  initialState: {
    resource: "",
    records: [],
    summary: {},
    dashboardData: null,
    loadingDashboard: false,
    roomUsers: [],
    itemOptions: { categories: [], units: [] },
    stockRooms: [],
    stockItems: [],
    loading: false,
    saving: false,
    error: null,
    success: null,
  },
  reducers: {
    clearStoreRoomNotice: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStoreRoom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStoreRoom.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchStoreRoom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createStoreRoom.pending, (state) => {
        state.saving = true;
      })
      .addCase(createStoreRoom.fulfilled, (state, action) => {
        state.saving = false;
        state.records.unshift(action.payload);
        state.success = "Saved successfully";
      })
      .addCase(createStoreRoom.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteStoreRoom.fulfilled, (state, action) => {
        state.records = state.records.filter((record) => record._id !== action.payload);
        state.success = "Removed successfully";
      })
      .addCase(deleteStoreRoom.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchStoreRoomDashboard.pending, (state) => {
        state.loadingDashboard = true;
        state.error = null;
      })
      .addCase(fetchStoreRoomDashboard.fulfilled, (state, action) => {
        state.loadingDashboard = false;
        state.dashboardData = action.payload;
      })
      .addCase(fetchStoreRoomDashboard.rejected, (state, action) => {
        state.loadingDashboard = false;
        state.error = action.payload;
      })
      .addCase(fetchStoreRoomUsers.fulfilled, (state, action) => {
        state.roomUsers = action.payload;
      })
      .addCase(updateStoreRoom.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateStoreRoom.fulfilled, (state, action) => {
        state.saving = false;
        const updated = action.payload;
        if (updated?._id) {
          const idx = state.records.findIndex((r) => r._id === updated._id);
          if (idx >= 0) state.records[idx] = updated;
        }
        state.success = "Updated successfully";
      })
      .addCase(updateStoreRoom.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateRoomStatus.fulfilled, (state, action) => {
        const updated = action.payload.record;
        if (updated?._id) {
          const idx = state.records.findIndex((r) => r._id === updated._id);
          if (idx >= 0) state.records[idx] = updated;
        }
        state.success = action.payload.message;
      })
      .addCase(updateRoomStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchStoreItemOptions.fulfilled, (state, action) => {
        state.itemOptions = action.payload;
      })
      .addCase(updateItemStatus.fulfilled, (state, action) => {
        const updated = action.payload.record;
        if (updated?._id) {
          const idx = state.records.findIndex((r) => r._id === updated._id);
          if (idx >= 0) state.records[idx] = updated;
        }
        state.success = action.payload.message;
      })
      .addCase(updateItemStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchCurrentStock.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCurrentStock.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = "current-stock";
        state.records = action.payload.records;
        state.stockRooms = action.payload.rooms;
        state.summary = action.payload.summary;
      })
      .addCase(fetchCurrentStock.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchStockTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStockTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = "transactions";
        state.records = action.payload.records;
        state.stockRooms = action.payload.rooms;
        state.stockItems = action.payload.items;
        state.summary = action.payload.summary;
      })
      .addCase(fetchStockTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(recordStockTransaction.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(recordStockTransaction.fulfilled, (state, action) => {
        state.saving = false;
        if (action.payload.record) {
          state.records.unshift(action.payload.record);
        }
        state.success = action.payload.message;
      })
      .addCase(recordStockTransaction.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      });
  },
});

export const { clearStoreRoomNotice } = slice.actions;
export default slice.reducer;
