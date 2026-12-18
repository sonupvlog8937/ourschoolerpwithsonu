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

export const fetchAccount = createAsyncThunk("account/fetch", async (resource, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/account/${resource}`, config());
    return { resource, records: response.data.data || [], summary: response.data.summary || {} };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load account records");
  }
});

export const createAccount = createAsyncThunk("account/create", async ({ resource, data }, { rejectWithValue }) => {
  try {
    return (await axios.post(`${baseUrl}/account/${resource}`, data, config())).data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to save account record");
  }
});

export const deleteAccount = createAsyncThunk("account/delete", async ({ resource, id }, { rejectWithValue }) => {
  try {
    await axios.delete(`${baseUrl}/account/${resource}/${id}`, config());
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to remove account record");
  }
});

export const fetchPaymentRequests = createAsyncThunk(
  "account/fetchPaymentRequests",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (filters.search) params.set("search", filters.search);
      if (filters.status) params.set("status", filters.status);
      const qs = params.toString();
      const response = await axios.get(
        `${baseUrl}/account/payment-requests${qs ? `?${qs}` : ""}`,
        config()
      );
      return {
        records: response.data.data || [],
        summary: response.data.summary || {},
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load payment requests");
    }
  }
);

export const searchPaymentStudents = createAsyncThunk(
  "account/searchPaymentStudents",
  async (query = "", { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/account/payment-requests/students/search?q=${encodeURIComponent(query)}`,
        config()
      );
      return response.data.data || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to search students");
    }
  }
);

export const createPaymentRequest = createAsyncThunk(
  "account/createPaymentRequest",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/account/payment-requests`, payload, config());
      return {
        record: response.data.data,
        message: response.data.message || "Payment request created",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to create payment request");
    }
  }
);

export const updatePaymentRequestStatus = createAsyncThunk(
  "account/updatePaymentRequestStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${baseUrl}/account/payment-requests/${id}/status`,
        { status },
        config()
      );
      return {
        record: response.data.data,
        message: response.data.message || "Status updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update status");
    }
  }
);

export const fetchEventCollections = createAsyncThunk(
  "account/fetchEventCollections",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (filters.search) params.set("search", filters.search);
      if (filters.status) params.set("status", filters.status);
      const qs = params.toString();
      const response = await axios.get(
        `${baseUrl}/account/event-collections${qs ? `?${qs}` : ""}`,
        config()
      );
      return {
        records: response.data.data || [],
        summary: response.data.summary || {},
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load event collections");
    }
  }
);

export const fetchEventCollectionOptions = createAsyncThunk(
  "account/fetchEventCollectionOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/account/event-collections/options`, config());
      return response.data.data || { classes: [], incomeHeads: [] };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load collection options");
    }
  }
);

export const createEventCollection = createAsyncThunk(
  "account/createEventCollection",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/account/event-collections`, payload, config());
      return {
        record: response.data.data,
        message: response.data.message || "Event collection link created",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to create event collection");
    }
  }
);

export const updateEventCollectionStatus = createAsyncThunk(
  "account/updateEventCollectionStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${baseUrl}/account/event-collections/${id}/status`,
        { status },
        config()
      );
      return {
        record: response.data.data,
        message: response.data.message || "Status updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update collection status");
    }
  }
);

export const fetchCategories = createAsyncThunk(
  "account/fetchCategories",
  async ({ resource, status = "Active" }, { rejectWithValue }) => {
    try {
      const qs = status ? `?status=${encodeURIComponent(status)}` : "";
      const response = await axios.get(`${baseUrl}/account/${resource}${qs}`, config());
      return {
        resource,
        records: response.data.data || [],
        summary: response.data.summary || {},
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load categories");
    }
  }
);

export const createCategory = createAsyncThunk(
  "account/createCategory",
  async ({ resource, name }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${baseUrl}/account/${resource}`,
        { name, head: name, categoryName: name },
        config()
      );
      return {
        record: response.data.data,
        message: response.data.message || "Category added",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to add category");
    }
  }
);

export const updateCategory = createAsyncThunk(
  "account/updateCategory",
  async ({ resource, id, name, status = "Active" }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${baseUrl}/account/${resource}/${id}`,
        { name, head: name, categoryName: name, status },
        config()
      );
      return {
        record: response.data.data,
        message: "Category updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update category");
    }
  }
);

