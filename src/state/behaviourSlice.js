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

export const fetchBehaviour = createAsyncThunk("behaviour/fetch", async (resource, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/behaviour-resource/${resource}`, config());
    return { resource, records: response.data.data || [] };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load behaviour records");
  }
});

export const createBehaviour = createAsyncThunk("behaviour/create", async ({ resource, data }, { rejectWithValue }) => {
  try {
    return (await axios.post(`${baseUrl}/behaviour-resource/${resource}`, data, config())).data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to save behaviour record");
  }
});

export const deleteBehaviour = createAsyncThunk("behaviour/delete", async ({ resource, id }, { rejectWithValue }) => {
  try {
    await axios.delete(`${baseUrl}/behaviour-resource/${resource}/${id}`, config());
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to remove behaviour record");
  }
});

export const fetchBehaviourDashboard = createAsyncThunk(
  "behaviour/fetchDashboard",
  async (period = "week", { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/behaviour-resource/dashboard`,
        config({ period })
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load behaviour dashboard");
    }
  }
);

export const fetchBehaviourDashboardStudents = createAsyncThunk(
  "behaviour/fetchDashboardStudents",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/behaviour-resource/dashboard/students`,
        config(params)
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load student behaviour profiles"
      );
    }
  }
);

export const fetchQuickLogOptions = createAsyncThunk(
  "behaviour/fetchQuickLogOptions",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/behaviour-resource/quick-log/options`,
        config(params)
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load quick log options"
      );
    }
  }
);

export const createQuickLogEntry = createAsyncThunk(
  "behaviour/createQuickLogEntry",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${baseUrl}/behaviour-resource/quick-log/entry`,
        payload,
        config()
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to save behaviour entry"
      );
    }
  }
);

export const fetchEscalationTickets = createAsyncThunk(
  "behaviour/fetchEscalationTickets",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/behaviour-resource/escalation-tickets/list`,
        config(params)
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load escalation tickets"
      );
    }
  }
);

export const raiseEscalationTicket = createAsyncThunk(
  "behaviour/raiseEscalationTicket",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${baseUrl}/behaviour-resource/escalation-tickets/raise`,
        payload,
        config()
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to raise escalation ticket"
      );
    }
  }
);

export const updateEscalationTicketStatus = createAsyncThunk(
  "behaviour/updateEscalationTicketStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${baseUrl}/behaviour-resource/escalation-tickets/${id}/status`,
        { status },
        config()
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to update ticket status"
      );
    }
  }
);

export const fetchScoreReport = createAsyncThunk(
  "behaviour/fetchScoreReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/behaviour-resource/reports/score`,
        config(params)
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to generate score report"
      );
    }
  }
);

export const fetchConductReport = createAsyncThunk(
  "behaviour/fetchConductReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/behaviour-resource/reports/conduct`,
        config(params)
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to generate conduct report"
      );
    }
  }
);

export const fetchClassRoster = createAsyncThunk(
  "behaviour/fetchClassRoster",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/behaviour-resource/class-roster/list`,
        config(params)
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load class roster"
      );
    }
  }
);

export const fetchBehaviourCategories = createAsyncThunk(
  "behaviour/fetchCategories",
  async (type = "All", { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/behaviour-resource/categories/list`,
        config({ type })
      );
      return response.data.data || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load behaviour categories"
      );
    }
  }
);

export const createBehaviourCategory = createAsyncThunk(
  "behaviour/createCategory",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${baseUrl}/behaviour-resource/categories/save`,
        payload,
        config()
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to create behaviour category"
      );
    }
  }
);

export const updateBehaviourCategory = createAsyncThunk(
  "behaviour/updateCategory",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${baseUrl}/behaviour-resource/categories/item/${id}`,
        payload,
        config()
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to update behaviour category"
      );
    }
  }
);

