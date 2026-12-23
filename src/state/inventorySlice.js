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

export const fetchInventory = createAsyncThunk("inventory/fetch", async (arg, { rejectWithValue }) => {
  try {
    const resource = typeof arg === "string" ? arg : arg?.resource || "item-category";
    const params = new URLSearchParams();
    if (typeof arg === "object" && arg?.status) params.set("status", arg.status);
    if (typeof arg === "object" && arg?.search) params.set("search", arg.search);
    if (typeof arg === "object" && arg?.startDate) params.set("startDate", arg.startDate);
    if (typeof arg === "object" && arg?.endDate) params.set("endDate", arg.endDate);
    if (typeof arg === "object" && arg?.username) params.set("username", arg.username);
    if (typeof arg === "object" && arg?.className) params.set("className", arg.className);
    if (typeof arg === "object" && arg?.section) params.set("section", arg.section);
    if (typeof arg === "object" && arg?.rollNo) params.set("rollNo", arg.rollNo);
    if (typeof arg === "object" && arg?.admissionNo) params.set("admissionNo", arg.admissionNo);
    if (typeof arg === "object" && arg?.studentName) params.set("studentName", arg.studentName);
    if (typeof arg === "object" && arg?.invoiceNo) params.set("invoiceNo", arg.invoiceNo);
    const qs = params.toString();
    const response = await axios.get(`${baseUrl}/inventory/${resource}${qs ? `?${qs}` : ""}`, config());
    return { resource, records: response.data.data || [], summary: response.data.summary || {} };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load inventory records");
  }
});

export const updateInventory = createAsyncThunk(
  "inventory/update",
  async ({ resource, id, data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${baseUrl}/inventory/${resource}/${id}`, data, config());
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update inventory record");
    }
  }
);

export const updateItemCategoryStatus = createAsyncThunk(
  "inventory/updateItemCategoryStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${baseUrl}/inventory/item-category/${id}/status`, { status }, config());
      return {
        record: response.data.data,
        message: response.data.message || "Status updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update category status");
    }
  }
);

export const fetchAddItemOptions = createAsyncThunk(
  "inventory/fetchAddItemOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/inventory/add-item/options`, config());
      return response.data.data || { categories: [] };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load item options");
    }
  }
);

export const updateAddItemStatus = createAsyncThunk(
  "inventory/updateAddItemStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${baseUrl}/inventory/add-item/${id}/status`, { status }, config());
      return {
        record: response.data.data,
        message: response.data.message || "Status updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update item status");
    }
  }
);

export const fetchItemBundleOptions = createAsyncThunk(
  "inventory/fetchItemBundleOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/inventory/item-bundle/options`, config());
      return response.data.data || { items: [] };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load items");
    }
  }
);

export const updateSupplierStatus = createAsyncThunk(
  "inventory/updateSupplierStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${baseUrl}/inventory/supplier-list/${id}/status`, { status }, config());
      return {
        record: response.data.data,
        message: response.data.message || "Status updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update supplier status");
    }
  }
);

export const fetchPurchaseOptions = createAsyncThunk(
  "inventory/fetchPurchaseOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/inventory/purchase/options`, config());
      return response.data.data || { suppliers: [], items: [] };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load purchase options");
    }
  }
);

export const updatePurchaseStatus = createAsyncThunk(
  "inventory/updatePurchaseStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${baseUrl}/inventory/purchase/${id}/status`, { status }, config());
      return {
        record: response.data.data,
        message: response.data.message || "Status updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update purchase status");
    }
  }
);

export const fetchSellOptions = createAsyncThunk("inventory/fetchSellOptions", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/inventory/sell/options`, config());
    return response.data.data || { classes: [], sections: [], bundles: [], items: [] };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load sell options");
  }
});

export const searchSellStudents = createAsyncThunk("inventory/searchSellStudents", async (q, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/inventory/sell/students/search`, {
      ...config(),
      params: { q },
    });
    return response.data.data || [];
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to search students");
  }
});