export const updateCategoryStatus = createAsyncThunk(
  "account/updateCategoryStatus",
  async ({ resource, id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${baseUrl}/account/${resource}/${id}/status`,
        { status },
        config()
      );
      return {
        record: response.data.data,
        message: response.data.message || "Status updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update category status");
    }
  }
);

export const fetchAccountHeads = createAsyncThunk(
  "account/fetchAccountHeads",
  async ({ status = "Active", search = "" } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (search) params.set("search", search);
      const qs = params.toString();
      const response = await axios.get(`${baseUrl}/account/account-head${qs ? `?${qs}` : ""}`, config());
      return {
        records: response.data.data || [],
        summary: response.data.summary || {},
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load accounts");
    }
  }
);

export const createAccountHead = createAsyncThunk(
  "account/createAccountHead",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/account/account-head`, payload, config());
      return {
        record: response.data.data,
        message: response.data.message || "Account created successfully",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to create account");
    }
  }
);

export const updateAccountHead = createAsyncThunk(
  "account/updateAccountHead",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${baseUrl}/account/account-head/${id}`, data, config());
      return {
        record: response.data.data,
        message: "Account updated successfully",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update account");
    }
  }
);

export const updateAccountHeadStatus = createAsyncThunk(
  "account/updateAccountHeadStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${baseUrl}/account/account-head/${id}/status`,
        { status },
        config()
      );
      return {
        record: response.data.data,
        message: response.data.message || "Account status updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update account status");
    }
  }
);

export const setDefaultAccountHead = createAsyncThunk(
  "account/setDefaultAccountHead",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${baseUrl}/account/account-head/${id}/default`, {}, config());
      return {
        record: response.data.data,
        message: response.data.message || "Default account updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to set default account");
    }
  }
);

export const fetchIncomes = createAsyncThunk(
  "account/fetchIncomes",
  async ({ status = "Active", startDate = "", endDate = "", name = "", accountHead = "" } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      if (name) params.set("name", name);
      if (accountHead) params.set("accountHead", accountHead);
      const qs = params.toString();
      const response = await axios.get(`${baseUrl}/account/income${qs ? `?${qs}` : ""}`, config());
      return {
        records: response.data.data || [],
        summary: response.data.summary || {},
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load incomes");
    }
  }
);

export const fetchIncomeOptions = createAsyncThunk(
  "account/fetchIncomeOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/account/income/options`, config());
      return response.data.data || { accountHeads: [], accountTypes: [], paymentMethods: [] };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load income options");
    }
  }
);

export const createIncome = createAsyncThunk(
  "account/createIncome",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/account/income`, payload, config());
      return {
        record: response.data.data,
        message: response.data.message || "Income added successfully",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to add income");
    }
  }
);

export const updateIncome = createAsyncThunk(
  "account/updateIncome",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${baseUrl}/account/income/${id}`, data, config());
      return {
        record: response.data.data,
        message: "Income updated successfully",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update income");
    }
  }
);

export const updateIncomeStatus = createAsyncThunk(
  "account/updateIncomeStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${baseUrl}/account/income/${id}/status`, { status }, config());
      return {
        record: response.data.data,
        message: response.data.message || "Income status updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update income status");
    }
  }
);

export const fetchExpenses = createAsyncThunk(
  "account/fetchExpenses",
  async ({ status = "Active", startDate = "", endDate = "", name = "", accountHead = "" } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      if (name) params.set("name", name);
      if (accountHead) params.set("accountHead", accountHead);
      const qs = params.toString();
      const response = await axios.get(`${baseUrl}/account/expenses${qs ? `?${qs}` : ""}`, config());
      return {
        records: response.data.data || [],
        summary: response.data.summary || {},
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load expenses");
    }
  }
);