export const fetchEscalationLevels = createAsyncThunk(
  "behaviour/fetchEscalationLevels",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/behaviour-resource/escalation-levels/list`,
        config()
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load escalation levels"
      );
    }
  }
);

export const createEscalationLevel = createAsyncThunk(
  "behaviour/createEscalationLevel",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${baseUrl}/behaviour-resource/escalation-levels/save`,
        payload,
        config()
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to create escalation level"
      );
    }
  }
);

export const updateEscalationLevel = createAsyncThunk(
  "behaviour/updateEscalationLevel",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${baseUrl}/behaviour-resource/escalation-levels/item/${id}`,
        payload,
        config()
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to update escalation level"
      );
    }
  }
);

export const fetchMyEscalations = createAsyncThunk(
  "behaviour/fetchMyEscalations",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/behaviour-resource/my-escalations/list`,
        config(params)
      );
      return response.data.data || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load assigned escalations"
      );
    }
  }
);

export const fetchStaffStudentAssignments = createAsyncThunk(
  "behaviour/fetchStaffStudentAssignments",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/behaviour-resource/staff-student/list`,
        config(params)
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load staff-student assignments"
      );
    }
  }
);

export const searchStaffStudentCandidates = createAsyncThunk(
  "behaviour/searchStaffStudentCandidates",
  async (q = "", { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${baseUrl}/behaviour-resource/staff-student/search-students`,
        config({ q })
      );
      return response.data.data || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to search students"
      );
    }
  }
);

