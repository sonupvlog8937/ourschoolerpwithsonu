import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = () => {
  const token = localStorage.getItem("token");
  return { headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } };
};

export const fetchEvents = createAsyncThunk("events/fetch", async (params = {}, { rejectWithValue }) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    return (await axios.get(`${baseUrl}/events${queryString ? `?${queryString}` : ""}`, config())).data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load events");
  }
});

export const fetchUpcomingEvents = createAsyncThunk("events/fetchUpcoming", async (limit = 10, { rejectWithValue }) => {
  try {
    return (await axios.get(`${baseUrl}/events/upcoming?limit=${limit}`, config())).data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load upcoming events");
  }
});

export const fetchEvent = createAsyncThunk("events/fetchOne", async (id, { rejectWithValue }) => {
  try {
    return (await axios.get(`${baseUrl}/events/${id}`, config())).data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load event");
  }
});

export const createEvent = createAsyncThunk("events/create", async (eventData, { rejectWithValue }) => {
  try {
    return (await axios.post(`${baseUrl}/events`, eventData, config())).data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to create event");
  }
});

export const updateEvent = createAsyncThunk("events/update", async ({ id, data }, { rejectWithValue }) => {
  try {
    return (await axios.put(`${baseUrl}/events/${id}`, data, config())).data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update event");
  }
});

export const deleteEvent = createAsyncThunk("events/delete", async (id, { rejectWithValue }) => {
  try {
    await axios.delete(`${baseUrl}/events/${id}`, config());
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to delete event");
  }
});

export const rsvpEvent = createAsyncThunk("events/rsvp", async ({ id, status }, { rejectWithValue }) => {
  try {
    return { id, ...(await axios.post(`${baseUrl}/events/${id}/rsvp`, { status }, config())).data };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update RSVP");
  }
});

export const fetchAttendees = createAsyncThunk("events/fetchAttendees", async (id, { rejectWithValue }) => {
  try {
    return (await axios.get(`${baseUrl}/events/${id}/attendees`, config())).data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load attendees");
  }
});

const slice = createSlice({
  name: "events",
  initialState: {
    events: [],
    upcomingEvents: [],
    selectedEvent: null,
    attendees: [],
    loading: false,
    saving: false,
    error: null,
    success: null,
  },
  reducers: {
    clearEventNotice: (state) => {
      state.error = null;
      state.success = null;
    },
    clearSelectedEvent: (state) => {
      state.selectedEvent = null;
      state.attendees = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEvents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.loading = false;
        state.events = action.payload;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchUpcomingEvents.fulfilled, (state, action) => {
        state.upcomingEvents = action.payload;
      })
      .addCase(fetchEvent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEvent.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedEvent = action.payload;
      })
      .addCase(fetchEvent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createEvent.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createEvent.fulfilled, (state, action) => {
        state.saving = false;
        state.events.unshift(action.payload);
        state.success = "Event created successfully";
      })
      .addCase(createEvent.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateEvent.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateEvent.fulfilled, (state, action) => {
        state.saving = false;
        const index = state.events.findIndex((e) => e._id === action.payload._id);
        if (index >= 0) state.events[index] = action.payload;
        if (state.selectedEvent?._id === action.payload._id) state.selectedEvent = action.payload;
        state.success = "Event updated successfully";
      })
      .addCase(updateEvent.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteEvent.fulfilled, (state, action) => {
        state.events = state.events.filter((e) => e._id !== action.payload);
        state.success = "Event deleted successfully";
      })
      .addCase(rsvpEvent.fulfilled, (state, action) => {
        if (state.selectedEvent?._id === action.payload.id) {
          state.selectedEvent.attendees = action.payload.data;
        }
        state.success = "RSVP updated successfully";
      })
      .addCase(fetchAttendees.fulfilled, (state, action) => {
        state.attendees = action.payload;
      });
  },
});

export const { clearEventNotice, clearSelectedEvent } = slice.actions;
export default slice.reducer;