export const fetchExpenseOptions = createAsyncThunk(
  "account/fetchExpenseOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/account/expenses/options`, config());
      return response.data.data || { accountHeads: [], accountTypes: [], paymentMethods: [] };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load expense options");
    }
  }
);

export const createExpense = createAsyncThunk(
  "account/createExpense",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/account/expenses`, payload, config());
      return {
        record: response.data.data,
        message: response.data.message || "Expense added successfully",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to add expense");
    }
  }
);

export const updateExpense = createAsyncThunk(
  "account/updateExpense",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${baseUrl}/account/expenses/${id}`, data, config());
      return {
        record: response.data.data,
        message: "Expense updated successfully",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update expense");
    }
  }
);

export const updateExpenseStatus = createAsyncThunk(
  "account/updateExpenseStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${baseUrl}/account/expenses/${id}/status`, { status }, config());
      return {
        record: response.data.data,
        message: response.data.message || "Expense status updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update expense status");
    }
  }
);

export const fetchAccountReport = createAsyncThunk(
  "account/fetchAccountReport",
  async ({ resource = "income-report", startDate = "", endDate = "", categoryId = "", paymentMethod = "", groupByCategory = false } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      if (categoryId) params.set("categoryId", categoryId);
      if (paymentMethod) params.set("paymentMethod", paymentMethod);
      if (groupByCategory) params.set("groupByCategory", "true");
      const qs = params.toString();
      const response = await axios.get(`${baseUrl}/account/${resource}${qs ? `?${qs}` : ""}`, config());
      return {
        resource,
        records: response.data.data || [],
        categories: response.data.categories || [],
        summary: response.data.summary || {},
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load report");
    }
  }
);

export const fetchDailyMonthlyReport = createAsyncThunk(
  "account/fetchDailyMonthlyReport",
  async ({ mode = "daily", startDate = "", endDate = "" } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (mode) params.set("mode", mode);
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      const qs = params.toString();
      const response = await axios.get(`${baseUrl}/account/daily-monthly-report${qs ? `?${qs}` : ""}`, config());
      return {
        records: response.data.data || [],
        summary: response.data.summary || {},
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load daily/monthly report");
    }
  }
);

export const fetchOverallSummaryOptions = createAsyncThunk(
  "account/fetchOverallSummaryOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/account/overall-summary/options`, config());
      return response.data.data || { categories: [], classes: [], sections: [], sessions: [] };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load summary options");
    }
  }
);

export const fetchOverallSummary = createAsyncThunk(
  "account/fetchOverallSummary",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.set("startDate", filters.startDate);
      if (filters.endDate) params.set("endDate", filters.endDate);
      if (filters.categoryId) params.set("categoryId", filters.categoryId);
      if (filters.className) params.set("className", filters.className);
      if (filters.section) params.set("section", filters.section);
      if (filters.session) params.set("session", filters.session);
      params.set("includeFee", String(filters.includeFee !== false));
      params.set("includeInventory", String(filters.includeInventory !== false));
      params.set("includeAccount", String(filters.includeAccount !== false));
      const response = await axios.get(`${baseUrl}/account/overall-summary?${params.toString()}`, config());
      return {
        data: response.data.data || { incomeRows: [], expenseRows: [] },
        summary: response.data.summary || {},
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load overall summary");
    }
  }
);

export const fetchGroupWiseOverall = createAsyncThunk(
  "account/fetchGroupWiseOverall",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.set("startDate", filters.startDate);
      if (filters.endDate) params.set("endDate", filters.endDate);
      if (filters.categoryId) params.set("categoryId", filters.categoryId);
      if (filters.className) params.set("className", filters.className);
      if (filters.section) params.set("section", filters.section);
      if (filters.session) params.set("session", filters.session);
      params.set("includeFee", String(filters.includeFee !== false));
      params.set("includeInventory", String(filters.includeInventory !== false));
      params.set("includeAccount", String(filters.includeAccount !== false));
      const response = await axios.get(`${baseUrl}/account/group-wise-overall?${params.toString()}`, config());
      return {
        records: response.data.data || [],
        summary: response.data.summary || {},
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load group wise overall report");
    }
  }
);