export const assignStudentsToStaff = createAsyncThunk(
  "behaviour/assignStudentsToStaff",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${baseUrl}/behaviour-resource/staff-student/assign`,
        payload,
        config()
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to assign students to staff"
      );
    }
  }
);

const slice = createSlice({
  name: "behaviour",
  initialState: {
    resource: "",
    records: [],
    loading: false,
    saving: false,
    error: null,
    success: null,
    dashboard: null,
    dashboardLoading: false,
    dashboardStudents: {
      students: [],
      total: 0,
      page: 1,
      limit: 20,
      totalPages: 1,
    },
    studentsLoading: false,
    quickLogOptions: {
      classes: [],
      sections: [],
      students: [],
      categories: [],
    },
    quickLogLoading: false,
    escalationTicketsData: {
      tickets: [],
      summary: { total: 0, open: 0, closed: 0, today: 0 },
      options: {
        classes: [],
        sections: [],
        students: [],
        categories: [],
        escalationHeads: [],
      },
    },
    ticketsLoading: false,
    scoreReport: {
      rows: [],
      options: { classes: [], sections: [], categories: [], boards: [] },
    },
    conductReport: {
      rows: [],
      options: { classes: [], sections: [], categories: [], users: [] },
    },
    reportsLoading: false,
    classRoster: {
      rows: [],
      summary: null,
      options: { classes: [], sections: [] },
    },
    classRosterLoading: false,
    categoriesList: [],
    categoriesLoading: false,
    escalationLevelsData: {
      levels: [],
      reviewers: [],
    },
    levelsLoading: false,
    myEscalationsList: [],
    myEscalationsLoading: false,
    staffStudentData: {
      assignments: [],
      staffList: [],
    },
    staffStudentLoading: false,
    staffStudentCandidates: [],
    candidatesLoading: false,
  },
  reducers: {
    clearBehaviourNotice: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBehaviour.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBehaviour.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
      })
      .addCase(fetchBehaviour.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createBehaviour.pending, (state) => {
        state.saving = true;
      })
      .addCase(createBehaviour.fulfilled, (state, action) => {
        state.saving = false;
        state.records.unshift(action.payload);
        state.success = "Saved successfully";
      })
      .addCase(createBehaviour.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteBehaviour.fulfilled, (state, action) => {
        state.records = state.records.filter((record) => record._id !== action.payload);
        state.success = "Removed successfully";
      })
      .addCase(deleteBehaviour.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchBehaviourDashboard.pending, (state) => {
        state.dashboardLoading = true;
        state.error = null;
      })
      .addCase(fetchBehaviourDashboard.fulfilled, (state, action) => {
        state.dashboardLoading = false;
        state.dashboard = action.payload;
      })
      .addCase(fetchBehaviourDashboard.rejected, (state, action) => {
        state.dashboardLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchBehaviourDashboardStudents.pending, (state) => {
        state.studentsLoading = true;
      })
      .addCase(fetchBehaviourDashboardStudents.fulfilled, (state, action) => {
        state.studentsLoading = false;
        state.dashboardStudents = action.payload;
      })
      .addCase(fetchBehaviourDashboardStudents.rejected, (state, action) => {
        state.studentsLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchQuickLogOptions.pending, (state) => {
        state.quickLogLoading = true;
      })
      .addCase(fetchQuickLogOptions.fulfilled, (state, action) => {
        state.quickLogLoading = false;
        state.quickLogOptions = action.payload;
      })
      .addCase(fetchQuickLogOptions.rejected, (state, action) => {
        state.quickLogLoading = false;
        state.error = action.payload;
      })
      .addCase(createQuickLogEntry.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createQuickLogEntry.fulfilled, (state, action) => {
        state.saving = false;
        if (action.payload?.data) {
          state.records.unshift(action.payload.data);
        }
        state.success = action.payload?.message || "Behaviour entry saved successfully";
      })
      .addCase(createQuickLogEntry.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(fetchEscalationTickets.pending, (state) => {
        state.ticketsLoading = true;
      })
      .addCase(fetchEscalationTickets.fulfilled, (state, action) => {
        state.ticketsLoading = false;
        state.escalationTicketsData = action.payload;
      })
      .addCase(fetchEscalationTickets.rejected, (state, action) => {
        state.ticketsLoading = false;
        state.error = action.payload;
      })
      .addCase(raiseEscalationTicket.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(raiseEscalationTicket.fulfilled, (state, action) => {
        state.saving = false;
        if (action.payload?.data) {
          state.escalationTicketsData.tickets.unshift(action.payload.data);
          state.escalationTicketsData.summary.total += 1;
          state.escalationTicketsData.summary.open += 1;
          state.escalationTicketsData.summary.today += 1;
        }
        state.success = action.payload?.message || "Escalation ticket raised successfully";
      })
      .addCase(raiseEscalationTicket.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateEscalationTicketStatus.fulfilled, (state, action) => {
        const updated = action.payload?.data;
        if (updated) {
          state.escalationTicketsData.tickets = state.escalationTicketsData.tickets.map((t) =>
            t._id === updated._id ? updated : t
          );
        }
        state.success = action.payload?.message || "Ticket updated successfully";
      })
      .addCase(updateEscalationTicketStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchScoreReport.pending, (state) => {
        state.reportsLoading = true;
      })
      .addCase(fetchScoreReport.fulfilled, (state, action) => {
        state.reportsLoading = false;
        state.scoreReport = action.payload;
      })
      .addCase(fetchScoreReport.rejected, (state, action) => {
        state.reportsLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchConductReport.pending, (state) => {
        state.reportsLoading = true;
      })
      .addCase(fetchConductReport.fulfilled, (state, action) => {
        state.reportsLoading = false;
        state.conductReport = action.payload;
      })
      .addCase(fetchConductReport.rejected, (state, action) => {
        state.reportsLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchClassRoster.pending, (state) => {
        state.classRosterLoading = true;
      })
      .addCase(fetchClassRoster.fulfilled, (state, action) => {
        state.classRosterLoading = false;
        state.classRoster = action.payload;
      })
      .addCase(fetchClassRoster.rejected, (state, action) => {
        state.classRosterLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchBehaviourCategories.pending, (state) => {
        state.categoriesLoading = true;
      })
      .addCase(fetchBehaviourCategories.fulfilled, (state, action) => {
        state.categoriesLoading = false;
        state.categoriesList = action.payload;
      })
      .addCase(fetchBehaviourCategories.rejected, (state, action) => {
        state.categoriesLoading = false;
        state.error = action.payload;
      })
      .addCase(createBehaviourCategory.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createBehaviourCategory.fulfilled, (state, action) => {
        state.saving = false;
        if (action.payload?.data) {
          state.categoriesList.unshift(action.payload.data);
        }
        state.success = action.payload?.message || "Behaviour category created successfully";
      })
      .addCase(createBehaviourCategory.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateBehaviourCategory.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateBehaviourCategory.fulfilled, (state, action) => {
        state.saving = false;
        const updated = action.payload?.data;
        if (updated) {
          state.categoriesList = state.categoriesList.map((c) =>
            c._id === updated._id ? updated : c
          );
        }
        state.success = action.payload?.message || "Behaviour category updated successfully";
      })
      .addCase(updateBehaviourCategory.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(fetchEscalationLevels.pending, (state) => {
        state.levelsLoading = true;
      })
      .addCase(fetchEscalationLevels.fulfilled, (state, action) => {
        state.levelsLoading = false;
        state.escalationLevelsData = action.payload;
      })
      .addCase(fetchEscalationLevels.rejected, (state, action) => {
        state.levelsLoading = false;
        state.error = action.payload;
      })
      .addCase(createEscalationLevel.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createEscalationLevel.fulfilled, (state, action) => {
        state.saving = false;
        if (action.payload?.data) {
          state.escalationLevelsData.levels.push(action.payload.data);
        }
        state.success = action.payload?.message || "Escalation level created successfully";
      })
      .addCase(createEscalationLevel.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateEscalationLevel.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateEscalationLevel.fulfilled, (state, action) => {
        state.saving = false;
        const updated = action.payload?.data;
        if (updated) {
          state.escalationLevelsData.levels = state.escalationLevelsData.levels.map((lvl) =>
            lvl._id === updated._id ? updated : lvl
          );
        }
        state.success = action.payload?.message || "Escalation level updated successfully";
      })
      .addCase(updateEscalationLevel.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(fetchMyEscalations.pending, (state) => {
        state.myEscalationsLoading = true;
      })
      .addCase(fetchMyEscalations.fulfilled, (state, action) => {
        state.myEscalationsLoading = false;
        state.myEscalationsList = action.payload;
      })
      .addCase(fetchMyEscalations.rejected, (state, action) => {
        state.myEscalationsLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchStaffStudentAssignments.pending, (state) => {
        state.staffStudentLoading = true;
      })
      .addCase(fetchStaffStudentAssignments.fulfilled, (state, action) => {
        state.staffStudentLoading = false;
        state.staffStudentData = action.payload;
      })
      .addCase(fetchStaffStudentAssignments.rejected, (state, action) => {
        state.staffStudentLoading = false;
        state.error = action.payload;
      })
      .addCase(searchStaffStudentCandidates.pending, (state) => {
        state.candidatesLoading = true;
      })
      .addCase(searchStaffStudentCandidates.fulfilled, (state, action) => {
        state.candidatesLoading = false;
        state.staffStudentCandidates = action.payload;
      })
      .addCase(searchStaffStudentCandidates.rejected, (state) => {
        state.candidatesLoading = false;
        state.staffStudentCandidates = [];
      })
      .addCase(assignStudentsToStaff.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(assignStudentsToStaff.fulfilled, (state, action) => {
        state.saving = false;
        if (Array.isArray(action.payload?.data)) {
          state.staffStudentData.assignments = [
            ...action.payload.data,
            ...state.staffStudentData.assignments,
          ];
        }
        state.success = action.payload?.message || "Assigned students successfully";
      })
      .addCase(assignStudentsToStaff.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      });
  },
});

export const { clearBehaviourNotice } = slice.actions;
export default slice.reducer;
