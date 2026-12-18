import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

/**
 * Factory for the School Activity module slices.
 * All endpoints live under /api/school-activity and return { success, message, data }.
 * List endpoints additionally return stats + pagination.
 *
 * Options:
 *  - name        : redux slice name / thunk prefix (e.g. "activityComplaintType")
 *  - basePath    : e.g. "/api/school-activity/complaint-types"
 *  - itemKey     : state key holding the list (e.g. "complaintTypes")
 *  - withBulkDelete : adds deleteBulk thunk → DELETE `${basePath}/bulk` { ids }
 *  - withBulkSave   : adds saveBulk thunk   → PUT    `${basePath}/bulk`
 */
export function createActivitySlice({
  name,
  basePath,
  itemKey,
  withBulkDelete = true,
  withBulkSave = false,
}) {
  const cleanParams = (params = {}) =>
    Object.fromEntries(
      Object.entries(params).filter(
        ([, v]) => v !== "" && v !== null && v !== undefined
      )
    );

  // ─── Thunks ────────────────────────────────────────────────────────────────
  const fetchItems = createAsyncThunk(
    `${name}/fetch`,
    async (params = {}, { rejectWithValue }) => {
      try {
        const res = await axios.get(basePath, { params: cleanParams(params) });
        return res.data; // { success, message, data, stats?, pagination? }
      } catch (err) {
        return rejectWithValue(err.response?.data?.message || err.message);
      }
    }
  );

  const createItem = createAsyncThunk(
    `${name}/create`,
    async (payload, { rejectWithValue }) => {
      try {
        // payload may be a plain object or FormData (axios sets multipart header)
        const res = await axios.post(basePath, payload);
        return res.data;
      } catch (err) {
        return rejectWithValue(err.response?.data?.message || err.message);
      }
    }
  );

  const updateItem = createAsyncThunk(
    `${name}/update`,
    async ({ id, data }, { rejectWithValue }) => {
      try {
        const res = await axios.put(`${basePath}/${id}`, data);
        return res.data;
      } catch (err) {
        return rejectWithValue(err.response?.data?.message || err.message);
      }
    }
  );

  /** Generic sub-action: PATCH `${basePath}/${id}/${action}` with data (default {}) */
  const patchItem = createAsyncThunk(
    `${name}/patch`,
    async ({ id, action, data = {} }, { rejectWithValue }) => {
      try {
        const res = await axios.patch(`${basePath}/${id}/${action}`, data);
        return res.data;
      } catch (err) {
        return rejectWithValue(err.response?.data?.message || err.message);
      }
    }
  );

  const deleteItem = createAsyncThunk(
    `${name}/delete`,
    async (id, { rejectWithValue }) => {
      try {
        await axios.delete(`${basePath}/${id}`);
        return id;
      } catch (err) {
        return rejectWithValue(err.response?.data?.message || err.message);
      }
    }
  );

  const thunks = { fetchItems, createItem, updateItem, patchItem, deleteItem };

  if (withBulkDelete) {
    thunks.deleteBulk = createAsyncThunk(
      `${name}/deleteBulk`,
      async (ids, { rejectWithValue }) => {
        try {
          const res = await axios.delete(`${basePath}/bulk`, { data: { ids } });
          return { ids, message: res.data?.message };
        } catch (err) {
          return rejectWithValue(err.response?.data?.message || err.message);
        }
      }
    );
  }

  if (withBulkSave) {
    thunks.saveBulk = createAsyncThunk(
      `${name}/saveBulk`,
      async (payload, { rejectWithValue }) => {
        try {
          const res = await axios.put(`${basePath}/bulk`, payload);
          return res.data;
        } catch (err) {
          return rejectWithValue(err.response?.data?.message || err.message);
        }
      }
    );
  }

  // ─── State ─────────────────────────────────────────────────────────────────
  const initialState = {
    [itemKey]: [],
    stats: null,
    pagination: { total: 0, page: 1, limit: 10, pages: 0 },
    loading: false,
    submitLoading: false,
    error: null,
    successMsg: null,
  };

  const slice = createSlice({
    name,
    initialState,
    reducers: {
      clearMessages(state) {
        state.error = null;
        state.successMsg = null;
      },
    },
    extraReducers: (builder) => {
      builder
        .addCase(fetchItems.pending, (s) => {
          s.loading = true;
          s.error = null;
        })
        .addCase(fetchItems.fulfilled, (s, { payload }) => {
          s.loading = false;
          s[itemKey] = payload?.data ?? [];
          s.stats = payload?.stats ?? s.stats;
          s.pagination = payload?.pagination ?? s.pagination;
        })
        .addCase(fetchItems.rejected, (s, { payload }) => {
          s.loading = false;
          s.error = payload || "Failed to fetch data";
        });

      // Mutations — pages refetch the list after a successful save/delete,
      // so here we only track loading + messages.
      const mutationCases = [
        createItem, updateItem, patchItem, deleteItem,
        thunks.deleteBulk, thunks.saveBulk,
      ].filter(Boolean);

      mutationCases.forEach((thunk) => {
        builder
          .addCase(thunk.pending, (s) => {
            s.submitLoading = true;
            s.error = null;
            s.successMsg = null;
          })
          .addCase(thunk.fulfilled, (s, { payload }) => {
            s.submitLoading = false;
            s.successMsg =
              payload?.message ||
              (typeof payload === "object" && payload?.message) ||
              "Saved successfully";
            // Optimistically update single-item lists when the API echoes the doc
            const doc = payload?.data;
            if (doc && doc._id) {
              const idx = s[itemKey].findIndex((r) => r._id === doc._id);
              if (idx !== -1) s[itemKey][idx] = doc;
              else if (thunk === createItem) s[itemKey].unshift(doc);
            }
          })
          .addCase(thunk.rejected, (s, { payload }) => {
            s.submitLoading = false;
            s.error = payload || "Operation failed";
          });
      });
    },
  });

  return {
    reducer: slice.reducer,
    actions: slice.actions,
    thunks,
    stateKey: name,
    itemKey,
  };
}
