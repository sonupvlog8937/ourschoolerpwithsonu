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

export const fetchStudentBank = createAsyncThunk(
  "studentBank/fetch",
  async (arg, { rejectWithValue }) => {
    try {
      const resource = typeof arg === "string" ? arg : arg?.resource || "wallets";
      const search = typeof arg === "object" && arg?.search ? `?search=${encodeURIComponent(arg.search)}` : "";
      const response = await axios.get(`${baseUrl}/student-bank/${resource}${search}`, config());
      return {
        resource,
        records: response.data.data || [],
        summary: response.data.summary || {},
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load student bank records");
    }
  }
);

export const searchWalletStudents = createAsyncThunk(
  "studentBank/searchStudents",
  async (query = "", { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/student-bank/students/search?q=${encodeURIComponent(query)}`,
        config()
      );
      return response.data.data || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to search students");
    }
  }
);

export const creditStudentWallet = createAsyncThunk(
  "studentBank/creditWallet",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/student-bank/wallets/credit`, payload, config());
      return {
        wallet: response.data.data,
        transaction: response.data.transaction,
        message: response.data.message || "Money credited successfully",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to credit student wallet");
    }
  }
);

export const updateWalletStatus = createAsyncThunk(
  "studentBank/updateWalletStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${baseUrl}/student-bank/wallets/${id}/status`,
        { status },
        config()
      );
      return {
        wallet: response.data.data,
        message: response.data.message || "Wallet status updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update wallet status");
    }
  }
);

export const fetchWalletTransactions = createAsyncThunk(
  "studentBank/fetchWalletTransactions",
  async (walletId, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/student-bank/wallets/${walletId}/transactions`,
        config()
      );
      return response.data.data || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load wallet transactions");
    }
  }
);

export const fetchTransactionReport = createAsyncThunk(
  "studentBank/fetchTransactionReport",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (filters.from) params.set("from", filters.from);
      if (filters.to) params.set("to", filters.to);
      if (filters.session) params.set("session", filters.session);
      if (filters.type) params.set("type", filters.type);
      if (filters.purpose) params.set("purpose", filters.purpose);
      if (filters.paymentMethod) params.set("paymentMethod", filters.paymentMethod);
      if (filters.search) params.set("search", filters.search);
      const qs = params.toString();
      const response = await axios.get(
        `${baseUrl}/student-bank/transactions${qs ? `?${qs}` : ""}`,
        config()
      );
      return {
        records: response.data.data || [],
        summary: response.data.summary || {},
        sessions: response.data.sessions || [],
        defaultSession: response.data.defaultSession || "",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load transaction report");
    }
  }
);

export const createStudentBank = createAsyncThunk(
  "studentBank/create",
  async ({ resource, data }, { rejectWithValue }) => {
    try {
      return (await axios.post(`${baseUrl}/student-bank/${resource}`, data, config())).data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to save student bank record");
    }
  }
);

export const deleteStudentBank = createAsyncThunk(
  "studentBank/delete",
  async ({ resource, id }, { rejectWithValue }) => {
    try {
      await axios.delete(`${baseUrl}/student-bank/${resource}/${id}`, config());
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to remove student bank record");
    }
  }
);

const slice = createSlice({
  name: "studentBank",
  initialState: {
    resource: "",
    records: [],
    summary: {},
    loading: false,
    saving: false,
    error: null,
    success: null,
    studentOptions: [],
    searchingStudents: false,
    walletTransactions: [],
    loadingTransactions: false,
    transactionReport: [],
    transactionSummary: { totalWallets: 0, balanceHeld: 0, totalCredits: 0, totalDebits: 0 },
    sessions: [],
    defaultSession: "",
    loadingReport: false,
  },
  reducers: {
    clearStudentBankNotice: (state) => {
      state.error = null;
      state.success = null;
    },
    clearWalletTransactions: (state) => {
      state.walletTransactions = [];
    },
    clearStudentOptions: (state) => {
      state.studentOptions = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentBank.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStudentBank.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchStudentBank.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(searchWalletStudents.pending, (state) => {
        state.searchingStudents = true;
      })
      .addCase(searchWalletStudents.fulfilled, (state, action) => {
        state.searchingStudents = false;
        state.studentOptions = action.payload;
      })
      .addCase(searchWalletStudents.rejected, (state) => {
        state.searchingStudents = false;
      })
      .addCase(creditStudentWallet.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(creditStudentWallet.fulfilled, (state, action) => {
        state.saving = false;
        const updated = action.payload.wallet;
        if (updated?._id) {
          const idx = state.records.findIndex((r) => r._id === updated._id);
          if (idx >= 0) {
            state.records[idx] = updated;
          } else {
            state.records.unshift(updated);
          }
        }
        state.summary = {
          ...state.summary,
          totalWallets: state.records.length,
          activeWallets: state.records.filter((r) => r.status === "Active").length,
          totalBalance: state.records.reduce((sum, r) => sum + (Number(r.balance) || 0), 0),
        };
        state.success = action.payload.message;
      })
      .addCase(creditStudentWallet.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateWalletStatus.fulfilled, (state, action) => {
        const updated = action.payload.wallet;
        if (updated?._id) {
          const idx = state.records.findIndex((r) => r._id === updated._id);
          if (idx >= 0) state.records[idx] = updated;
        }
        state.success = action.payload.message;
      })
      .addCase(updateWalletStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchWalletTransactions.pending, (state) => {
        state.loadingTransactions = true;
      })
      .addCase(fetchWalletTransactions.fulfilled, (state, action) => {
        state.loadingTransactions = false;
        state.walletTransactions = action.payload;
      })
      .addCase(fetchWalletTransactions.rejected, (state, action) => {
        state.loadingTransactions = false;
        state.error = action.payload;
      })
      .addCase(fetchTransactionReport.pending, (state) => {
        state.loadingReport = true;
        state.error = null;
      })
      .addCase(fetchTransactionReport.fulfilled, (state, action) => {
        state.loadingReport = false;
        state.transactionReport = action.payload.records;
        state.transactionSummary = action.payload.summary;
        if (action.payload.sessions?.length) {
          state.sessions = action.payload.sessions;
        }
        if (action.payload.defaultSession) {
          state.defaultSession = action.payload.defaultSession;
        }
      })
      .addCase(fetchTransactionReport.rejected, (state, action) => {
        state.loadingReport = false;
        state.error = action.payload;
      })
      .addCase(createStudentBank.pending, (state) => {
        state.saving = true;
      })
      .addCase(createStudentBank.fulfilled, (state, action) => {
        state.saving = false;
        state.records.unshift(action.payload);
        state.success = "Saved successfully";
      })
      .addCase(createStudentBank.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteStudentBank.fulfilled, (state, action) => {
        state.records = state.records.filter((record) => record._id !== action.payload);
        state.summary = {
          ...state.summary,
          totalWallets: state.records.length,
          totalBalance: state.records.reduce((sum, r) => sum + (Number(r.balance) || 0), 0),
        };
        state.success = "Removed successfully";
      })
      .addCase(deleteStudentBank.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearStudentBankNotice, clearWalletTransactions, clearStudentOptions } = slice.actions;
export default slice.reducer;