export const fetchIncomeReport = createAsyncThunk(
  "account/fetchIncomeReport",
  async ({ startDate = "", endDate = "", categoryId = "", paymentMethod = "", groupByCategory = false } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      if (categoryId) params.set("categoryId", categoryId);
      if (paymentMethod) params.set("paymentMethod", paymentMethod);
      if (groupByCategory) params.set("groupByCategory", "true");
      const qs = params.toString();
      const response = await axios.get(`${baseUrl}/account/income-report${qs ? `?${qs}` : ""}`, config());
      return {
        records: response.data.data || [],
        categories: response.data.categories || [],
        summary: response.data.summary || {},
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load income report");
    }
  }
);

export const fetchIncomeCategories = createAsyncThunk(
  "account/fetchIncomeCategories",
  async (status = "Active", { rejectWithValue }) => {
    try {
      const qs = status ? `?status=${encodeURIComponent(status)}` : "";
      const response = await axios.get(`${baseUrl}/account/income-category${qs}`, config());
      return {
        records: response.data.data || [],
        summary: response.data.summary || {},
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load income categories");
    }
  }
);

export const createIncomeCategory = createAsyncThunk(
  "account/createIncomeCategory",
  async (name, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${baseUrl}/account/income-category`,
        { name, head: name, categoryName: name },
        config()
      );
      return {
        record: response.data.data,
        message: response.data.message || "Income category added",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to add income category");
    }
  }
);

export const updateIncomeCategory = createAsyncThunk(
  "account/updateIncomeCategory",
  async ({ id, name, status = "Active" }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${baseUrl}/account/income-category/${id}`,
        { name, head: name, categoryName: name, status },
        config()
      );
      return {
        record: response.data.data,
        message: "Income category updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update income category");
    }
  }
);

export const updateIncomeCategoryStatus = createAsyncThunk(
  "account/updateIncomeCategoryStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${baseUrl}/account/income-category/${id}/status`,
        { status },
        config()
      );
      return {
        record: response.data.data,
        message: response.data.message || "Status updated",
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update category status");
    }
  }
);