export const recordSellPayment = createAsyncThunk(
  "inventory/recordSellPayment",
  async ({ id, amount, paymentMethod, transactionNo, date }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${baseUrl}/inventory/sell/${id}/payment`,
        { amount, paymentMethod, transactionNo, date },
        config()
      );
      return {
        record: response.data.data,
        message: response.data.message || "Payment recorded successfully",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to record payment");
    }
  }
);

export const fetchSellCollectionReport = createAsyncThunk(
  "inventory/fetchSellCollectionReport",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.set("startDate", filters.startDate);
      if (filters.endDate) params.set("endDate", filters.endDate);
      if (filters.username) params.set("username", filters.username);
      if (filters.className) params.set("className", filters.className);
      if (filters.section) params.set("section", filters.section);
      if (filters.rollNo) params.set("rollNo", filters.rollNo);
      if (filters.admissionNo) params.set("admissionNo", filters.admissionNo);
      if (filters.studentName) params.set("studentName", filters.studentName);
      const qs = params.toString();
      const response = await axios.get(
        `${baseUrl}/inventory/sell-collection/report${qs ? `?${qs}` : ""}`,
        config()
      );
      return {
        records: response.data.data || [],
        summary: response.data.summary || { cashPaid: 0, upiPaid: 0, chequePaid: 0, grandTotal: 0 },
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load sell collection report");
    }
  }
);

export const fetchItemReceiveSellReport = createAsyncThunk(
  "inventory/fetchItemReceiveSellReport",
  async ({ startDate = "", endDate = "", transactionType = "Sell" } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      if (transactionType) params.set("transactionType", transactionType);
      const qs = params.toString();
      const response = await axios.get(
        `${baseUrl}/inventory/item-receive-sell/report${qs ? `?${qs}` : ""}`,
        config()
      );
      return (
        response.data.data || {
          detailed: [],
          itemSummary: [],
          grandTotal: { totalQuantity: 0, totalValue: 0, recordCount: 0 },
        }
      );
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load item receive sell report");
    }
  }
);

export const createInventory = createAsyncThunk("inventory/create", async ({ resource, data }, { rejectWithValue }) => {
  try {
    return (await axios.post(`${baseUrl}/inventory/${resource}`, data, config())).data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to save inventory record");
  }
});

export const deleteInventory = createAsyncThunk("inventory/delete", async ({ resource, id }, { rejectWithValue }) => {
  try {
    await axios.delete(`${baseUrl}/inventory/${resource}/${id}`, config());
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to remove inventory record");
  }
});

const slice = createSlice({
  name: "inventory",
  initialState: {
    resource: "",
    records: [],
    summary: {},
    addItemOptions: { categories: [] },
    itemBundleOptions: { items: [] },
    purchaseOptions: { suppliers: [], items: [] },
    sellOptions: { classes: [], sections: [], bundles: [], items: [] },
    sellStudents: [],
    searchingSellStudents: false,
    sellCollectionRecords: [],
    sellCollectionSummary: { cashPaid: 0, upiPaid: 0, chequePaid: 0, grandTotal: 0 },
    sellCollectionLoading: false,
    itemReceiveSellReport: {
      detailed: [],
      itemSummary: [],
      grandTotal: { totalQuantity: 0, totalValue: 0, recordCount: 0 },
    },
    itemReceiveSellLoading: false,
    loading: false,
    saving: false,
    error: null,
    success: null,
  },
  reducers: {
    clearInventoryNotice: (state) => {
      state.error = null;
      state.success = null;
    },
    clearSellStudents: (state) => {
      state.sellStudents = [];
    },
    clearSellCollectionReport: (state) => {
      state.sellCollectionRecords = [];
      state.sellCollectionSummary = { cashPaid: 0, upiPaid: 0, chequePaid: 0, grandTotal: 0 };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInventory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInventory.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchInventory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createInventory.pending, (state) => {
        state.saving = true;
      })
      .addCase(createInventory.fulfilled, (state, action) => {
        state.saving = false;
        state.records.unshift(action.payload);
        state.success = "Saved successfully";
      })
      .addCase(createInventory.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteInventory.fulfilled, (state, action) => {
        state.records = state.records.filter((record) => record._id !== action.payload);
        state.success = "Removed successfully";
      })
      .addCase(deleteInventory.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateInventory.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateInventory.fulfilled, (state, action) => {
        state.saving = false;
        const updated = action.payload;
        if (updated?._id) {
          const idx = state.records.findIndex((r) => r._id === updated._id);
          if (idx >= 0) state.records[idx] = updated;
        }
        state.success = "Updated successfully";
      })
      .addCase(updateInventory.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateItemCategoryStatus.fulfilled, (state, action) => {
        const updated = action.payload.record;
        if (updated?._id) {
          state.records = state.records.filter((r) => r._id !== updated._id);
        }
        state.success = action.payload.message;
      })
      .addCase(updateItemCategoryStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchAddItemOptions.fulfilled, (state, action) => {
        state.addItemOptions = action.payload;
      })
      .addCase(updateAddItemStatus.fulfilled, (state, action) => {
        const updated = action.payload.record;
        if (updated?._id) {
          state.records = state.records.filter((r) => r._id !== updated._id);
        }
        state.success = action.payload.message;
      })
      .addCase(updateAddItemStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchItemBundleOptions.fulfilled, (state, action) => {
        state.itemBundleOptions = action.payload;
      })
      .addCase(updateSupplierStatus.fulfilled, (state, action) => {
        const updated = action.payload.record;
        if (updated?._id) {
          state.records = state.records.filter((r) => r._id !== updated._id);
        }
        state.success = action.payload.message;
      })
      .addCase(updateSupplierStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchPurchaseOptions.fulfilled, (state, action) => {
        state.purchaseOptions = action.payload;
      })
      .addCase(updatePurchaseStatus.fulfilled, (state, action) => {
        const updated = action.payload.record;
        if (updated?._id) {
          state.records = state.records.filter((r) => r._id !== updated._id);
        }
        state.success = action.payload.message;
      })
      .addCase(updatePurchaseStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchSellOptions.fulfilled, (state, action) => {
        state.sellOptions = action.payload || { classes: [], sections: [], bundles: [], items: [] };
      })
      .addCase(searchSellStudents.pending, (state) => {
        state.searchingSellStudents = true;
      })
      .addCase(searchSellStudents.fulfilled, (state, action) => {
        state.searchingSellStudents = false;
        state.sellStudents = action.payload || [];
      })
      .addCase(searchSellStudents.rejected, (state) => {
        state.searchingSellStudents = false;
        state.sellStudents = [];
      })
      .addCase(recordSellPayment.pending, (state) => {
        state.saving = true;
      })
      .addCase(recordSellPayment.fulfilled, (state, action) => {
        state.saving = false;
        const updated = action.payload.record;
        if (updated?._id) {
          state.records = state.records.map((r) => (r._id === updated._id ? updated : r));
        }
        state.success = action.payload.message;
      })
      .addCase(recordSellPayment.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(fetchSellCollectionReport.pending, (state) => {
        state.sellCollectionLoading = true;
        state.error = null;
      })
      .addCase(fetchSellCollectionReport.fulfilled, (state, action) => {
        state.sellCollectionLoading = false;
        state.sellCollectionRecords = action.payload.records;
        state.sellCollectionSummary = action.payload.summary;
      })
      .addCase(fetchSellCollectionReport.rejected, (state, action) => {
        state.sellCollectionLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchItemReceiveSellReport.pending, (state) => {
        state.itemReceiveSellLoading = true;
        state.error = null;
      })
      .addCase(fetchItemReceiveSellReport.fulfilled, (state, action) => {
        state.itemReceiveSellLoading = false;
        state.itemReceiveSellReport = action.payload;
      })
      .addCase(fetchItemReceiveSellReport.rejected, (state, action) => {
        state.itemReceiveSellLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearInventoryNotice, clearSellStudents, clearSellCollectionReport } = slice.actions;
export default slice.reducer;