const slice = createSlice({
  name: "account",
  initialState: {
    resource: "",
    records: [],
    summary: {},
    loading: false,
    saving: false,
    error: null,
    success: null,
    paymentStudentOptions: [],
    searchingPaymentStudents: false,
    eventCollectionOptions: { classes: [], incomeHeads: [] },
    incomeOptions: { accountHeads: [], accountTypes: [], paymentMethods: ["Cash", "Online", "Cheque", "UPI"] },
    expenseOptions: { accountHeads: [], accountTypes: [], paymentMethods: ["Cash", "Online", "Cheque", "UPI"] },
    incomeReportCategories: [],
    overallSummaryOptions: { categories: [], classes: [], sections: [], sessions: [] },
    overallSummaryData: { incomeRows: [], expenseRows: [] },
    overallSummaryTotals: {
      totalIncome: 0,
      incomeCash: 0,
      incomeOnline: 0,
      totalExpense: 0,
      expenseCash: 0,
      expenseOnline: 0,
      totalBalance: 0,
    },
  },
  reducers: {
    clearAccountNotice: (state) => {
      state.error = null;
      state.success = null;
    },
    clearPaymentStudentOptions: (state) => {
      state.paymentStudentOptions = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAccount.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAccount.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchAccount.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createAccount.pending, (state) => {
        state.saving = true;
      })
      .addCase(createAccount.fulfilled, (state, action) => {
        state.saving = false;
        state.records.unshift(action.payload);
        state.success = "Saved successfully";
      })
      .addCase(createAccount.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteAccount.fulfilled, (state, action) => {
        state.records = state.records.filter((record) => record._id !== action.payload);
        state.success = "Removed successfully";
      })
      .addCase(deleteAccount.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchPaymentRequests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPaymentRequests.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = "payment-requests";
        state.records = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchPaymentRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(searchPaymentStudents.pending, (state) => {
        state.searchingPaymentStudents = true;
      })
      .addCase(searchPaymentStudents.fulfilled, (state, action) => {
        state.searchingPaymentStudents = false;
        state.paymentStudentOptions = action.payload;
      })
      .addCase(searchPaymentStudents.rejected, (state) => {
        state.searchingPaymentStudents = false;
      })
      .addCase(createPaymentRequest.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createPaymentRequest.fulfilled, (state, action) => {
        state.saving = false;
        state.records.unshift(action.payload.record);
        state.success = action.payload.message;
      })
      .addCase(createPaymentRequest.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updatePaymentRequestStatus.fulfilled, (state, action) => {
        const updated = action.payload.record;
        if (updated?._id) {
          const idx = state.records.findIndex((r) => r._id === updated._id);
          if (idx >= 0) state.records[idx] = updated;
        }
        state.success = action.payload.message;
      })
      .addCase(updatePaymentRequestStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchEventCollections.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEventCollections.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = "event-collections";
        state.records = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchEventCollections.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchEventCollectionOptions.fulfilled, (state, action) => {
        state.eventCollectionOptions = action.payload;
      })
      .addCase(createEventCollection.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createEventCollection.fulfilled, (state, action) => {
        state.saving = false;
        state.records.unshift(action.payload.record);
        state.success = action.payload.message;
      })
      .addCase(createEventCollection.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateEventCollectionStatus.fulfilled, (state, action) => {
        const updated = action.payload.record;
        if (updated?._id) {
          const idx = state.records.findIndex((r) => r._id === updated._id);
          if (idx >= 0) state.records[idx] = updated;
        }
        state.success = action.payload.message;
      })
      .addCase(updateEventCollectionStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchIncomeCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIncomeCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = "income-category";
        state.records = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchIncomeCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createIncomeCategory.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createIncomeCategory.fulfilled, (state, action) => {
        state.saving = false;
        state.records.unshift(action.payload.record);
        state.success = action.payload.message;
      })
      .addCase(createIncomeCategory.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateIncomeCategory.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateIncomeCategory.fulfilled, (state, action) => {
        state.saving = false;
        const updated = action.payload.record;
        if (updated?._id) {
          const idx = state.records.findIndex((r) => r._id === updated._id);
          if (idx >= 0) state.records[idx] = updated;
        }
        state.success = action.payload.message;
      })
      .addCase(updateIncomeCategory.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateIncomeCategoryStatus.fulfilled, (state, action) => {
        const updated = action.payload.record;
        if (updated?._id) {
          state.records = state.records.filter((r) => r._id !== updated._id);
        }
        state.success = action.payload.message;
      })
      .addCase(updateIncomeCategoryStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createCategory.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.saving = false;
        state.records.unshift(action.payload.record);
        state.success = action.payload.message;
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateCategory.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateCategory.fulfilled, (state, action) => {
        state.saving = false;
        const updated = action.payload.record;
        if (updated?._id) {
          const idx = state.records.findIndex((r) => r._id === updated._id);
          if (idx >= 0) state.records[idx] = updated;
        }
        state.success = action.payload.message;
      })
      .addCase(updateCategory.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateCategoryStatus.fulfilled, (state, action) => {
        const updated = action.payload.record;
        if (updated?._id) {
          state.records = state.records.filter((r) => r._id !== updated._id);
        }
        state.success = action.payload.message;
      })
      .addCase(updateCategoryStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchAccountHeads.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAccountHeads.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = "account-head";
        state.records = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchAccountHeads.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createAccountHead.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createAccountHead.fulfilled, (state, action) => {
        state.saving = false;
        state.records.unshift(action.payload.record);
        state.success = action.payload.message;
      })
      .addCase(createAccountHead.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateAccountHead.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateAccountHead.fulfilled, (state, action) => {
        state.saving = false;
        const updated = action.payload.record;
        if (updated?._id) {
          const idx = state.records.findIndex((r) => r._id === updated._id);
          if (idx >= 0) state.records[idx] = updated;
        }
        state.success = action.payload.message;
      })
      .addCase(updateAccountHead.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateAccountHeadStatus.fulfilled, (state, action) => {
        const updated = action.payload.record;
        if (updated?._id) {
          state.records = state.records.filter((r) => r._id !== updated._id);
        }
        state.success = action.payload.message;
      })
      .addCase(updateAccountHeadStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(setDefaultAccountHead.fulfilled, (state, action) => {
        const updated = action.payload.record;
        if (updated?._id) {
          state.records = state.records.map((r) => ({
            ...r,
            data: { ...r.data, isDefault: r._id === updated._id },
          }));
        }
        state.success = action.payload.message;
      })
      .addCase(setDefaultAccountHead.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchIncomes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIncomes.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = "income";
        state.records = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchIncomes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchIncomeOptions.fulfilled, (state, action) => {
        state.incomeOptions = action.payload;
      })
      .addCase(createIncome.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createIncome.fulfilled, (state, action) => {
        state.saving = false;
        state.records.unshift(action.payload.record);
        state.success = action.payload.message;
      })
      .addCase(createIncome.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateIncome.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateIncome.fulfilled, (state, action) => {
        state.saving = false;
        const updated = action.payload.record;
        if (updated?._id) {
          const idx = state.records.findIndex((r) => r._id === updated._id);
          if (idx >= 0) state.records[idx] = updated;
        }
        state.success = action.payload.message;
      })
      .addCase(updateIncome.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateIncomeStatus.fulfilled, (state, action) => {
        const updated = action.payload.record;
        if (updated?._id) {
          state.records = state.records.filter((r) => r._id !== updated._id);
        }
        state.success = action.payload.message;
      })
      .addCase(updateIncomeStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchExpenses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchExpenses.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = "expenses";
        state.records = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchExpenses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchExpenseOptions.fulfilled, (state, action) => {
        state.expenseOptions = action.payload;
      })
      .addCase(createExpense.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createExpense.fulfilled, (state, action) => {
        state.saving = false;
        state.records.unshift(action.payload.record);
        state.success = action.payload.message;
      })
      .addCase(createExpense.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateExpense.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateExpense.fulfilled, (state, action) => {
        state.saving = false;
        const updated = action.payload.record;
        if (updated?._id) {
          const idx = state.records.findIndex((r) => r._id === updated._id);
          if (idx >= 0) state.records[idx] = updated;
        }
        state.success = action.payload.message;
      })
      .addCase(updateExpense.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateExpenseStatus.fulfilled, (state, action) => {
        const updated = action.payload.record;
        if (updated?._id) {
          state.records = state.records.filter((r) => r._id !== updated._id);
        }
        state.success = action.payload.message;
      })
      .addCase(updateExpenseStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchIncomeReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIncomeReport.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = "income-report";
        state.records = action.payload.records;
        state.summary = action.payload.summary;
        state.incomeReportCategories = action.payload.categories;
      })
      .addCase(fetchIncomeReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAccountReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAccountReport.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.summary = action.payload.summary;
        state.incomeReportCategories = action.payload.categories;
      })
      .addCase(fetchAccountReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchDailyMonthlyReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDailyMonthlyReport.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = "daily-monthly-report";
        state.records = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchDailyMonthlyReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchOverallSummaryOptions.fulfilled, (state, action) => {
        state.overallSummaryOptions = action.payload;
      })
      .addCase(fetchOverallSummary.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOverallSummary.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = "overall-summary";
        state.overallSummaryData = action.payload.data;
        state.overallSummaryTotals = action.payload.summary;
      })
      .addCase(fetchOverallSummary.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchGroupWiseOverall.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGroupWiseOverall.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = "group-wise-overall";
        state.records = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchGroupWiseOverall.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearAccountNotice, clearPaymentStudentOptions } = slice.actions;
export default slice.reducer;
